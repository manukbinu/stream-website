#!/usr/bin/env bash
# Runs on the server; deploy.sh calls it. Installs, updates the database, builds, switches the site
# to the new release and checks that it answers. If it does not, the previous release goes back live.
#
#   release.sh <release folder> [--seed]    build and switch to a release (--seed: fill an empty database first)
#   release.sh --rollback                   go back to the release before the live one
#
# Database changes are not undone by a rollback; they only ever add to the database.
set -euo pipefail

APP_DIR=${APP_DIR:-/var/www/stream-holding}
KEEP_RELEASES=${KEEP_RELEASES:-3}
PORT=${PORT:-3000}
RESTART_CMD=${RESTART_CMD:-sudo -n /usr/bin/systemctl restart stream-holding}

log() { printf '\n== %s\n' "$*"; }

current_release() { readlink -f "$APP_DIR/current" 2>/dev/null || true; }

releases_sorted() { find "$APP_DIR/releases" -mindepth 1 -maxdepth 1 -type d | sort; }

switch_to() { ln -sfn "$1" "$APP_DIR/current"; }

restart_and_check() {
  # shellcheck disable=SC2086 # RESTART_CMD is a command with arguments
  $RESTART_CMD
  for _ in $(seq 1 45); do
    if curl -fs -o /dev/null --max-time 10 "http://127.0.0.1:$PORT/"; then
      echo "The site is answering."
      return 0
    fi
    sleep 2
  done
  echo "The site did not answer within 90 seconds."
  return 1
}

rollback() {
  local current previous="" r
  current=$(current_release)
  while IFS= read -r r; do
    [[ "$r" == "$current" ]] && break
    previous=$r
  done < <(releases_sorted)
  if [[ -z "$previous" ]]; then
    echo "There is no earlier release to go back to."
    exit 1
  fi
  log "Going back to release $(basename "$previous")"
  switch_to "$previous"
  restart_and_check
}

if [[ "${1:-}" == "--rollback" ]]; then
  rollback
  exit
fi

RELEASE=$(readlink -f "${1:?Usage: release.sh <release folder> [--seed] | --rollback}")
SEED=${2:-}
if [[ ! -f "$RELEASE/package.json" ]]; then
  echo "Not a release folder: $RELEASE"
  exit 1
fi
cd "$RELEASE"
ln -sfn "$APP_DIR/shared/.env" .env

log "Installing packages"
npm ci --no-audit --no-fund

log "Updating the database structure"
npm run payload -- migrate

if [[ "$SEED" == "--seed" ]]; then
  log "Loading the first content (skipped if the database already has users)"
  npm run seed
fi

log "Building the site"
npm run build

before=$(current_release)
log "Switching the site to release $(basename "$RELEASE")"
switch_to "$RELEASE"
if ! restart_and_check; then
  if [[ -n "$before" && "$before" != "$RELEASE" ]]; then
    echo "Putting release $(basename "$before") back."
    switch_to "$before"
    restart_and_check || true
  fi
  echo "Deploy failed. See the logs with: journalctl -u stream-holding -n 100"
  exit 1
fi

log "Removing old releases (keeping the latest $KEEP_RELEASES)"
current=$(current_release)
total=$(releases_sorted | wc -l | tr -d ' ')
if ((total > KEEP_RELEASES)); then
  releases_sorted | head -n "$((total - KEEP_RELEASES))" | while IFS= read -r r; do
    [[ "$r" == "$current" ]] || rm -rf "$r"
  done
fi
echo "Done. Release $(basename "$current") is live."
