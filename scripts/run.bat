@echo off
title XHTML Formatter GUI
echo Starting local web server...
cd /d "%~dp0.."
node format-code.js --gui
pause
