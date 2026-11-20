@echo off
REM Starts the API (port 8000) and the website (port 5173)
start "API" cmd /k php -S localhost:8000 -t backend backend\router.php
cd frontend
if not exist node_modules call npm install
call npm run dev
