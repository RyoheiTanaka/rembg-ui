@echo off
cd /d %~dp0

if not exist venv\Scripts\activate.bat (
    echo [Error] venv が見つかりません。先に setup.bat を実行してください。
    pause
    exit /b 1
)

call venv\Scripts\activate
if errorlevel 1 (
    echo [Error] venv の activate に失敗しました。
    pause
    exit /b 1
)

echo サーバーを起動中です... ブラウザは数秒後に自動で開きます。
echo 停止するには Ctrl+C を押してください。
echo.

:: 3秒後にブラウザを開く（バックグラウンドで）
start /b cmd /c "timeout /t 3 /nobreak >nul && start http://127.0.0.1:8080"

uvicorn main:app --host 127.0.0.1 --port 8080

pause
