#!/usr/bin/env bash
# Sets the web address(es) the site answers on and turns on HTTPS for them (Let's Encrypt).
# Run as root on the server, after the domain's DNS points to this server:
#
#   bash set-domain.sh --preview new.streamdgroup.com             a preview copy, kept out of search engines
#   bash set-domain.sh streamdgroup.com www.streamdgroup.com      going live: search engines welcome
#
# If the address or the preview setting changes, deploy again from your computer afterwards:
# both are built into the site.
set -euo pipefail

APP=stream-holding
APP_DIR=/var/www/$APP
HERE=$(cd "$(dirname "$0")" && pwd)
SITE="/etc/nginx/sites-available/$APP"
ENV_FILE="$APP_DIR/shared/.env"
PREVIEW=0
if [[ "${1:-}" == "--preview" ]]; then
  PREVIEW=1
  shift
fi

if [[ $# -lt 1 ]]; then
  echo "Usage: bash set-domain.sh [--preview] <domain> [more domains]"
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

echo "== Checking that the addresses point to this server"
SERVER_IPS=$(hostname -I)
# SKIP_DNS_CHECK=1 for DNS behind a proxy such as Cloudflare, where the names resolve to the proxy.
for d in "${DOMAINS[@]}"; do
  [[ "${SKIP_DNS_CHECK:-}" == 1 ]] && break
  found=$(getent ahostsv4 "$d" | awk '{ print $1; exit }' || true)
  if [[ -z "$found" ]]; then
    echo "$d does not resolve yet. Add an A record for it pointing to this server, wait a few minutes, and try again."
    exit 1
  fi
  if [[ " $SERVER_IPS " != *" $found "* ]]; then
    echo "$d points to $found, which is not this server ($SERVER_IPS). Update its A record, wait, and try again."
    exit 1
  fi
  echo "$d -> $found"
done

echo "== Writing the Nginx site for: ${DOMAINS[*]}"
[[ -f "$SITE" ]] && cp "$SITE" "$SITE.bak"
sed "s/__SERVER_NAMES__/${DOMAINS[*]}/" "$HERE/nginx-site.conf" >"$SITE"
nginx -t
systemctl reload nginx

echo "== Turning on HTTPS (Let's Encrypt asks for an email address and its terms the first time)"
args=()
for d in "${DOMAINS[@]}"; do args+=(-d "$d"); done
certbot --nginx "${args[@]}" --redirect

old=$(sed -n 's/^NEXT_PUBLIC_SERVER_URL=//p' "$ENV_FILE" | head -n 1)
new="https://$PRIMARY"
sed -i "s|^NEXT_PUBLIC_SERVER_URL=.*|NEXT_PUBLIC_SERVER_URL=$new|" "$ENV_FILE"

old_noindex=$(sed -n 's/^NOINDEX=//p' "$ENV_FILE" | head -n 1)
new_noindex=""
if [[ $PREVIEW == 1 ]]; then new_noindex=true; fi
if grep -q '^NOINDEX=' "$ENV_FILE"; then
  sed -i "s|^NOINDEX=.*|NOINDEX=$new_noindex|" "$ENV_FILE"
else
  echo "NOINDEX=$new_noindex" >>"$ENV_FILE"
fi

echo
echo "HTTPS is on for ${DOMAINS[*]}."
if [[ $PREVIEW == 1 ]]; then
  echo "This is a preview: search engines are asked to stay away."
else
  echo "Search engines are welcome."
fi
if [[ "$old" != "$new" || "$old_noindex" != "$new_noindex" ]]; then
  echo
  echo "Deploy again from your computer so the site picks this up:  SSH_TARGET=stream@<server> ./deploy/deploy.sh"
fi
if [[ "$old" != "$new" && -n "$old" ]]; then
  old_host=${old#https://}
  if [[ -d "/etc/letsencrypt/live/$old_host" ]]; then
    echo
    echo "The old address $old_host is no longer used. Delete its DNS record at SiteGround, and its certificate:"
    echo "  certbot delete --cert-name $old_host"
  fi
fi
