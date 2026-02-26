#!/bin/bash
cd "$(dirname "$0")"

echo "Checking Python version..."
python3 --version 2>/dev/null || { echo "[Error] Python3 not found. Please install Python 3.10+."; exit 1; }

echo ""
echo "Creating virtual environment..."
python3 -m venv venv

echo ""
echo "Installing packages (this may take a few minutes)..."
venv/bin/pip install -r requirements.txt

echo ""
echo "========================================"
echo "Setup complete!"
echo "Run ./start.sh to launch the app."
echo "========================================"
