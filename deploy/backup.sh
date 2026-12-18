#!/usr/bin/env bash
# Daily backup of the Stream Holding website, run by cron as the "stream" user (set up by setup-server.sh).
# The database every day (kept 14 days); the uploaded files on Sundays and on the first run (kept 4 weeks).
#
# Restore the database:  pg_restore --clean --if-exists --no-owner -d stream_holding db-DATE.dump
# Restore the files:     tar -C /var/www/stream-holding/shared -xzf media-DATE.tar.gz
set -euo pipefail
umask 077

APP_DIR=${APP_DIR:-/var/www/stream-holding}
DEST=${BACKUP_DIR:-/var/backups/stream-holding}
DB_NAME=${DB_NAME:-stream_holding}
STAMP=$(date +%F)

# Connects through the local socket as the "stream" user, so no password is needed here.
pg_dump --format=custom --no-owner --file="$DEST/db-$STAMP.dump" "$DB_NAME"

if [[ "$(date +%u)" == 7 || -z "$(find "$DEST" -name 'media-*.tar.gz' -print -quit)" ]]; then
  tar -C "$APP_DIR/shared" -czf "$DEST/media-$STAMP.tar.gz" media
fi

find "$DEST" -name 'db-*.dump' -mtime +14 -delete
find "$DEST" -name 'media-*.tar.gz' -mtime +28 -delete
echo "$(date '+%F %T') backup done, $(du -sh "$DEST" | cut -f1) in $DEST"
