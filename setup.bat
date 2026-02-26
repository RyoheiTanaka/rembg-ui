@echo off
setlocal enabledelayedexpansion
cd /d %~dp0

echo Checking Python version...
set PYTHON=

:: Windows公式Pythonランチャー（推奨）
py -3 --version >nul 2>&1
if not errorlevel 1 set PYTHON=py -3

:: AppData配下の公式インストール（313 → 312 → 311 → 310 の順で探す）
if not defined PYTHON (
    for %%v in (313 312 311 310) do (
        if not defined PYTHON (
            if exist "%LOCALAPPDATA%\Programs\Python\Python%%v\python.exe" (
                set PYTHON=!LOCALAPPDATA!\Programs\Python\Python%%v\python.exe
            )
        )
    )
)

if not defined PYTHON (
    echo [Error] Python 3.10+ not found.
    echo Please install Python from https://www.python.org/
    pause
    exit /b 1
)
echo Using: !PYTHON!

echo.
echo Creating virtual environment...
"!PYTHON!" -m venv venv

echo.
echo パッケージをインストール中（数分かかります）...
call venv\Scripts\activate
pip install -r requirements.txt

echo.
echo ========================================
echo セットアップ完了！
echo 次回から launch.bat を実行してください。
echo ========================================
pause
