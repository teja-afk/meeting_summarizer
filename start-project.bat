@echo off
setlocal enabledelayedexpansion

REM MeetingAI Project Startup Script for Windows
REM This script can start the entire MeetingAI project with different configurations

echo MeetingAI Project Startup Script
echo ================================

if "%1"=="" (
    set COMMAND=dev
) else (
    set COMMAND=%1
)

if "%COMMAND%"=="help" goto help
if "%COMMAND%"=="-h" goto help
if "%COMMAND%"=="--help" goto help
if "%COMMAND%"=="dev" goto dev
if "%COMMAND%"=="development" goto dev
if "%COMMAND%"=="prod" goto prod
if "%COMMAND%"=="production" goto prod
if "%COMMAND%"=="monitor" goto monitor
if "%COMMAND%"=="monitoring" goto monitor
if "%COMMAND%"=="local" goto local
if "%COMMAND%"=="stop" goto stop
if "%COMMAND%"=="status" goto status
if "%COMMAND%"=="logs" goto logs
goto unknown

:dev
echo [INFO] Starting MeetingAI Development Environment...
call :check_docker
call :create_env_file
echo [INFO] Building and starting all services...
docker-compose up --build -d
echo [INFO] Waiting for services to be ready...
timeout /t 10 /nobreak >nul
echo [INFO] All services are running! 🎉
echo.
echo Services:
echo   Frontend:     http://localhost:3000
echo   Backend API:  http://localhost:3001
echo   AI Pipeline:  http://localhost:8000
echo   PostgreSQL:   localhost:5432
echo   Redis:        localhost:6379
echo.
echo To view logs: docker-compose logs -f
echo To stop:       docker-compose down
goto end

:prod
echo [INFO] Starting MeetingAI Production Environment...
call :check_docker
call :create_env_file
set NODE_ENV=production
set ENVIRONMENT=production
set DEBUG=false
echo [INFO] Building and starting production services...
docker-compose up --build -d
echo [INFO] Starting Nginx reverse proxy...
docker-compose --profile nginx up -d nginx
echo [INFO] Waiting for services to be ready...
timeout /t 15 /nobreak >nul
echo [INFO] Production environment is running! 🎉
echo.
echo Services:
echo   Frontend:     http://localhost:3000
echo   Backend API:  http://localhost:3001
echo   AI Pipeline:  http://localhost:8000
echo   Nginx:        http://localhost:80
echo.
echo To view logs: docker-compose logs -f
echo To stop:       docker-compose down
goto end

:monitor
echo [INFO] Starting MeetingAI with Monitoring...
call :check_docker
call :create_env_file
echo [INFO] Building and starting all services...
docker-compose up --build -d
echo [INFO] Starting monitoring services...
docker-compose --profile monitoring up -d
echo [INFO] Waiting for services to be ready...
timeout /t 15 /nobreak >nul
echo [INFO] All services with monitoring are running! 🎉
echo.
echo Services:
echo   Frontend:     http://localhost:3000
echo   Backend API:  http://localhost:3001
echo   AI Pipeline:  http://localhost:8000
echo   Prometheus:   http://localhost:9090
echo   Grafana:      http://localhost:3002 (admin/admin)
echo.
echo To view logs: docker-compose logs -f
echo To stop:       docker-compose down
goto end

:local
echo [INFO] Starting MeetingAI Locally (without Docker)...
echo [WARNING] This requires Node.js, Python, PostgreSQL, and Redis to be installed locally.
echo [INFO] Starting services locally...
echo [INFO] Starting backend...
cd backend
start "Backend" cmd /k "npm install && npm run start:dev"
cd ..
echo [INFO] Starting AI pipeline...
cd ai-pipeline
start "AI Pipeline" cmd /k "pip install -r requirements.txt && uvicorn main:app --host 0.0.0.0 --port 8000 --reload"
cd ..
echo [INFO] Starting frontend...
cd frontend
start "Frontend" cmd /k "npm install && npm run dev"
cd ..
echo [INFO] All services are running locally! 🎉
echo.
echo Services:
echo   Frontend:     http://localhost:3000
echo   Backend API:  http://localhost:3001
echo   AI Pipeline:  http://localhost:8000
echo.
echo Close the command windows to stop services
goto end

:stop
echo [INFO] Stopping MeetingAI services...
docker-compose down
docker stop meeting-ai-postgres-local meeting-ai-redis-local 2>nul
docker rm meeting-ai-postgres-local meeting-ai-redis-local 2>nul
echo [INFO] All services stopped
goto end

:status
echo [INFO] MeetingAI Service Status
docker-compose ps
echo.
echo Local containers:
docker ps --filter "name=meeting-ai" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
goto end

:logs
if "%2"=="" (
    echo [INFO] Showing logs for all services...
    docker-compose logs -f
) else (
    echo [INFO] Showing logs for %2...
    docker-compose logs -f %2
)
goto end

:help
echo MeetingAI Project Startup Script
echo.
echo Usage: %0 [COMMAND]
echo.
echo Commands:
echo   dev           Start development environment with Docker
echo   prod          Start production environment with Docker
echo   monitor       Start with monitoring (Prometheus + Grafana)
echo   local         Start services locally (without Docker)
echo   stop          Stop all services
echo   status        Show service status
echo   logs [SERVICE] Show logs (all services or specific service)
echo   help          Show this help message
echo.
echo Examples:
echo   %0 dev                    # Start development environment
echo   %0 prod                   # Start production environment
echo   %0 logs backend           # Show backend logs
echo   %0 stop                   # Stop all services
goto end

:unknown
echo [ERROR] Unknown command: %COMMAND%
echo.
goto help

:check_docker
docker --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker is not installed. Please install Docker first.
    exit /b 1
)
docker-compose --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker Compose is not installed. Please install Docker Compose first.
    exit /b 1
)
echo [INFO] Docker and Docker Compose are available ✓
goto :eof

:create_env_file
if not exist .env (
    echo [INFO] Creating .env file from template...
    if exist env.config (
        copy env.config .env >nul
        echo [INFO] Created .env file from env.config template. Please update it with your API keys and configuration.
    ) else (
        echo [ERROR] env.config template not found. Please create it first.
        exit /b 1
    )
) else (
    echo [INFO] .env file already exists
)
goto :eof

:end
pause
