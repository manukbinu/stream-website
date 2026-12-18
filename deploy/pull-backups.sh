#!/usr/bin/env bash
# Copies the server's backups to this computer, into ./backups, so a copy exists away from the server.
#
#   SSH_TARGET=stream@203.0.113.10 ./deploy/pull-backups.sh
set -euo pipefail

cd "$(dirname "$0")/.."
TARGET=${SSH_TARGET:?Set SSH_TARGET to the server login, for example: SSH_TARGET=stream@203.0.113.10 ./deploy/pull-backups.sh}
mkdir -p backups
rsync -az "$TARGET:/var/backups/stream-holding/" backups/
echo "Backups copied to $(pwd)/backups"
