# Script para rodar o MVP de Detecção

Write-Host "🚀 Iniciando Backend e Frontend..." -ForegroundColor Cyan

# Caminho absoluto da raiz
$ROOT = Get-Location

# 1. Iniciar Backend em uma nova janela usando o Python global
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$ROOT\backend'; python app/main.py" -WindowStyle Normal

# 2. Iniciar Frontend em uma nova janela
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$ROOT\frontend'; npm run dev" -WindowStyle Normal

Write-Host "✅ Terminais abertos!" -ForegroundColor Green
Write-Host "Backend: http://localhost:8000"
Write-Host "Frontend: Verifique a URL no terminal do Vite"
