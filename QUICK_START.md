# MeetingAI - Quick Start Guide

## 🚀 Quick Start

The MeetingAI project has been simplified to use a single startup script that can run the entire project with different configurations.

### Prerequisites

- **Docker & Docker Compose** (for containerized setup)
- **Node.js 20+** (for local development)
- **Python 3.11+** (for local development)
- **PostgreSQL** (for local development)
- **Redis** (for local development)

### 🐳 Using Docker (Recommended)

#### Development Environment
```bash
# On Linux/Mac
./start-project.sh dev

# On Windows
start-project.bat dev
```

#### Production Environment
```bash
# On Linux/Mac
./start-project.sh prod

# On Windows
start-project.bat prod
```

#### With Monitoring
```bash
# On Linux/Mac
./start-project.sh monitor

# On Windows
start-project.bat monitor
```

### 💻 Local Development (without Docker)

```bash
# On Linux/Mac
./start-project.sh local

# On Windows
start-project.bat local
```

## 📋 Available Commands

| Command | Description |
|---------|-------------|
| `dev` | Start development environment with Docker |
| `prod` | Start production environment with Docker |
| `monitor` | Start with monitoring (Prometheus + Grafana) |
| `local` | Start services locally (without Docker) |
| `stop` | Stop all services |
| `status` | Show service status |
| `logs [SERVICE]` | Show logs (all services or specific service) |
| `help` | Show help message |

## 🌐 Service URLs

Once started, the following services will be available:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **AI Pipeline**: http://localhost:8000
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379
- **Prometheus** (with monitoring): http://localhost:9090
- **Grafana** (with monitoring): http://localhost:3002 (admin/admin)

## ⚙️ Configuration

The project uses a single consolidated `.env` file for all environment variables. Follow these steps to set up:

### 1. Create Environment File
```bash
# On Windows
setup-env.bat

# On Linux/Mac
./setup-env.sh
```

### 2. Update API Keys
Edit the `.env` file and add your API keys:

#### Required API Keys
- `OPENAI_API_KEY` - OpenAI API key for AI features
- `ANTHROPIC_API_KEY` - Anthropic API key for Claude integration

#### Optional Configuration
- AWS credentials for S3 storage
- Platform integration keys (Zoom, Teams, Google, Salesforce, etc.)
- Auth0 configuration for authentication
- Enterprise SSO (SAML/OIDC) configuration

## 🛠️ Manual Setup (Alternative)

If you prefer to set up manually:

1. **Install dependencies**:
   ```bash
   # Backend
   cd backend && npm install
   
   # Frontend
   cd frontend && npm install
   
   # AI Pipeline
   cd ai-pipeline && pip install -r requirements.txt
   ```

2. **Set up environment variables**:
   - Copy `.env.example` to `.env` in each directory
   - Update with your API keys and configuration

3. **Start services**:
   ```bash
   # Backend
   cd backend && npm run start:dev
   
   # Frontend
   cd frontend && npm run dev
   
   # AI Pipeline
   cd ai-pipeline && uvicorn main:app --reload
   ```

## 📁 Project Structure

```
Meeting Summarizer/
├── backend/           # NestJS backend API
├── frontend/          # Next.js frontend
├── ai-pipeline/       # FastAPI AI services
├── nginx/             # Nginx configuration
├── docker-compose.yml # Main Docker Compose file
├── start-project.sh   # Linux/Mac startup script
├── start-project.bat  # Windows startup script
├── setup-env.sh       # Linux/Mac environment setup
├── setup-env.bat      # Windows environment setup
├── env.config         # Environment template
└── .env               # Environment configuration (created from template)
```

## 🔧 Troubleshooting

### Common Issues

1. **Port conflicts**: Make sure ports 3000, 3001, 8000, 5432, 6379 are available
2. **Docker not running**: Ensure Docker Desktop is running
3. **Permission denied**: Make sure the startup script is executable (`chmod +x start-project.sh`)

### Viewing Logs

```bash
# All services
./start-project.sh logs

# Specific service
./start-project.sh logs backend
```

### Stopping Services

```bash
./start-project.sh stop
```

## 📚 Documentation

- [API Documentation](http://localhost:3001/docs) (when backend is running)
- [AI Pipeline Documentation](http://localhost:8000/docs) (when AI pipeline is running)
- [Product Requirements Document](meeting_summarizer_prd.md)

## 🆘 Support

For issues and questions:
- Check the logs: `./start-project.sh logs`
- Review the troubleshooting section
- Create an issue in the project repository
