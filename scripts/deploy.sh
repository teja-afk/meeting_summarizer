#!/bin/bash

# MeetingAI Production Deployment Script
# This script handles the deployment of the MeetingAI application to production

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
ENVIRONMENT=${1:-production}
PROJECT_NAME="meetingai"
BACKUP_DIR="./backups"
DEPLOY_DATE=$(date +"%Y%m%d_%H%M%S")

# Print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if required commands exist
check_requirements() {
    print_status "Checking deployment requirements..."
    
    local requirements=("docker" "docker-compose" "git")
    for cmd in "${requirements[@]}"; do
        if ! command -v $cmd &> /dev/null; then
            print_error "$cmd is required but not installed."
            exit 1
        fi
    done
    
    print_success "All requirements satisfied"
}

# Load environment variables
load_environment() {
    print_status "Loading environment configuration..."
    
    if [ ! -f ".env.${ENVIRONMENT}" ]; then
        print_error "Environment file .env.${ENVIRONMENT} not found"
        exit 1
    fi
    
    export $(cat .env.${ENVIRONMENT} | grep -v '^#' | xargs)
    print_success "Environment configuration loaded"
}

# Create backup of current deployment
create_backup() {
    print_status "Creating backup of current deployment..."
    
    # Create backup directory
    mkdir -p ${BACKUP_DIR}/${DEPLOY_DATE}
    
    # Backup database
    if docker-compose -f docker-compose.prod.yml ps postgres | grep -q "Up"; then
        print_status "Backing up database..."
        docker-compose -f docker-compose.prod.yml exec -T postgres pg_dump -U ${POSTGRES_USER} ${POSTGRES_DB} > ${BACKUP_DIR}/${DEPLOY_DATE}/database_backup.sql
        print_success "Database backup completed"
    fi
    
    # Backup volumes
    print_status "Backing up Docker volumes..."
    docker run --rm -v ${PROJECT_NAME}_postgres_data:/source -v $(pwd)/${BACKUP_DIR}/${DEPLOY_DATE}:/backup alpine tar czf /backup/postgres_data.tar.gz -C /source .
    docker run --rm -v ${PROJECT_NAME}_redis_data:/source -v $(pwd)/${BACKUP_DIR}/${DEPLOY_DATE}:/backup alpine tar czf /backup/redis_data.tar.gz -C /source .
    
    print_success "Backup completed: ${BACKUP_DIR}/${DEPLOY_DATE}"
}

# Pre-deployment health checks
pre_deployment_checks() {
    print_status "Running pre-deployment health checks..."
    
    # Check Docker daemon
    if ! docker info &> /dev/null; then
        print_error "Docker daemon is not running"
        exit 1
    fi
    
    # Check available disk space (require at least 5GB)
    available_space=$(df / | awk 'NR==2 {print $4}')
    required_space=5242880  # 5GB in KB
    
    if [ $available_space -lt $required_space ]; then
        print_error "Insufficient disk space. Required: 5GB, Available: $(($available_space/1024/1024))GB"
        exit 1
    fi
    
    # Check if ports are available
    local ports=("80" "443" "5432" "6379")
    for port in "${ports[@]}"; do
        if netstat -tuln | grep ":$port " &> /dev/null; then
            print_warning "Port $port is already in use"
        fi
    done
    
    print_success "Pre-deployment checks passed"
}

# Pull latest images
pull_images() {
    print_status "Pulling latest Docker images..."
    
    docker-compose -f docker-compose.prod.yml pull
    
    print_success "Latest images pulled"
}

# Run database migrations
run_migrations() {
    print_status "Running database migrations..."
    
    # Start only the database first
    docker-compose -f docker-compose.prod.yml up -d postgres redis
    
    # Wait for database to be ready
    print_status "Waiting for database to be ready..."
    until docker-compose -f docker-compose.prod.yml exec -T postgres pg_isready -U ${POSTGRES_USER}; do
        sleep 2
    done
    
    # Run migrations
    docker-compose -f docker-compose.prod.yml run --rm backend npx prisma migrate deploy
    
    print_success "Database migrations completed"
}

# Deploy application
deploy_application() {
    print_status "Deploying application..."
    
    # Start all services
    docker-compose -f docker-compose.prod.yml up -d
    
    # Wait for services to be healthy
    print_status "Waiting for services to be healthy..."
    sleep 30
    
    print_success "Application deployed"
}

# Post-deployment health checks
post_deployment_checks() {
    print_status "Running post-deployment health checks..."
    
    # Check if all services are running
    local services=("frontend" "backend" "ai-pipeline" "postgres" "redis")
    for service in "${services[@]}"; do
        if ! docker-compose -f docker-compose.prod.yml ps $service | grep -q "Up"; then
            print_error "Service $service is not running"
            rollback_deployment
            exit 1
        fi
    done
    
    # Health check endpoints
    print_status "Checking application health endpoints..."
    
    # Backend health check
    if ! curl -f http://localhost:3001/api/v1/health &> /dev/null; then
        print_error "Backend health check failed"
        rollback_deployment
        exit 1
    fi
    
    # AI Pipeline health check
    if ! curl -f http://localhost:8000/health &> /dev/null; then
        print_error "AI Pipeline health check failed"
        rollback_deployment
        exit 1
    fi
    
    print_success "Post-deployment health checks passed"
}

# Rollback deployment
rollback_deployment() {
    print_warning "Rolling back deployment..."
    
    # Stop current services
    docker-compose -f docker-compose.prod.yml down
    
    # Restore from backup if available
    if [ -d "${BACKUP_DIR}/${DEPLOY_DATE}" ]; then
        print_status "Restoring from backup..."
        
        # Restore database
        if [ -f "${BACKUP_DIR}/${DEPLOY_DATE}/database_backup.sql" ]; then
            docker-compose -f docker-compose.prod.yml up -d postgres
            sleep 10
            docker-compose -f docker-compose.prod.yml exec -T postgres psql -U ${POSTGRES_USER} -d ${POSTGRES_DB} < ${BACKUP_DIR}/${DEPLOY_DATE}/database_backup.sql
        fi
        
        # Restore volumes
        docker run --rm -v ${PROJECT_NAME}_postgres_data:/target -v $(pwd)/${BACKUP_DIR}/${DEPLOY_DATE}:/backup alpine tar xzf /backup/postgres_data.tar.gz -C /target
        docker run --rm -v ${PROJECT_NAME}_redis_data:/target -v $(pwd)/${BACKUP_DIR}/${DEPLOY_DATE}:/backup alpine tar xzf /backup/redis_data.tar.gz -C /target
    fi
    
    print_success "Rollback completed"
}

# Cleanup old backups (keep last 7 days)
cleanup_old_backups() {
    print_status "Cleaning up old backups..."
    
    find ${BACKUP_DIR} -type d -name "20*" -mtime +7 -exec rm -rf {} \; 2>/dev/null || true
    
    print_success "Old backups cleaned up"
}

# Send deployment notification
send_notification() {
    local status=$1
    local message="MeetingAI deployment to ${ENVIRONMENT}: ${status}"
    
    # Send to Slack if webhook is configured
    if [ ! -z "${SLACK_WEBHOOK_URL}" ]; then
        curl -X POST -H 'Content-type: application/json' \
             --data "{\"text\":\"${message}\"}" \
             ${SLACK_WEBHOOK_URL} &> /dev/null || true
    fi
    
    # Log deployment
    echo "[$(date)] ${message}" >> deployment.log
}

# Main deployment function
main() {
    print_status "Starting MeetingAI deployment to ${ENVIRONMENT}"
    
    # Deployment steps
    check_requirements
    load_environment
    pre_deployment_checks
    create_backup
    pull_images
    run_migrations
    deploy_application
    post_deployment_checks
    cleanup_old_backups
    
    print_success "Deployment completed successfully!"
    send_notification "SUCCESS"
    
    # Display deployment information
    echo ""
    echo "========================================"
    echo "   MeetingAI Deployment Information"
    echo "========================================"
    echo "Environment: ${ENVIRONMENT}"
    echo "Deploy Date: ${DEPLOY_DATE}"
    echo "Frontend URL: http://localhost:3000"
    echo "Backend API: http://localhost:3001"
    echo "AI Pipeline: http://localhost:8000"
    echo "========================================"
}

# Handle script interruption
trap 'print_error "Deployment interrupted"; send_notification "FAILED"; exit 1' INT TERM

# Run main function
main "$@"

