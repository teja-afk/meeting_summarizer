#!/bin/bash

echo "MeetingAI Environment Setup"
echo "=========================="

if [ -f .env ]; then
    echo "[WARNING] .env file already exists!"
    read -p "Do you want to overwrite it? (y/N): " OVERWRITE
    if [[ ! $OVERWRITE =~ ^[Yy]$ ]]; then
        echo "Setup cancelled."
        exit 0
    fi
fi

if [ -f env.config ]; then
    cp env.config .env
    echo "[SUCCESS] .env file created from template!"
    echo ""
    echo "Next steps:"
    echo "1. Edit .env file and add your API keys"
    echo "2. Required keys: OPENAI_API_KEY, ANTHROPIC_API_KEY"
    echo "3. Optional keys: AWS credentials, platform integration keys"
    echo ""
    echo "You can now run: ./start-project.sh dev"
else
    echo "[ERROR] env.config template not found!"
    echo "Please make sure env.config exists in the project root."
    exit 1
fi
