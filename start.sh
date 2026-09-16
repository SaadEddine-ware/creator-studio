#!/bin/bash

echo "========================================"
echo "  Creator Studio - Starting..."
echo "========================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "[ERROR] Node.js is not installed!"
    echo ""
    echo "Please install Node.js:"
    echo "  - macOS: brew install node"
    echo "  - Ubuntu/Debian: curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - && sudo apt install -y nodejs"
    echo "  - Or visit: https://nodejs.org"
    exit 1
fi

echo "[OK] Node.js detected: $(node -v)"

# Check if Ollama is running
if curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo "[OK] Ollama is running"
else
    echo "[WARNING] Ollama is not running!"
    echo ""
    echo "  To use AI features, install and start Ollama:"
    echo "  1. Run: curl -fsSL https://ollama.com/install.sh | sh"
    echo "  2. Run: ollama pull llama3.2"
    echo "  3. Ollama will start automatically"
    echo ""
    echo "  Continuing anyway..."
    echo ""
fi

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "[SETUP] Installing dependencies..."
    npm install
    echo "[OK] Dependencies installed"
    echo ""
fi

echo "[START] Launching Creator Studio..."
echo "[INFO] The app will open at http://localhost:3000"
echo "[INFO] Press Ctrl+C to stop"
echo ""

npm run dev
