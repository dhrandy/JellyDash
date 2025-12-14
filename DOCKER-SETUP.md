# JellyFlip - Ultra Simple Setup

## 🚀 Fastest Setup Ever (1 Command!)

```bash
docker run -d \
  --name jellyflip \
  -p 3000:3000 \
  -p 3001:3001 \
  -e JWT_SECRET=$(openssl rand -hex 32) \
  -e SESSION_SECRET=$(openssl rand -hex 32) \
  -v $(pwd)/data:/app/data \
  --restart unless-stopped \
  dhrandy/jellyflip:latest
```

**That's it!** Open http://localhost:3000

---

## 🐳 Using Docker Compose (Recommended)

### 1. Create docker-compose.yml

```yaml
version: '3.8'

services:
  dashboard:
    image: dhrandy/jellyflip:latest
    container_name: jellyflip-dashboard
    ports:
      - "3000:3000"
      - "3001:3001"
    environment:
      - JWT_SECRET=change-this-secret
      - SESSION_SECRET=change-this-session-secret
    volumes:
      - ./data:/app/data
    restart: unless-stopped
```

### 2. Start It

```bash
docker-compose up -d
```

### 3. Access

- Dashboard: http://localhost:3000
- API: http://localhost:3001

---

## 🎬 With Demo Services

Want to test with Jellyfin, Sonarr, and Radarr included?

Use **docker-compose-complete.yml**:

```bash
docker-compose -f docker-compose-complete.yml --profile demo up -d
```

This starts:
- JellyFlip Dashboard (http://localhost:3000)
- Jellyfin (http://localhost:8096)
- Sonarr (http://localhost:8989)
- Radarr (http://localhost:7878)

---

## ⚙️ Configuration

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `JWT_SECRET` | Yes | - | Secret for JWT tokens |
| `SESSION_SECRET` | Yes | - | Secret for sessions |
| `PORT` | No | 3001 | Backend API port |
| `NODE_ENV` | No | production | Environment mode |
| `FRONTEND_URL` | No | http://localhost:3000 | Frontend URL for CORS |

### Generate Secrets

```bash
# Generate random secrets
export JWT_SECRET=$(openssl rand -hex 32)
export SESSION_SECRET=$(openssl rand -hex 32)

# Or on systems without openssl
export JWT_SECRET=$(head -c 32 /dev/urandom | base64)
export SESSION_SECRET=$(head -c 32 /dev/urandom | base64)
```

---

## 📝 First Time Setup

1. **Start the container**
   ```bash
   docker-compose up -d
   ```

2. **Open the dashboard**
   - Navigate to http://localhost:3000

3. **Login with Jellyfin**
   - Use your existing Jellyfin server credentials
   - Must have Jellyfin running somewhere

4. **Configure Services** (Admin only)
   - Click "Admin" button
   - Enter your service URLs:
     - Jellyfin: `http://your-jellyfin:8096`
     - Sonarr: `http://your-sonarr:8989`
     - Radarr: `http://your-radarr:7878`
   - Enter API keys
   - Save

---

## 🔧 Using with Existing Services

### On Same Host

If Jellyfin/Sonarr/Radarr are on the same machine:

```yaml
services:
  dashboard:
    image: dhrandy/jellyflip:latest
    network_mode: host  # Use host network
    environment:
      - JWT_SECRET=your-secret
      - SESSION_SECRET=your-session-secret
```

Configure with:
- Jellyfin: `http://localhost:8096`
- Sonarr: `http://localhost:8989`
- Radarr: `http://localhost:7878`

### On Docker Network

If your services are in Docker:

```yaml
services:
  dashboard:
    image: dhrandy/jellyflip:latest
    networks:
      - media-network
    # ... other config

networks:
  media-network:
    external: true  # Use existing network
```

Configure with container names:
- Jellyfin: `http://jellyfin:8096`
- Sonarr: `http://sonarr:8989`
- Radarr: `http://radarr:7878`

---

## 🔍 Useful Commands

```bash
# View logs
docker logs -f jellyflip-dashboard

# Or with docker-compose
docker-compose logs -f

# Restart
docker restart jellyflip-dashboard
docker-compose restart

# Stop
docker stop jellyflip-dashboard
docker-compose down

# Update to latest version
docker pull dhrandy/jellyflip:latest
docker-compose up -d

# View container status
docker ps

# Access container shell
docker exec -it jellyflip-dashboard sh
```

---

## 🆘 Troubleshooting

### Can't Connect to Services

**Problem:** Dashboard can't reach Jellyfin/Sonarr/Radarr

**Solution:**
- If services are on host: Use `host.docker.internal` (Mac/Windows) or `172.17.0.1` (Linux)
- If services are in Docker: Use container names or put everything on same network
- Check firewall rules

Example for services on host (Mac/Windows):
```
Jellyfin: http://host.docker.internal:8096
Sonarr: http://host.docker.internal:8989
Radarr: http://host.docker.internal:7878
```

Example for services on host (Linux):
```
Jellyfin: http://172.17.0.1:8096
Sonarr: http://172.17.0.1:8989
Radarr: http://172.17.0.1:7878
```

### Port Already in Use

```bash
# Check what's using the port
lsof -i :3000

# Change port in docker-compose.yml
ports:
  - "3002:3000"  # Use 3002 instead
```

### Container Won't Start

```bash
# Check logs
docker logs jellyflip-dashboard

# Remove and recreate
docker rm jellyflip-dashboard
docker-compose up -d
```

---

## 📊 Health Check

Test if the dashboard is running:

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

---

## 🔐 Security Notes

1. **Change the default secrets!**
   ```bash
   JWT_SECRET=$(openssl rand -hex 32)
   SESSION_SECRET=$(openssl rand -hex 32)
   ```

2. **Use HTTPS in production**
   - Put nginx reverse proxy in front
   - Get SSL certificate with Let's Encrypt

3. **Don't expose ports publicly**
   - Use VPN or reverse proxy with authentication
   - Consider putting behind Authelia or similar

---

## 🎯 Quick Reference

**Ports:**
- 3000: Frontend (Dashboard UI)
- 3001: Backend (API)

**Volumes:**
- `./data`: Configuration and persistent data

**Image:**
- `dhrandy/jellyflip:latest` - Latest version
- `dhrandy/jellyflip:v1.0.0` - Specific version

**Networks:**
- Creates default bridge network
- Or specify `network_mode: host`
- Or join existing network

---

## 🚀 Next Steps

1. Add SSL/HTTPS
2. Set up remote access
3. Customize the theme
4. Add more users in Jellyfin
5. Set up automated updates with Watchtower

---

## 📚 More Help

- Full docs: See README.md
- Detailed setup: See SETUP-TESTING-GUIDE.md
- GitHub: [your-repo-url]

---

**Enjoy your media dashboard!** 🎬🍿
