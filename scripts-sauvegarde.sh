#!/bin/sh
# Sauvegarde de la base de données et des fichiers téléversés.
# Usage : sh scripts-sauvegarde.sh   (à planifier chaque nuit avec crontab -e)
set -e
cd "$(dirname "$0")"
mkdir -p sauvegardes
STAMP=$(date +%Y-%m-%d_%H%M)
sqlite3 data/almountada.db ".backup 'sauvegardes/almountada-$STAMP.db'" 2>/dev/null || cp data/almountada.db "sauvegardes/almountada-$STAMP.db"
tar -czf "sauvegardes/uploads-$STAMP.tar.gz" uploads
find sauvegardes -type f -mtime +30 -delete
echo "Sauvegarde terminée : sauvegardes/*-$STAMP.*"
