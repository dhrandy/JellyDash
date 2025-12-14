# Media Server Dashboard

A beautiful, cinematic dashboard for managing and monitoring your media server with integrations for Jellyfin, Sonarr, and Radarr.

![Media Server Dashboard](https://img.shields.io/badge/React-18+-blue) ![Node.js](https://img.shields.io/badge/Node.js-16+-green) ![Docker](https://img.shields.io/badge/Docker-Available-blue) ![License](https://img.shields.io/badge/license-MIT-orange)

## 🚀 Quick Start with Docker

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

Open http://localhost:3000 and login with your Jellyfin credentials!

### Or with Docker Compose

```bash
# Create docker-compose.yml
curl -O https://raw.githubusercontent.com/yourrepo/docker-compose.yml

# Start
docker-compose up -d
```

See [DOCKER-SETUP.md](DOCKER-SETUP.md) for more options.

## Features

### 🎬 Recently Added Media
- Display recently added movies and TV shows from Jellyfin
- Poster images and metadata
- Visual indicators for media type (movie/TV)
- Smooth animations and hover effects

### 📅 Smart Calendar
- Combined view of upcoming episodes (Sonarr) and movies (Radarr)
- Color-coded status indicators:
  - 🟢 **Green**: Downloaded
  - 🟡 **Yellow**: Upcoming/Premiere
  - 🔴 **Red**: Failed to download
  - 🔵 **Blue**: Currently downloading
- Month navigation
- Detailed episode and movie information

### 🔐 Authentication
- Jellyfin account integration
- JWT-based authentication
- Admin and user roles
- Secure API key storage

### ⚙️ Admin Panel
- Easy configuration interface
- Manage Jellyfin, Sonarr, and Radarr connections
- API key management
- Test connections

### 🎨 Beautiful Design
- Cinematic dark theme inspired by movie theaters
- Sophisticated typography (Cinzel + Inter)
- Golden accent colors
- Smooth animations and transitions
- Responsive layout
- Glass-morphism effects

## Tech Stack

### Frontend
- **React 18+** - UI framework
- **Lucide React** - Icon library
- **Custom CSS** - Styling with animations

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **JWT** - Authentication
- **Axios** - HTTP client
- **bcryptjs** - Password hashing

### Integrations
- **Jellyfin API** - Media server and authentication
- **Sonarr API v3** - TV show management
- **Radarr API v3** - Movie management

## Prerequisites

- Node.js 16+ and npm
- Jellyfin server (for media and authentication)
- Sonarr (optional, for TV show calendar)
- Radarr (optional, for movie calendar)

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/media-server-dashboard.git
cd media-server-dashboard
```

### 2. Backend Setup

```bash
# Navigate to backend directory (or root if backend files are there)
npm install

# Create .env file
cp .env.example .env
```

Edit `.env`:

```env
PORT=3001
JWT_SECRET=your-super-secret-jwt-key-change-this
SESSION_SECRET=your-session-secret-change-this
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend
npm install

# Create .env file
cp .env.example .env
```

Edit frontend `.env`:

```env
REACT_APP_API_URL=http://localhost:3001/api
```

### 4. Start the Application

**Backend:**
```bash
# In backend directory
npm run dev
# or
npm start
```

**Frontend:**
```bash
# In frontend directory
npm start
```

The dashboard will be available at `http://localhost:3000`

## Configuration

### First Time Setup

1. **Start the application** - Navigate to `http://localhost:3000`

2. **Login with Jellyfin** - Use your Jellyfin credentials
   - The dashboard authenticates against your Jellyfin server
   - Admin users in Jellyfin will have admin access in the dashboard

3. **Configure Services** (Admin only)
   - Click the "Admin" button in the header
   - Enter your service URLs and API keys:

#### Jellyfin Configuration
- **Server URL**: Your Jellyfin server URL (e.g., `https://jellyfin.example.com`)
- **API Key**: (Optional) For enhanced features

#### Sonarr Configuration
- **Server URL**: Your Sonarr instance URL (e.g., `https://sonarr.example.com`)
- **API Key**: Found in Sonarr → Settings → General → Security → API Key

#### Radarr Configuration
- **Server URL**: Your Radarr instance URL (e.g., `https://radarr.example.com`)
- **API Key**: Found in Radarr → Settings → General → Security → API Key

### Getting API Keys

#### Jellyfin API Key
1. Log into Jellyfin as an administrator
2. Navigate to Dashboard → API Keys
3. Create a new API key for the dashboard

#### Sonarr API Key
1. Open Sonarr web interface
2. Go to Settings → General
3. Scroll to Security section
4. Copy the API Key

#### Radarr API Key
1. Open Radarr web interface
2. Go to Settings → General
3. Scroll to Security section
4. Copy the API Key

## API Endpoints

### Authentication
- `POST /api/auth/jellyfin/login` - Login with Jellyfin credentials
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user info

### Configuration (Admin Only)
- `GET /api/config` - Get server configuration
- `POST /api/config` - Update configuration

### Jellyfin
- `GET /api/jellyfin/recent` - Get recently added media

### Sonarr
- `GET /api/sonarr/calendar` - Get TV show calendar
- `GET /api/sonarr/queue` - Get download queue

### Radarr
- `GET /api/radarr/calendar` - Get movie calendar
- `GET /api/radarr/queue` - Get download queue

### Combined
- `GET /api/calendar/combined` - Get combined Sonarr + Radarr calendar

## Features in Detail

### Status Indicators

The calendar uses color-coded indicators to show media status:

- **Downloaded (Green)**: Media has been successfully downloaded and is available
- **Upcoming (Yellow)**: Scheduled to air/release but not yet available
- **Failed (Red)**: Download failed or media not found
- **Downloading (Blue)**: Currently being downloaded

### Calendar View

- Navigate between months using arrow buttons
- Each day shows all scheduled media
- Hover over items to see full titles
- Click refresh to update data
- Automatically loads current month on login

### Recently Added

- Shows the latest 20 items added to Jellyfin
- Displays poster images when available
- Sorted by date added (newest first)
- Separate indicators for movies and TV shows

## Production Deployment

### Environment Variables

Create production `.env` files:

**Backend `.env`:**
```env
NODE_ENV=production
PORT=3001
JWT_SECRET=generate-a-strong-random-secret
SESSION_SECRET=generate-another-strong-secret
FRONTEND_URL=https://yourdomain.com
```

**Frontend `.env`:**
```env
REACT_APP_API_URL=https://api.yourdomain.com/api
```

### Build Frontend

```bash
cd frontend
npm run build
```

### Deployment Options

#### Option 1: Docker

Create a `Dockerfile`:

```dockerfile
# Backend
FROM node:18-alpine AS backend
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm ci --production
COPY backend/ ./

# Frontend
FROM node:18-alpine AS frontend
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Production
FROM node:18-alpine
WORKDIR /app
COPY --from=backend /app/backend ./backend
COPY --from=frontend /app/frontend/build ./frontend/build
WORKDIR /app/backend
CMD ["node", "backend-server.js"]
```

#### Option 2: PM2

```bash
npm install -g pm2

# Start backend
cd backend
pm2 start backend-server.js --name media-dashboard-api

# Serve frontend build
pm2 serve frontend/build 3000 --name media-dashboard-frontend
```

#### Option 3: Nginx Reverse Proxy

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Frontend
    location / {
        root /var/www/media-dashboard/build;
        try_files $uri /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Security Considerations

1. **Change Default Secrets**: Always use strong, random secrets for JWT_SECRET and SESSION_SECRET
2. **HTTPS**: Use HTTPS in production
3. **CORS**: Configure CORS properly for your domain
4. **API Keys**: Store API keys securely, never commit to git
5. **Rate Limiting**: Consider adding rate limiting to API endpoints
6. **Input Validation**: Validate all user inputs
7. **Updates**: Keep dependencies updated

## Troubleshooting

### Connection Issues

**Problem**: Can't connect to Jellyfin/Sonarr/Radarr

**Solutions**:
- Verify URLs are correct and accessible
- Check API keys are valid
- Ensure services are running
- Check firewall rules
- Verify CORS settings if services are on different domains

### Authentication Fails

**Problem**: Login doesn't work

**Solutions**:
- Verify Jellyfin credentials are correct
- Check Jellyfin server URL is accessible
- Ensure Jellyfin API is enabled
- Check backend logs for errors

### Calendar Not Loading

**Problem**: Calendar shows no data

**Solutions**:
- Verify Sonarr/Radarr are configured correctly
- Check API keys are valid
- Ensure calendar has upcoming media
- Check date range is correct
- Review browser console for errors

### CORS Errors

**Problem**: Cross-origin request blocked

**Solutions**:
- Update FRONTEND_URL in backend .env
- Configure CORS in backend-server.js
- Use same domain for frontend and backend
- Set up reverse proxy

## Development

### Running Tests

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

### Code Style

```bash
# Install ESLint
npm install -g eslint

# Run linter
eslint .
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Jellyfin team for the excellent media server
- Sonarr and Radarr teams for their APIs
- Lucide for beautiful icons
- React community

## Support

For issues, questions, or contributions:
- Open an issue on GitHub
- Check existing issues for solutions
- Review documentation

## Roadmap

- [ ] Dark/Light theme toggle
- [ ] Mobile app version
- [ ] Push notifications for new downloads
- [ ] Statistics dashboard
- [ ] Jellyseerr integration
- [ ] Multi-user watchlists
- [ ] Advanced filtering and search
- [ ] Plex integration option
- [ ] Emby integration option
- [ ] Docker Compose setup
- [ ] Automated backups

---

Made with ❤️ for media enthusiasts
