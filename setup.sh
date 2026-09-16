#!/bin/bash

echo "========================================"
echo "  Creator Studio - One-Time Setup"
echo "========================================"
echo ""

# Install Ollama
echo "[1/3] Installing Ollama..."
if command -v ollama &> /dev/null; then
    echo "[OK] Ollama already installed"
else
    curl -fsSL https://ollama.com/install.sh | sh
    if [ $? -ne 0 ]; then
        echo "[ERROR] Failed to install Ollama"
        echo "Please install manually from: https://ollama.com"
        exit 1
    fi
    echo "[OK] Ollama installed"
fi

echo ""

# Pull the model
echo "[2/3] Pulling llama3.2 model (this may take a few minutes)..."
ollama pull llama3.2
if [ $? -ne 0 ]; then
    echo "[WARNING] Failed to pull model. You can try later with: ollama pull llama3.2"
fi

echo ""

# Install Node dependencies
echo "[3/3] Installing Node.js dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "[ERROR] Failed to install dependencies"
    exit 1
fi

echo ""
echo "========================================"
echo "  Setup Complete!"
echo "========================================"
echo ""
echo "  Run './start.sh' to launch the app"
echo ""
