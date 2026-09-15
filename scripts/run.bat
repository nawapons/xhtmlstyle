@echo off
title XHTML Formatter GUI
echo Starting local web server...
cd /d "%~dp0.."
node main.js --gui
pause
