#!/usr/bin/env bash
# Prepares a new Hostinger VPS (Ubuntu 24.04) to run the Stream Holding website.
# Run it once, as root, from the folder this file is in. Give the web address(es) the site will use:
#
#   bash setup-server.sh streamdgroup.com www.streamdgroup.com
#   bash setup-server.sh --preview new.streamdgroup.com      a preview copy, kept out of search engines
#
# It installs Node.js, PostgreSQL and Nginx, creates the "stream" user that runs and deploys the site,
# creates the database and the settings file, and turns on the firewall, daily backups and automatic
# security updates. Running it again is safe: finished steps are skipped, and the settings file and
# the Nginx site are never overwritten.
set -euo pipefail

APP=stream-holding
APP_USER=stream
APP_DIR=/var/www/$APP
BACKUP_DIR=/var/backups/$APP
DB_NAME=stream_holding
DB_USER=stream
NODE_MAJOR=26 # the Node.js LTS line the site was built and tested on
HERE=$(cd "$(dirname "$0")" && pwd)
PREVIEW=0
if [[ "${1:-}" == "--preview" ]]; then
  PREVIEW=1
  shift
fi

if [[ $# -lt 1 ]]; then
  echo "Usage: bash setup-server.sh [--preview] <domain> [more domains]   for example: bash setup-server.sh streamdgroup.com www.streamdgroup.com"
  exit 1
fi
if [[ $EUID -ne 0 ]]; then
  echo "Run this as root."
  exit 1
fi
for d in "$@"; do
  if [[ ! "$d" =~ ^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$ ]]; then
    echo "Not a web address: $d (use lowercase, without https:// or a slash)"
    exit 1
  fi
done
DOMAINS=("$@")
PRIMARY=${DOMAINS[0]}
for f in stream-holding.service nginx-site.conf backup.sh; do
  [[ -f "$HERE/$f" ]] || { echo "Missing $HERE/$f: copy the whole deploy folder to the server."; exit 1; }
done
cd /

step() { printf '\n\033[1m== %s\033[0m\n' "$*"; }

# shellcheck disable=SC1091
. /etc/os-release
if [[ "${ID:-}" != ubuntu ]]; then
  echo "Warning: this script was written for Ubuntu 24.04; this server runs ${PRETTY_NAME:-another system}."
fi

step "Installing system updates and packages"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get upgrade -yq
apt-get install -yq ca-certificates curl gnupg openssl rsync nginx postgresql postgresql-client \
  certbot python3-certbot-nginx ufw unattended-upgrades

step "Turning on automatic security updates"
cat >/etc/apt/apt.conf.d/20auto-upgrades <<'EOF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
EOF

step "Setting the server clock to UAE time"
timedatectl set-timezone Asia/Dubai || true

step "Installing Node.js $NODE_MAJOR"
if [[ "$(node -v 2>/dev/null | cut -d. -f1)" != "v$NODE_MAJOR" ]]; then
  install -d -m 755 /etc/apt/keyrings
  curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | gpg --dearmor --yes -o /etc/apt/keyrings/nodesource.gpg
  echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_$NODE_MAJOR.x nodistro main" \
    >/etc/apt/sources.list.d/nodesource.list
  apt-get update -q
  apt-get install -yq nodejs
fi
if [[ "$(node -v | cut -d. -f1)" != "v$NODE_MAJOR" ]]; then
  echo "Node.js $NODE_MAJOR did not install (found $(node -v)). Stopping."
  exit 1
fi
echo "Node.js $(node -v), npm $(npm -v)"

step "Adding swap space (gives the build room on small plans)"
if [[ -z "$(swapon --show --noheadings)" ]]; then
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile >/dev/null
  swapon /swapfile
  grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' >>/etc/fstab
  echo "2 GB of swap added."
else
  echo "Swap already set up."
fi

step "Creating the '$APP_USER' user, which runs and deploys the site"
if ! id "$APP_USER" >/dev/null 2>&1; then
  adduser --disabled-password --gecos "" "$APP_USER"
fi
usermod -aG systemd-journal "$APP_USER" # lets it read the site's logs
install -d -m 700 -o "$APP_USER" -g "$APP_USER" "/home/$APP_USER/.ssh"
KEYS="/home/$APP_USER/.ssh/authorized_keys"
if [[ -s /root/.ssh/authorized_keys ]]; then
  touch "$KEYS"
  # Give the user the same SSH keys as root (the ones added in hPanel), without duplicates.
  while IFS= read -r key || [[ -n "$key" ]]; do
    [[ -z "$key" || "$key" == \#* ]] && continue
    grep -qxF "$key" "$KEYS" || echo "$key" >>"$KEYS"
  done </root/.ssh/authorized_keys
  chown "$APP_USER:$APP_USER" "$KEYS"
  chmod 600 "$KEYS"
  echo "SSH keys copied from root."
else
  echo "Warning: root has no SSH key, so nobody can sign in as $APP_USER to deploy."
  echo "Add your public key in hPanel (VPS, Settings, SSH keys), then run this script again."
fi

step "Creating folders"
install -d -o "$APP_USER" -g "$APP_USER" "$APP_DIR" "$APP_DIR/releases" "$APP_DIR/shared" "$APP_DIR/shared/media"
install -d -m 750 -o "$APP_USER" -g "$APP_USER" "$BACKUP_DIR"

step "Setting up the PostgreSQL database"
systemctl enable --now postgresql >/dev/null
psql_admin() { runuser -u postgres -- psql -v ON_ERROR_STOP=1 -qtA "$@"; }
ENV_FILE="$APP_DIR/shared/.env"
if [[ ! -f "$ENV_FILE" ]]; then
  DB_PASS=$(openssl rand -hex 24)
  if [[ "$(psql_admin -c "select 1 from pg_roles where rolname = '$DB_USER'")" == 1 ]]; then
    psql_admin -c "alter role $DB_USER with login password '$DB_PASS'"
  else
    psql_admin -c "create role $DB_USER with login password '$DB_PASS'"
  fi
  if [[ "$(psql_admin -c "select 1 from pg_database where datname = '$DB_NAME'")" != 1 ]]; then
    runuser -u postgres -- createdb -O "$DB_USER" "$DB_NAME"
  fi

  step "Writing the settings file $ENV_FILE"
  NOINDEX_VALUE=""
  if [[ $PREVIEW == 1 ]]; then NOINDEX_VALUE=true; fi
  umask 077
  cat >"$ENV_FILE" <<EOF
# Stream Holding website settings on this server. Keep this file private.
DATABASE_URL=postgres://$DB_USER:$DB_PASS@127.0.0.1:5432/$DB_NAME
PAYLOAD_SECRET=$(openssl rand -hex 32)
PREVIEW_SECRET=$(openssl rand -hex 32)
NEXT_PUBLIC_SERVER_URL=https://$PRIMARY
MEDIA_DIR=$APP_DIR/shared/media
# true on a preview address: keeps the site out of search engines. set-domain.sh sets and clears it.
NOINDEX=$NOINDEX_VALUE

# First owner account. Fill both in, deploy once with --seed, then delete these two lines.
SEED_OWNER_EMAIL=
SEED_OWNER_PASSWORD=

# Email for contact form alerts and password resets, sent through Resend (section 8 of
# docs/DEPLOY_HOSTINGER.md). Once the domain is verified there: SMTP_HOST=smtp.resend.com and
# SMTP_PASS=the Resend API key. While SMTP_HOST is empty, emails are only written to the log.
SMTP_HOST=
SMTP_PORT=465
SMTP_USER=resend
SMTP_PASS=
EMAIL_FROM=no-reply@streamdgroup.com
CONTACT_ALERT_EMAIL=
EOF
  umask 022
  chown "$APP_USER:$APP_USER" "$ENV_FILE"
  chmod 600 "$ENV_FILE"
  echo "Database and settings file created. The database password is only in this file."
else
  echo "$ENV_FILE already exists: left as it is."
fi

step "Installing the website service"
install -m 644 "$HERE/stream-holding.service" "/etc/systemd/system/$APP.service"
systemctl daemon-reload
systemctl enable "$APP.service" >/dev/null
# The deploy user may restart the site, and nothing else, without a password.
SUDOERS="/etc/sudoers.d/$APP"
echo "$APP_USER ALL=(root) NOPASSWD: /usr/bin/systemctl restart $APP, /usr/bin/systemctl status $APP" >"$SUDOERS.tmp"
visudo -cf "$SUDOERS.tmp" >/dev/null
install -m 440 "$SUDOERS.tmp" "$SUDOERS"
rm -f "$SUDOERS.tmp"

step "Configuring Nginx for: ${DOMAINS[*]}"
SITE="/etc/nginx/sites-available/$APP"
if [[ ! -f "$SITE" ]]; then
  sed "s/__SERVER_NAMES__/${DOMAINS[*]}/" "$HERE/nginx-site.conf" >"$SITE"
else
  echo "$SITE already exists: left as it is (use set-domain.sh to change the addresses)."
fi
ln -sfn "$SITE" "/etc/nginx/sites-enabled/$APP"
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx

step "Turning on the firewall: SSH, HTTP and HTTPS only"
SSH_PORT=$(sshd -T 2>/dev/null | awk '$1 == "port" { print $2; exit }')
ufw allow "${SSH_PORT:-22}/tcp" >/dev/null
ufw allow 'Nginx Full' >/dev/null
ufw --force enable >/dev/null
ufw status

step "Scheduling the daily backup (03:15 UAE time)"
install -m 755 "$HERE/backup.sh" "/usr/local/bin/$APP-backup"
touch "/var/log/$APP-backup.log"
chown "$APP_USER:$APP_USER" "/var/log/$APP-backup.log"
echo "15 3 * * * $APP_USER /usr/local/bin/$APP-backup >>/var/log/$APP-backup.log 2>&1" >"/etc/cron.d/$APP-backup"
chmod 644 "/etc/cron.d/$APP-backup"

step "Server ready"
cat <<EOF
Next steps (details in docs/DEPLOY_HOSTINGER.md):

 1. Fill in the first owner account and the email settings:
      nano $ENV_FILE

 2. From your computer, in the project folder:
      SSH_TARGET=$APP_USER@<server address> ./deploy/deploy.sh --seed

 3. Point the domain to this server, then turn on HTTPS:
      bash $APP_DIR/current/deploy/set-domain.sh $([[ $PREVIEW == 1 ]] && echo "--preview ")${DOMAINS[*]}
EOF
