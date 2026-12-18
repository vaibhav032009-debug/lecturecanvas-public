@echo off
cd /d "%~dp0"
echo Starting LectureCanvas Public Studio...
start "" "http://localhost:4174"
node --use-system-ca server.mjs
pause
