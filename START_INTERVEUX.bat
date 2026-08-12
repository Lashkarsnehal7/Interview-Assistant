@echo off

echo Starting IntervueX AI...

start cmd /k "cd /d D:\AI-Interview-Platform\backend && ..\.venv\Scripts\activate && python app.py"

timeout /t 3 > nul

start cmd /k "cd /d D:\AI-Interview-Platform\frontend && npm run dev"

timeout /t 5 > nul

start http://localhost:5173

exit