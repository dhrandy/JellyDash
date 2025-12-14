# Complete Setup & Testing Guide

This guide will walk you through setting up and testing the Media Server Dashboard from scratch.

## 📋 Table of Contents

1. [Quick Setup (5 minutes)](#quick-setup)
2. [Full Docker Setup with Demo Services](#full-docker-setup)
3. [Manual Setup (without Docker)](#manual-setup)
4. [Testing the Dashboard](#testing)
5. [Connecting Real Services](#connecting-real-services)
6. [Troubleshooting](#troubleshooting)

---

## Quick Setup (5 minutes)

### Prerequisites
- Docker and Docker Compose installed
- Jellyfin server already running (or use demo mode)

### Option 1: Use Existing Services

If you already have Jellyfin, Sonarr, and Radarr running:

```bash
# 1. Create project directory
mkdir media-dashboard && cd media-dashboard

# 2. Copy all files to this directory
# (MediaServerDashboard.jsx, backend-server.js, package.json, etc.)

# 3. Create the required directory structure
mkdir -p frontend/src frontend/public

# 4. Set up frontend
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
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  },
  "eslintConfig": {
    "extends": ["react-app"]
  },
  "browserslist": {
    "production": [">0.2%", "not dead", "not op_mini all"],
    "development": ["last 1 chrome version", "last 1 firefox version", "last 1 safari version"]
  }
}
EOF

# 5. Copy dashboard component
cp MediaServerDashboard.jsx frontend/src/

# 6. Create App.js
cat > frontend/src/App.js << 'EOF'
import React from 'react';
import MediaServerDashboard from './MediaServerDashboard';

function App() {
  return <MediaServerDashboard />;
}

export default App;
EOF

# 7. Create index.js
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

# 8. Create minimal index.css
cat > frontend/src/index.css << 'EOF'
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
EOF

# 9. Create public/index.html
mkdir -p frontend/public
cat > frontend/public/index.html << 'EOF'
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#000000" />
    <meta name="description" content="Media Server Dashboard" />
    <title>Media Server Dashboard</title>
  </head>
  <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <div id="root"></div>
  </body>
</html>
EOF

# 10. Create frontend .env
cat > frontend/.env << 'EOF'
REACT_APP_API_URL=http://localhost:3001/api
EOF

# 11. Start with Docker Compose
docker-compose up -d
```

Access the dashboard at: http://localhost:3000

---

## Full Docker Setup with Demo Services

Want to test everything including demo Jellyfin, Sonarr, and Radarr?

```bash
# Use the complete docker-compose file with demo services
docker-compose -f docker-compose-complete.yml --profile demo up -d
```

This starts:
- ✅ Backend API (port 3001)
- ✅ Frontend (port 3000)
- ✅ Demo Jellyfin (port 8096)
- ✅ Demo Sonarr (port 8989)
- ✅ Demo Radarr (port 7878)

### Configure Demo Services

**1. Set up Jellyfin (http://localhost:8096)**
- Open http://localhost:8096
- Follow initial setup wizard
- Create an admin user (remember these credentials!)
- Skip library setup for now (or add some media)

**2. Set up Sonarr (http://localhost:8989)**
- Open http://localhost:8989
- Complete initial setup
- Go to Settings → General → Security
- Copy the API Key

**3. Set up Radarr (http://localhost:7878)**
- Open http://localhost:7878
- Complete initial setup
- Go to Settings → General → Security
- Copy the API Key

**4. Configure Dashboard**
- Open http://localhost:3000
- Login with your Jellyfin credentials
- Click "Admin" button
- Enter service URLs:
  - Jellyfin: `http://jellyfin-demo:8096`
  - Sonarr: `http://sonarr-demo:8989`
  - Radarr: `http://radarr-demo:7878`
- Paste API keys
- Save

---

## Manual Setup (without Docker)

### Backend Setup

```bash
# 1. Install dependencies
npm install

# 2. Create .env file
cat > .env << 'EOF'
NODE_ENV=development
PORT=3001
JWT_SECRET=your-secret-key-change-this
SESSION_SECRET=your-session-secret-change-this
FRONTEND_URL=http://localhost:3000
EOF

# 3. Start backend
npm start
```

Backend will run on http://localhost:3001

### Frontend Setup

```bash
# 1. Create React app
npx create-react-app frontend
cd frontend

# 2. Install dependencies
npm install lucide-react

# 3. Copy dashboard component
cp ../MediaServerDashboard.jsx src/

# 4. Update App.js
cat > src/App.js << 'EOF'
import React from 'react';
import MediaServerDashboard from './MediaServerDashboard';

function App() {
  return <MediaServerDashboard />;
}

export default App;
EOF

# 5. Create .env
cat > .env << 'EOF'
REACT_APP_API_URL=http://localhost:3001/api
EOF

# 6. Start frontend
npm start
```

Frontend will run on http://localhost:3000

---

## Testing the Dashboard

### 1. Check Backend Health

```bash
curl http://localhost:3001/api/health
```

Expected response:
```json
{
  "status": "ok",
  "configured": {
    "jellyfin": false,
    "sonarr": false,
    "radarr": false
  }
}
```

### 2. Test Login

```bash
curl -X POST http://localhost:3001/api/auth/jellyfin/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "your-jellyfin-username",
    "password": "your-jellyfin-password"
  }'
```

Expected response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "username": "your-username",
    "isAdmin": true
  }
}
```

### 3. Test Configuration (Admin Only)

```bash
# Get token from login response
TOKEN="your-token-here"

curl -X POST http://localhost:3001/api/config \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "jellyfinUrl": "http://localhost:8096",
    "sonarrUrl": "http://localhost:8989",
    "sonarrApiKey": "your-sonarr-api-key",
    "radarrUrl": "http://localhost:7878",
    "radarrApiKey": "your-radarr-api-key"
  }'
```

### 4. Test Recent Media

```bash
curl http://localhost:3001/api/jellyfin/recent \
  -H "Authorization: Bearer $TOKEN"
```

### 5. Test Calendar

```bash
# Get combined calendar for current month
curl "http://localhost:3001/api/calendar/combined?start=2024-12-01&end=2024-12-31" \
  -H "Authorization: Bearer $TOKEN"
```

---

## Connecting Real Services

### Finding Your Service URLs

**Jellyfin:**
- Local: `http://localhost:8096`
- Network: `http://192.168.1.x:8096`
- Remote: `https://jellyfin.yourdomain.com`

**Sonarr:**
- Local: `http://localhost:8989`
- Network: `http://192.168.1.x:8989`
- Remote: `https://sonarr.yourdomain.com`

**Radarr:**
- Local: `http://localhost:7878`
- Network: `http://192.168.1.x:7878`
- Remote: `https://radarr.yourdomain.com`

### Getting API Keys

**Sonarr API Key:**
1. Open Sonarr web interface
2. Settings → General
3. Scroll to "Security" section
4. Copy the API Key

**Radarr API Key:**
1. Open Radarr web interface
2. Settings → General
3. Scroll to "Security" section
4. Copy the API Key

**Jellyfin API Key (Optional):**
1. Login as admin
2. Dashboard → API Keys
3. Click "+" to create new key
4. Give it a name (e.g., "Media Dashboard")
5. Copy the key

---

## Docker Commands Reference

```bash
# Start all services
docker-compose up -d

# Start with demo services
docker-compose -f docker-compose-complete.yml --profile demo up -d

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Stop all services
docker-compose down

# Stop and remove volumes (fresh start)
docker-compose down -v

# Rebuild containers
docker-compose up -d --build

# Check service status
docker-compose ps

# Access backend shell
docker-compose exec backend sh

# Access frontend shell
docker-compose exec frontend sh
```

---

## Troubleshooting

### Backend Won't Start

**Problem:** Backend fails to start

**Solutions:**
```bash
# Check logs
docker-compose logs backend

# Common issues:
# 1. Port 3001 already in use
lsof -i :3001  # Find what's using the port
# Kill the process or change PORT in docker-compose.yml

# 2. Missing environment variables
# Check .env file exists and has all required values

# 3. Dependencies not installed
docker-compose build --no-cache backend
```

### Frontend Won't Build

**Problem:** Frontend build fails

**Solutions:**
```bash
# Check logs
docker-compose logs frontend

# Common issues:
# 1. Missing MediaServerDashboard.jsx
ls -la frontend/src/MediaServerDashboard.jsx

# 2. Dependencies not installed
cd frontend && npm install

# 3. Rebuild
docker-compose build --no-cache frontend
```

### Can't Connect to Services

**Problem:** Dashboard can't connect to Jellyfin/Sonarr/Radarr

**Solutions:**

**If using Docker:**
- Use container names: `http://jellyfin-demo:8096`
- NOT `http://localhost:8096` (localhost in container ≠ host)

**If not using Docker:**
- Use localhost or IP: `http://localhost:8096`
- Check services are actually running
- Verify firewall isn't blocking connections

### Login Fails

**Problem:** Can't login with Jellyfin credentials

**Solutions:**
```bash
# 1. Verify Jellyfin is accessible
curl http://localhost:8096/System/Info/Public

# 2. Test authentication manually
curl -X POST http://localhost:8096/Users/AuthenticateByName \
  -H 'Content-Type: application/json' \
  -H 'X-Emby-Authorization: MediaBrowser Client="Test", Device="Test", DeviceId="test", Version="1.0.0"' \
  -d '{"Username":"admin","Pw":"yourpassword"}'

# 3. Check backend logs
docker-compose logs -f backend

# 4. Verify backend can reach Jellyfin
docker-compose exec backend wget -O- http://jellyfin-demo:8096/System/Info/Public
```

### CORS Errors

**Problem:** CORS errors in browser console

**Solutions:**
```bash
# 1. Check FRONTEND_URL in .env matches where you're accessing the site
# If accessing from http://192.168.1.100:3000, set:
FRONTEND_URL=http://192.168.1.100:3000

# 2. Restart backend after changing .env
docker-compose restart backend

# 3. For development, you can disable CORS in backend-server.js temporarily
```

### No Calendar Data

**Problem:** Calendar shows no upcoming media

**Solutions:**
- Verify Sonarr/Radarr are configured
- Check you have upcoming episodes/movies scheduled
- Verify API keys are correct
- Check date range (calendar shows current month by default)
- Look at browser console for API errors

### Ports Already in Use

**Problem:** Port conflicts

**Solutions:**
```bash
# Check what's using the ports
lsof -i :3000  # Frontend
lsof -i :3001  # Backend
lsof -i :8096  # Jellyfin
lsof -i :8989  # Sonarr
lsof -i :7878  # Radarr

# Change ports in docker-compose.yml:
ports:
  - "3002:3000"  # Use 3002 instead of 3000

# Or stop the conflicting service
```

---

## Verification Checklist

After setup, verify:

- [ ] Backend health check returns `{"status":"ok"}`
- [ ] Frontend loads without errors
- [ ] Can login with Jellyfin credentials
- [ ] Admin panel accessible (if admin user)
- [ ] Can save configuration
- [ ] Recently added section shows media
- [ ] Calendar loads and shows upcoming items
- [ ] Status colors are correct (green/yellow/red)
- [ ] Refresh button updates data
- [ ] Month navigation works

---

## Next Steps

Once everything is working:

1. **Customize the theme** - Edit colors in MediaServerDashboard.jsx
2. **Set up HTTPS** - Use nginx reverse proxy with SSL
3. **Enable remote access** - Configure your router/firewall
4. **Add more features** - Extend the API and UI
5. **Monitor logs** - Set up log aggregation
6. **Backup configuration** - Save your .env and config files

---

## Getting Help

If you're still stuck:

1. Check the [README.md](README.md) for detailed documentation
2. Review backend logs: `docker-compose logs backend`
3. Review frontend logs: `docker-compose logs frontend`
4. Check browser console (F12) for frontend errors
5. Verify all services are running: `docker-compose ps`
6. Test API endpoints manually with curl

**Common working configurations:**

```bash
# Configuration for services on same host
Jellyfin: http://localhost:8096
Sonarr: http://localhost:8989
Radarr: http://localhost:7878

# Configuration for Docker Compose setup
Jellyfin: http://jellyfin-demo:8096
Sonarr: http://sonarr-demo:8989
Radarr: http://radarr-demo:7878

# Configuration for remote services
Jellyfin: https://jellyfin.example.com
Sonarr: https://sonarr.example.com
Radarr: https://radarr.example.com
```

Happy streaming! 🎬
