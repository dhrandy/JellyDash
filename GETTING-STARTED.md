# Getting Started - Simplest Path

## 🚀 One-Command Setup (Recommended)

### Step 1: Run Setup Script
```bash
chmod +x setup.sh
./setup.sh
```

**Choose option 2** for a complete demo environment with Jellyfin, Sonarr, and Radarr!

That's it! The script does everything for you.

---

## 📦 Using Docker Compose (Manual)

### Quick Start
```bash
# 1. Copy all files to a directory
mkdir media-dashboard && cd media-dashboard

# 2. Start everything
docker-compose -f docker-compose-complete.yml --profile demo up -d

# 3. Wait 2-3 minutes for services to start

# 4. Access the dashboard
open http://localhost:3000
```

### Available Services
- **Dashboard**: http://localhost:3000
- **Jellyfin**: http://localhost:8096
- **Sonarr**: http://localhost:8989
- **Radarr**: http://localhost:7878

---

## 🎯 Using Make Commands

If you have `make` installed:

```bash
# Complete setup and start
make setup && make start

# Or start with demo services
make demo

# View logs
make logs

# Stop services
make stop

# See all commands
make help
```

---

## 📝 First Time Configuration

### 1. Set up Jellyfin (if using demo)
1. Open http://localhost:8096
2. Follow setup wizard
3. Create admin user: **admin / password123** (example)
4. Skip media library setup (or add some)

### 2. Set up Sonarr (if using demo)
1. Open http://localhost:8989
2. Complete setup wizard
3. Go to Settings → General → Security
4. Copy API Key

### 3. Set up Radarr (if using demo)
1. Open http://localhost:7878
2. Complete setup wizard
3. Go to Settings → General → Security
4. Copy API Key

### 4. Configure Dashboard
1. Open http://localhost:3000
2. Login with Jellyfin credentials (admin / password123)
3. Click **Admin** button
4. Enter URLs (use container names for Docker):
   - Jellyfin: `http://jellyfin-demo:8096`
   - Sonarr: `http://sonarr-demo:8989`
   - Radarr: `http://radarr-demo:7878`
5. Paste API keys from steps 2 & 3
6. Click **Save**

---

## 🔧 With Existing Jellyfin/Sonarr/Radarr

If you already have these running:

```bash
# Start only the dashboard services
docker-compose up -d

# Configure with your existing URLs:
# - Jellyfin: http://your-jellyfin-url:8096
# - Sonarr: http://your-sonarr-url:8989
# - Radarr: http://your-radarr-url:7878
```

---

## 🧪 Testing Without Docker

```bash
# Terminal 1 - Backend
npm install
npm start

# Terminal 2 - Frontend
cd frontend
npm install
npm start

# Browser
open http://localhost:3000
```

---

## 🆘 Quick Troubleshooting

### Services won't start
```bash
# Check logs
docker-compose logs -f

# Restart
docker-compose restart
```

### Port conflicts
```bash
# Find what's using the port
lsof -i :3000

# Change ports in docker-compose.yml
ports:
  - "3002:3000"  # Use 3002 instead
```

### Can't login
- Verify Jellyfin is running: http://localhost:8096
- Check credentials are correct
- Look at backend logs: `docker-compose logs backend`

### No calendar data
- Verify Sonarr/Radarr are configured in Admin panel
- Check API keys are correct
- Ensure you have upcoming media scheduled

---

## 📚 More Help

- **Detailed Guide**: See SETUP-TESTING-GUIDE.md
- **Full Documentation**: See README.md
- **View Logs**: `docker-compose logs -f`
- **Container Status**: `docker-compose ps`

---

## 🎬 That's It!

You should now see:
- ✅ Recently added media from Jellyfin
- ✅ Calendar with upcoming shows/movies
- ✅ Color-coded download status
- ✅ Beautiful cinematic interface

Enjoy your media dashboard! 🍿
