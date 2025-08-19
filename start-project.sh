#!/bin/bash

# MeetingAI Project Startup Script
# This script can start the entire MeetingAI project with different configurations

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_header() {
    echo -e "${BLUE}$1${NC}"
}

# Function to check if Docker is installed
check_docker() {
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    print_status "Docker $(docker --version) ✓"
    print_status "Docker Compose $(docker-compose --version) ✓"
}

# Function to create environment file
create_env_file() {
    if [ ! -f .env ]; then
        print_header "Creating .env file from template..."
        if [ -f env.config ]; then
            cp env.config .env
            print_status "Created .env file from env.config template. Please update it with your API keys and configuration."
        else
            print_error "env.config template not found. Please create it first."
            exit 1
        fi
    else
        print_status ".env file already exists"
    fi
}

# Function to start development environment
start_development() {
    print_header "Starting MeetingAI Development Environment..."
    
    check_docker
    create_env_file
    
    print_status "Building and starting all services..."
    docker-compose up --build -d
    
    print_status "Waiting for services to be ready..."
    sleep 10
    
    # Check if services are running
    if docker-compose ps | grep -q "Up"; then
        print_status "All services are running! 🎉"
        echo ""
        echo "Services:"
        echo "  Frontend:     http://localhost:3000"
        echo "  Backend API:  http://localhost:3001"
        echo "  AI Pipeline:  http://localhost:8000"
        echo "  PostgreSQL:   localhost:5432"
        echo "  Redis:        localhost:6379"
        echo ""
        echo "To view logs: docker-compose logs -f"
        echo "To stop:       docker-compose down"
    else
        print_error "Some services failed to start. Check logs with: docker-compose logs"
        exit 1
    fi
}

# Function to start production environment
start_production() {
    print_header "Starting MeetingAI Production Environment..."
    
    check_docker
    create_env_file
    
    # Set production environment variables
    export NODE_ENV=production
    export ENVIRONMENT=production
    export DEBUG=false
    
    print_status "Building and starting production services..."
    docker-compose up --build -d
    
    print_status "Starting Nginx reverse proxy..."
    docker-compose --profile nginx up -d nginx
    
    print_status "Waiting for services to be ready..."
    sleep 15
    
    print_status "Production environment is running! 🎉"
    echo ""
    echo "Services:"
    echo "  Frontend:     http://localhost:3000"
    echo "  Backend API:  http://localhost:3001"
    echo "  AI Pipeline:  http://localhost:8000"
    echo "  Nginx:        http://localhost:80"
    echo ""
    echo "To view logs: docker-compose logs -f"
    echo "To stop:       docker-compose down"
}

# Function to start with monitoring
start_with_monitoring() {
    print_header "Starting MeetingAI with Monitoring..."
    
    check_docker
    create_env_file
    
    print_status "Building and starting all services..."
    docker-compose up --build -d
    
    print_status "Starting monitoring services..."
    docker-compose --profile monitoring up -d
    
    print_status "Waiting for services to be ready..."
    sleep 15
    
    print_status "All services with monitoring are running! 🎉"
    echo ""
    echo "Services:"
    echo "  Frontend:     http://localhost:3000"
    echo "  Backend API:  http://localhost:3001"
    echo "  AI Pipeline:  http://localhost:8000"
    echo "  Prometheus:   http://localhost:9090"
    echo "  Grafana:      http://localhost:3002 (admin/admin)"
    echo ""
    echo "To view logs: docker-compose logs -f"
    echo "To stop:       docker-compose down"
}

# Function to start services locally (without Docker)
start_local() {
    print_header "Starting MeetingAI Locally (without Docker)..."
    
    # Check if required tools are installed
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js 20+ first."
        exit 1
    fi
    
    if ! command -v python3 &> /dev/null; then
        print_error "Python 3.11+ is not installed. Please install Python 3.11+ first."
        exit 1
    fi
    
    if ! command -v psql &> /dev/null; then
        print_error "PostgreSQL client is not installed. Please install PostgreSQL first."
        exit 1
    fi
    
    if ! command -v redis-cli &> /dev/null; then
        print_error "Redis client is not installed. Please install Redis first."
        exit 1
    fi
    
    print_status "Starting services locally..."
    
    # Start PostgreSQL and Redis with Docker (if not running locally)
    if ! pg_isready -h localhost -p 5432 &> /dev/null; then
        print_status "Starting PostgreSQL with Docker..."
        docker run -d --name meeting-ai-postgres-local \
            -e POSTGRES_DB=meeting_ai \
            -e POSTGRES_USER=meetingai \
            -e POSTGRES_PASSWORD=meetingai_password \
            -p 5432:5432 \
            postgres:15-alpine
    fi
    
    if ! redis-cli ping &> /dev/null; then
        print_status "Starting Redis with Docker..."
        docker run -d --name meeting-ai-redis-local \
            -p 6379:6379 \
            redis:7-alpine
    fi
    
    # Wait for database to be ready
    print_status "Waiting for database to be ready..."
    sleep 5
    
    # Start backend
    print_status "Starting backend..."
    cd backend
    npm install
    npm run start:dev &
    BACKEND_PID=$!
    cd ..
    
    # Start AI pipeline
    print_status "Starting AI pipeline..."
    cd ai-pipeline
    pip install -r requirements.txt
    uvicorn main:app --host 0.0.0.0 --port 8000 --reload &
    AI_PIPELINE_PID=$!
    cd ..
    
    # Start frontend
    print_status "Starting frontend..."
    cd frontend
    npm install
    npm run dev &
    FRONTEND_PID=$!
    cd ..
    
    print_status "All services are running locally! 🎉"
    echo ""
    echo "Services:"
    echo "  Frontend:     http://localhost:3000"
    echo "  Backend API:  http://localhost:3001"
    echo "  AI Pipeline:  http://localhost:8000"
    echo ""
    echo "Press Ctrl+C to stop all services"
    
    # Wait for user to stop
    trap "kill $BACKEND_PID $AI_PIPELINE_PID $FRONTEND_PID 2>/dev/null; exit" INT
    wait
}

# Function to stop all services
stop_services() {
    print_header "Stopping MeetingAI services..."
    
    if command -v docker-compose &> /dev/null; then
        docker-compose down
        print_status "Docker services stopped"
    fi
    
    # Stop local containers if they exist
    docker stop meeting-ai-postgres-local meeting-ai-redis-local 2>/dev/null || true
    docker rm meeting-ai-postgres-local meeting-ai-redis-local 2>/dev/null || true
    
    print_status "All services stopped"
}

# Function to show status
show_status() {
    print_header "MeetingAI Service Status"
    
    if command -v docker-compose &> /dev/null; then
        docker-compose ps
    fi
    
    echo ""
    echo "Local containers:"
    docker ps --filter "name=meeting-ai" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
}

# Function to show logs
show_logs() {
    if [ -z "$1" ]; then
        print_header "Showing logs for all services..."
        docker-compose logs -f
    else
        print_header "Showing logs for $1..."
        docker-compose logs -f "$1"
    fi
}

# Function to show help
show_help() {
    echo "MeetingAI Project Startup Script"
    echo ""
    echo "Usage: $0 [COMMAND]"
    echo ""
    echo "Commands:"
    echo "  dev           Start development environment with Docker"
    echo "  prod          Start production environment with Docker"
    echo "  monitor       Start with monitoring (Prometheus + Grafana)"
    echo "  local         Start services locally (without Docker)"
    echo "  stop          Stop all services"
    echo "  status        Show service status"
    echo "  logs [SERVICE] Show logs (all services or specific service)"
    echo "  help          Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 dev                    # Start development environment"
    echo "  $0 prod                   # Start production environment"
    echo "  $0 logs backend           # Show backend logs"
    echo "  $0 stop                   # Stop all services"
}

# Main script logic
case "${1:-dev}" in
    "dev"|"development")
        start_development
        ;;
    "prod"|"production")
        start_production
        ;;
    "monitor"|"monitoring")
        start_with_monitoring
        ;;
    "local")
        start_local
        ;;
    "stop")
        stop_services
        ;;
    "status")
        show_status
        ;;
    "logs")
        show_logs "$2"
        ;;
    "help"|"-h"|"--help")
        show_help
        ;;
    *)
        print_error "Unknown command: $1"
        echo ""
        show_help
        exit 1
        ;;
esac
