# JellyFlip - All Setup Methods

Choose the method that works best for you!

---

## 🏆 Method 1: Docker Image (Easiest!)

### One Command - Everything Included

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

✅ **Done!** Access at http://localhost:3000

---

## 🐳 Method 2: Docker Compose (Recommended)

### Basic Setup

**docker-compose.yml:**
```yaml
version: '3.8'

services:
  dashboard:
    image: dhrandy/jellyflip:latest
    container_name: jellyflip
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

**Start:**
```bash
docker-compose up -d
```

### With Demo Services (Testing)

```bash
# Use the complete setup with Jellyfin, Sonarr, Radarr
docker-compose -f docker-compose-complete.yml --profile demo up -d
```

**Includes:**
- JellyFlip Dashboard (http://localhost:3000)
- Jellyfin (http://localhost:8096) 
- Sonarr (http://localhost:8989)
- Radarr (http://localhost:7878)

---

## 🎯 Method 3: Using Make Commands

If you have the full repo:

```bash
# Complete automated setup
make setup && make start

# Or start with demo services
make demo

# View all commands
make help
```

---

## 🛠️ Method 4: Manual Build (Developers)

### Backend
```bash
npm install
npm start
```

### Frontend
```bash
cd frontend
npm install
npm start
```

Access at http://localhost:3000

---

## 📋 Comparison Table

| Method | Difficulty | Time | Best For |
|--------|-----------|------|----------|
| Docker Image | ⭐ Easiest | 30 sec | Quick testing |
| Docker Compose | ⭐⭐ Easy | 1 min | Production use |
| Make Commands | ⭐⭐ Easy | 2 min | Full setup with demos |
| Manual Build | ⭐⭐⭐⭐ Advanced | 5 min | Development |

---

## 🔧 Configuration

### Using Docker Image with Existing Services

If you have Jellyfin, Sonarr, Radarr already running:

**On same host:**
```bash
docker run -d \
  --name jellyflip \
  --network host \
  -e JWT_SECRET=$(openssl rand -hex 32) \
  -e SESSION_SECRET=$(openssl rand -hex 32) \
  -v $(pwd)/data:/app/data \
  dhrandy/jellyflip:latest
```

Then configure in Admin panel:
- Jellyfin: `http://localhost:8096`
- Sonarr: `http://localhost:8989`
- Radarr: `http://localhost:7878`

**On same Docker network:**
```bash
docker network create media

docker run -d \
  --name jellyflip \
  --network media \
  -p 3000:3000 \
  -p 3001:3001 \
  -e JWT_SECRET=$(openssl rand -hex 32) \
  -e SESSION_SECRET=$(openssl rand -hex 32) \
  -v $(pwd)/data:/app/data \
  dhrandy/jellyflip:latest
```

Then configure in Admin panel:
- Jellyfin: `http://jellyfin:8096`
- Sonarr: `http://sonarr:8989`
- Radarr: `http://radarr:7878`

---

## 🎬 First Time Usage

1. **Access the dashboard**
   - Navigate to http://localhost:3000

2. **Login**
   - Use your Jellyfin username and password
   - Must have Jellyfin server running

3. **Configure (Admin only)**
   - Click "Admin" button
   - Enter service URLs and API keys
   - Save configuration

4. **Enjoy!**
   - View recently added media
   - Check calendar for upcoming shows/movies
   - Monitor download status

---

## 🔍 Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `JWT_SECRET` | ✅ Yes | - | JWT token secret |
| `SESSION_SECRET` | ✅ Yes | - | Session secret |
| `PORT` | No | 3001 | Backend port |
| `FRONTEND_URL` | No | http://localhost:3000 | Frontend URL |
| `NODE_ENV` | No | production | Environment |

---

## 📦 Available Images

**Docker Hub:** `dhrandy/jellyflip`

**Tags:**
- `latest` - Most recent stable version
- `v1.0.0` - Specific version
- `develop` - Development branch (unstable)

**Pull:**
```bash
docker pull dhrandy/jellyflip:latest
```

**Update:**
```bash
docker pull dhrandy/jellyflip:latest
docker-compose down
docker-compose up -d
```

---

## 🆘 Quick Troubleshooting

### Can't access localhost:3000
```bash
# Check if container is running
docker ps

# View logs
docker logs jellyflip

# Restart
docker restart jellyflip
```

### Connection to Jellyfin fails
- **If Jellyfin on host machine:**
  - Mac/Windows: Use `http://host.docker.internal:8096`
  - Linux: Use `http://172.17.0.1:8096`
  
- **If Jellyfin in Docker:**
  - Use container name: `http://jellyfin:8096`
  - Ensure on same network

### Port already in use
```bash
# Use different ports
docker run -p 3002:3000 -p 3003:3001 ... dhrandy/jellyflip:latest
```

---

## 🔒 Security Best Practices

1. **Generate strong secrets:**
   ```bash
   openssl rand -hex 32
   ```

2. **Don't use default secrets in production**

3. **Use HTTPS with reverse proxy:**
   ```nginx
   server {
       listen 443 ssl;
       server_name jellyflip.yourdomain.com;
       
       location / {
           proxy_pass http://localhost:3000;
       }
   }
   ```

4. **Limit access:**
   - Use VPN
   - Add authentication layer (Authelia, etc.)
   - Don't expose to internet without protection

---

## 📊 Health & Monitoring

**Check health:**
```bash
curl http://localhost:3001/api/health
```

**Monitor logs:**
```bash
# Docker
docker logs -f jellyflip

# Docker Compose
docker-compose logs -f
```

**Container stats:**
```bash
docker stats jellyflip
```

---

## 🔄 Updates

### With Docker
```bash
docker pull dhrandy/jellyflip:latest
docker stop jellyflip
docker rm jellyflip
# Run again with same command
```

### With Docker Compose
```bash
docker-compose pull
docker-compose up -d
```

### Auto-update with Watchtower
```bash
docker run -d \
  --name watchtower \
  -v /var/run/docker.sock:/var/run/docker.sock \
  containrrr/watchtower \
  jellyflip
```

---

## 🎓 Advanced Usage

### Custom Network
```yaml
services:
  dashboard:
    image: dhrandy/jellyflip:latest
    networks:
      - custom-network
    
networks:
  custom-network:
    driver: bridge
    ipam:
      config:
        - subnet: 172.25.0.0/16
```

### Resource Limits
```yaml
services:
  dashboard:
    image: dhrandy/jellyflip:latest
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
```

### Behind Traefik
```yaml
services:
  dashboard:
    image: dhrandy/jellyflip:latest
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.jellyflip.rule=Host(`jellyflip.yourdomain.com`)"
      - "traefik.http.routers.jellyflip.entrypoints=websecure"
      - "traefik.http.routers.jellyflip.tls.certresolver=myresolver"
```

---

## 📚 More Resources

- **Full Documentation:** README.md
- **Setup Guide:** SETUP-TESTING-GUIDE.md
- **Getting Started:** GETTING-STARTED.md
- **Docker Guide:** DOCKER-SETUP.md

---

## 💡 Tips

1. **Use Docker Compose for production** - easier to manage
2. **Set up HTTPS** - security first
3. **Regular backups** - backup the `./data` directory
4. **Monitor resources** - check `docker stats`
5. **Update regularly** - pull latest images monthly

---

## ✅ Verification Checklist

After setup:
- [ ] Can access http://localhost:3000
- [ ] Login works with Jellyfin credentials
- [ ] Admin panel accessible (if admin user)
- [ ] Services configured successfully
- [ ] Recently added section shows media
- [ ] Calendar displays upcoming items
- [ ] No errors in logs

---

**Choose your method and get started!** 🚀

Most users should use **Method 1** (Docker Image) or **Method 2** (Docker Compose).
