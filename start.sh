#!/usr/bin/env bash
# Starts the API (port 8000) and the website (port 5173)
cd "$(dirname "$0")"
php -S localhost:8000 -t backend backend/router.php &
trap "kill $!" EXIT
cd frontend && { [ -d node_modules ] || npm install; } && npm run dev
