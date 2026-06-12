#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")"
echo "Coffee Passport: http://127.0.0.1:8081"
echo "Press Ctrl+C to stop."
python3 -m http.server 8081 --bind 127.0.0.1
