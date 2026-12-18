#!/usr/bin/env bash
# shellcheck disable=SC2029 # the paths below are meant to be filled in here, before they reach the server
# Puts this version of the site live on the server. Run it on your computer, in the project folder:
#
#   SSH_TARGET=stream@203.0.113.10 ./deploy/deploy.sh             deploy
#   SSH_TARGET=stream@203.0.113.10 ./deploy/deploy.sh --seed      first deploy: also load the content
#   SSH_TARGET=stream@203.0.113.10 ./deploy/deploy.sh --rollback  go back to the previous version
#
# It checks the code (type check, lint, tests; skip with SKIP_CHECKS=1), uploads it to a new release
# folder on the server, then builds there and switches over. The live site keeps running during the build.
set -euo pipefail

cd "$(dirname "$0")/.."
TARGET=${SSH_TARGET:?Set SSH_TARGET to the server login, for example: SSH_TARGET=stream@203.0.113.10 ./deploy/deploy.sh}
APP_DIR=/var/www/stream-holding
MODE=${1:-}

case "$MODE" in
  "" | --seed | --rollback) ;;
  *)
    echo "Unknown option: $MODE (use --seed or --rollback)"
    exit 1
    ;;
esac

# Interactive runs get a terminal on the server, so Ctrl-C stops the build there too.
TTY=()
if [[ -t 0 && -t 1 ]]; then TTY=(-t); fi

if [[ "$MODE" == "--rollback" ]]; then
  ssh ${TTY[@]+"${TTY[@]}"} "$TARGET" "bash $APP_DIR/current/deploy/release.sh --rollback"
  exit
fi

if [[ "${SKIP_CHECKS:-}" != 1 ]]; then
  echo "== Checking the code"
  npm run --silent typecheck
  npm run --silent lint
  npm run --silent test
fi

RELEASE="$APP_DIR/releases/$(date -u +%Y%m%d-%H%M%S)"
echo "== Uploading to $TARGET:$RELEASE"
ssh "$TARGET" "mkdir -p '$RELEASE'"
rsync -az --exclude-from=deploy/rsync-exclude.txt ./ "$TARGET:$RELEASE/"

echo "== Building on the server (a few minutes)"
ssh ${TTY[@]+"${TTY[@]}"} "$TARGET" "bash '$RELEASE/deploy/release.sh' '$RELEASE' $MODE"
