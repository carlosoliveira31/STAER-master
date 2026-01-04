@echo off
echo Iniciando o Projeto STAER...

:: Iniciar o Backend em uma nova janela
start cmd /k "cd backend && .venv\Scripts\activate && python main.py"

:: Iniciar o Frontend nesta janela
cd frontend
npm run dev