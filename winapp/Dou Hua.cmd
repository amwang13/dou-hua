@echo off
rem Double-click to open Dou Hua.
start "" powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0app\launch.ps1"
