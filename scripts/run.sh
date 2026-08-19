#!/bin/bash
# XHTML Formatter GUI macOS/Linux Launcher
echo "Starting local web server..."
cd "$(dirname "$0")/.."
node format-code.js --gui
