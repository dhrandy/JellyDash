#!/bin/bash

# Media Server Dashboard - Complete Setup Script
# This script sets up everything needed to run the dashboard

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Banner
echo -e "${BLUE}"
cat << "EOF"
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║     MEDIA SERVER DASHBOARD - SETUP SCRIPT            ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
EOF
echo -e "${NC}"

# Function to print colored messages
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to generate random secret
generate_secret() {
    if command_exists openssl; then
        openssl rand -hex 32
    else
        node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
    fi
}

# Check prerequisites
echo ""
print_info "Checking prerequisites..."
echo ""

# Check for Docker
if command_exists docker; then
    DOCKER_VERSION=$(docker --version | cut -d' ' -f3 | cut -d',' -f1)
    print_success "Docker $DOCKER_VERSION detected"
    USE_DOCKER=true
else
    print_warning "Docker not found - will use manual setup"
    USE_DOCKER=false
fi

# Check for Docker Compose
if command_exists docker-compose || docker compose version >/dev/null 2>&1; then
    print_success "Docker Compose detected"
    HAS_COMPOSE=true
else
    if [ "$USE_DOCKER" = true ]; then
        print_warning "Docker Compose not found"
        HAS_COMPOSE=false
    fi
fi

# Check for Node.js
if command_exists node; then
    NODE_VERSION=$(node -v)
    print_success "Node.js $NODE_VERSION detected"
    HAS_NODE=true
else
    print_error "Node.js not found"
    HAS_NODE=false
    if [ "$USE_DOCKER" = false ]; then
        echo ""
        print_error "Either Docker or Node.js is required!"
        echo "Install from: https://nodejs.org/ or https://docker.com/"
        exit 1
    fi
fi

# Check for npm
if command_exists npm; then
    NPM_VERSION=$(npm -v)
    print_success "npm $NPM_VERSION detected"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Ask setup preference
echo "Select setup method:"
echo ""
echo "1) Docker Compose (Recommended - Easiest)"
echo "2) Docker Compose with Demo Services (Test with Jellyfin/Sonarr/Radarr)"
echo "3) Manual Setup (Node.js)"
echo ""
read -p "Enter choice [1-3]: " SETUP_CHOICE

case $SETUP_CHOICE in
    1)
        SETUP_TYPE="docker"
        ;;
    2)
        SETUP_TYPE="docker-demo"
        ;;
    3)
        SETUP_TYPE="manual"
        if [ "$HAS_NODE" = false ]; then
            print_error "Node.js is required for manual setup!"
            exit 1
        fi
        ;;
    *)
        print_error "Invalid choice!"
        exit 1
        ;;
esac

echo ""
print_info "Setting up with: $SETUP_TYPE"
echo ""

# Create project structure
print_info "Creating project structure..."

mkdir -p frontend/src frontend/public data

print_success "Project structure created"

# Generate secrets
print_info "Generating secure secrets..."

JWT_SECRET=$(generate_secret)
SESSION_SECRET=$(generate_secret)

print_success "Secrets generated"

# Create .env file
print_info "Creating environment configuration..."

cat > .env << EOF
# Backend Environment Configuration
NODE_ENV=production
PORT=3001

# Security Secrets (Auto-generated)
JWT_SECRET=$JWT_SECRET
SESSION_SECRET=$SESSION_SECRET

# Frontend Configuration
FRONTEND_URL=http://localhost:3000
EOF

print_success ".env file created"

# Setup based on choice
case $SETUP_TYPE in
    "docker"|"docker-demo")
        print_info "Setting up Docker environment..."
        
        # Create frontend package.json
        cat > frontend/package.json << 'EOF'
{
  "name": "media-dashboard-frontend",
  "version": "1.0.0",
  "private": true,
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-scripts": "5.0.1",
    "lucide-react": "^0.263.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build"
  },
  "eslintConfig": {
    "extends": ["react-app"]
  },
  "browserslist": {
    "production": [">0.2%", "not dead", "not op_mini all"],
    "development": ["last 1 chrome version"]
  }
}
EOF
        
        # Create frontend files
        cat > frontend/src/App.js << 'EOF'
import React from 'react';
import MediaServerDashboard from './MediaServerDashboard';

function App() {
  return <MediaServerDashboard />;
}

export default App;
EOF

        cat > frontend/src/index.js << 'EOF'
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
EOF

        cat > frontend/src/index.css << 'EOF'
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  -webkit-font-smoothing: antialiased;
}
EOF

        cat > frontend/public/index.html << 'EOF'
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Media Server Dashboard</title>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>
EOF

        # Copy MediaServerDashboard if it exists
        if [ -f "MediaServerDashboard.jsx" ]; then
            cp MediaServerDashboard.jsx frontend/src/
            print_success "Dashboard component copied"
        else
            print_warning "MediaServerDashboard.jsx not found - please copy it manually"
        fi
        
        print_success "Frontend structure created"
        
        if [ "$SETUP_TYPE" = "docker-demo" ]; then
            print_info "Building and starting services (including demo Jellyfin/Sonarr/Radarr)..."
            docker-compose -f docker-compose-complete.yml --profile demo up -d --build
        else
            print_info "Building and starting services..."
            docker-compose up -d --build
        fi
        
        echo ""
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        echo ""
        print_success "Setup complete!"
        echo ""
        print_info "Services starting up... This may take a minute."
        echo ""
        
        if [ "$SETUP_TYPE" = "docker-demo" ]; then
            echo "Demo Services:"
            echo "  • Dashboard:  http://localhost:3000"
            echo "  • Backend:    http://localhost:3001"
            echo "  • Jellyfin:   http://localhost:8096"
            echo "  • Sonarr:     http://localhost:8989"
            echo "  • Radarr:     http://localhost:7878"
            echo ""
            echo "Next steps:"
            echo "1. Set up Jellyfin at http://localhost:8096"
            echo "2. Create an admin user (remember credentials!)"
            echo "3. Set up Sonarr at http://localhost:8989"
            echo "4. Set up Radarr at http://localhost:7878"
            echo "5. Get API keys from Sonarr & Radarr (Settings → General)"
            echo "6. Login to dashboard at http://localhost:3000"
            echo "7. Configure services in Admin panel"
        else
            echo "Services:"
            echo "  • Dashboard:  http://localhost:3000"
            echo "  • Backend:    http://localhost:3001"
            echo ""
            echo "Next steps:"
            echo "1. Open http://localhost:3000"
            echo "2. Login with your Jellyfin credentials"
            echo "3. Configure services in Admin panel"
        fi
        
        echo ""
        echo "Useful commands:"
        echo "  • View logs:     docker-compose logs -f"
        echo "  • Stop:          docker-compose down"
        echo "  • Restart:       docker-compose restart"
        echo "  • Status:        docker-compose ps"
        ;;
        
    "manual")
        print_info "Setting up manual installation..."
        
        # Install backend dependencies
        print_info "Installing backend dependencies..."
        npm install
        print_success "Backend dependencies installed"
        
        # Setup frontend
        print_info "Setting up frontend..."
        
        if [ ! -d "frontend/node_modules" ]; then
            cd frontend
            
            # Create package.json if it doesn't exist
            if [ ! -f "package.json" ]; then
                npm init -y
                npm install react react-dom react-scripts lucide-react
            else
                npm install
            fi
            
            cd ..
        fi
        
        # Copy dashboard component
        if [ -f "MediaServerDashboard.jsx" ]; then
            cp MediaServerDashboard.jsx frontend/src/
            print_success "Dashboard component copied"
        fi
        
        # Create frontend files
        cat > frontend/src/App.js << 'EOF'
import React from 'react';
import MediaServerDashboard from './MediaServerDashboard';

function App() {
  return <MediaServerDashboard />;
}

export default App;
EOF

        cat > frontend/.env << 'EOF'
REACT_APP_API_URL=http://localhost:3001/api
EOF
        
        print_success "Frontend setup complete"
        
        echo ""
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        echo ""
        print_success "Setup complete!"
        echo ""
        echo "To start the application:"
        echo ""
        echo "Terminal 1 (Backend):"
        echo "  npm start"
        echo ""
        echo "Terminal 2 (Frontend):"
        echo "  cd frontend"
        echo "  npm start"
        echo ""
        echo "Then open http://localhost:3000"
        ;;
esac

echo ""
print_info "For detailed help, see SETUP-TESTING-GUIDE.md"
echo ""
