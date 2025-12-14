// backend-server.js
// Node.js/Express backend for Media Server Dashboard
// Handles authentication, API proxying, and data aggregation

const express = require('express');
const cors = require('cors');
const axios = require('axios');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const session = require('express-session');

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'session-secret-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: process.env.NODE_ENV === 'production' }
}));

// In-memory storage (replace with database in production)
let serverConfig = {};
let users = [];

// Middleware to verify JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Middleware to check admin privileges
const requireAdmin = (req, res, next) => {
  if (!req.user.isAdmin) {
    return res.status(403).json({ error: 'Admin privileges required' });
  }
  next();
};

// ===== AUTHENTICATION ROUTES =====

// Jellyfin authentication
app.post('/api/auth/jellyfin/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const { jellyfinUrl, jellyfinApiKey } = serverConfig;

    if (!jellyfinUrl) {
      return res.status(400).json({ error: 'Jellyfin not configured' });
    }

    // Authenticate with Jellyfin
    const authResponse = await axios.post(
      `${jellyfinUrl}/Users/AuthenticateByName`,
      {
        Username: username,
        Pw: password
      },
      {
        headers: {
          'X-Emby-Authorization': `MediaBrowser Client="Media Dashboard", Device="Web", DeviceId="dashboard-001", Version="1.0.0"`,
          'Content-Type': 'application/json'
        }
      }
    );

    const jellyfinUser = authResponse.data.User;
    const jellyfinToken = authResponse.data.AccessToken;

    // Create JWT for our app
    const token = jwt.sign(
      {
        id: jellyfinUser.Id,
        username: jellyfinUser.Name,
        isAdmin: jellyfinUser.Policy.IsAdministrator,
        jellyfinToken
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: jellyfinUser.Id,
        username: jellyfinUser.Name,
        isAdmin: jellyfinUser.Policy.IsAdministrator
      }
    });
  } catch (error) {
    console.error('Jellyfin authentication error:', error.response?.data || error.message);
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// Logout
app.post('/api/auth/logout', authenticateToken, (req, res) => {
  res.json({ message: 'Logged out successfully' });
});

// Get current user
app.get('/api/auth/me', authenticateToken, (req, res) => {
  res.json({ user: req.user });
});

// ===== CONFIGURATION ROUTES =====

// Get server configuration (admin only)
app.get('/api/config', authenticateToken, requireAdmin, (req, res) => {
  res.json(serverConfig);
});

// Update server configuration (admin only)
app.post('/api/config', authenticateToken, requireAdmin, (req, res) => {
  serverConfig = {
    jellyfinUrl: req.body.jellyfinUrl,
    jellyfinApiKey: req.body.jellyfinApiKey,
    sonarrUrl: req.body.sonarrUrl,
    sonarrApiKey: req.body.sonarrApiKey,
    radarrUrl: req.body.radarrUrl,
    radarrApiKey: req.body.radarrApiKey
  };
  res.json({ message: 'Configuration updated', config: serverConfig });
});

// ===== JELLYFIN ROUTES =====

// Get recently added items from Jellyfin
app.get('/api/jellyfin/recent', authenticateToken, async (req, res) => {
  try {
    const { jellyfinUrl } = serverConfig;
    const { jellyfinToken } = req.user;

    if (!jellyfinUrl) {
      return res.status(400).json({ error: 'Jellyfin not configured' });
    }

    const response = await axios.get(
      `${jellyfinUrl}/Items/Latest`,
      {
        headers: {
          'X-Emby-Token': jellyfinToken
        },
        params: {
          Limit: 20,
          Fields: 'PrimaryImageAspectRatio,Path',
          ImageTypeLimit: 1,
          EnableImageTypes: 'Primary,Backdrop,Thumb'
        }
      }
    );

    const items = response.data.map(item => ({
      id: item.Id,
      title: item.Name,
      type: item.Type === 'Movie' ? 'movie' : 'tv',
      year: item.ProductionYear,
      posterUrl: item.ImageTags?.Primary 
        ? `${jellyfinUrl}/Items/${item.Id}/Images/Primary?tag=${item.ImageTags.Primary}`
        : null,
      overview: item.Overview
    }));

    res.json(items);
  } catch (error) {
    console.error('Jellyfin API error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to fetch recent items' });
  }
});

// ===== SONARR ROUTES =====

// Get Sonarr calendar
app.get('/api/sonarr/calendar', authenticateToken, async (req, res) => {
  try {
    const { sonarrUrl, sonarrApiKey } = serverConfig;
    const { start, end } = req.query;

    if (!sonarrUrl || !sonarrApiKey) {
      return res.status(400).json({ error: 'Sonarr not configured' });
    }

    const response = await axios.get(
      `${sonarrUrl}/api/v3/calendar`,
      {
        headers: {
          'X-Api-Key': sonarrApiKey
        },
        params: {
          start,
          end,
          includeSeries: true,
          includeEpisodeFile: true
        }
      }
    );

    const episodes = response.data.map(episode => ({
      id: episode.id,
      title: episode.series?.title || 'Unknown Series',
      episodeTitle: episode.title,
      season: episode.seasonNumber,
      episode: episode.episodeNumber,
      airDate: episode.airDateUtc,
      status: episode.hasFile ? 'downloaded' : 
              new Date(episode.airDateUtc) > new Date() ? 'upcoming' : 'failed',
      seriesId: episode.seriesId,
      type: 'tv'
    }));

    res.json(episodes);
  } catch (error) {
    console.error('Sonarr API error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to fetch Sonarr calendar' });
  }
});

// Get Sonarr queue (downloading status)
app.get('/api/sonarr/queue', authenticateToken, async (req, res) => {
  try {
    const { sonarrUrl, sonarrApiKey } = serverConfig;

    if (!sonarrUrl || !sonarrApiKey) {
      return res.status(400).json({ error: 'Sonarr not configured' });
    }

    const response = await axios.get(
      `${sonarrUrl}/api/v3/queue`,
      {
        headers: {
          'X-Api-Key': sonarrApiKey
        }
      }
    );

    const queue = response.data.records.map(item => ({
      id: item.id,
      title: item.series?.title || 'Unknown',
      episodeTitle: item.episode?.title || '',
      season: item.episode?.seasonNumber,
      episode: item.episode?.episodeNumber,
      status: 'downloading',
      progress: item.sizeleft && item.size ? 
        ((item.size - item.sizeleft) / item.size * 100).toFixed(1) : 0,
      estimatedCompletionTime: item.estimatedCompletionTime,
      type: 'tv'
    }));

    res.json(queue);
  } catch (error) {
    console.error('Sonarr queue API error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to fetch Sonarr queue' });
  }
});

// ===== RADARR ROUTES =====

// Get Radarr calendar
app.get('/api/radarr/calendar', authenticateToken, async (req, res) => {
  try {
    const { radarrUrl, radarrApiKey } = serverConfig;
    const { start, end } = req.query;

    if (!radarrUrl || !radarrApiKey) {
      return res.status(400).json({ error: 'Radarr not configured' });
    }

    const response = await axios.get(
      `${radarrUrl}/api/v3/calendar`,
      {
        headers: {
          'X-Api-Key': radarrApiKey
        },
        params: {
          start,
          end
        }
      }
    );

    const movies = response.data.map(movie => ({
      id: movie.id,
      title: movie.title,
      releaseDate: movie.physicalRelease || movie.digitalRelease || movie.inCinemas,
      status: movie.hasFile ? 'downloaded' : 
              new Date(movie.physicalRelease || movie.digitalRelease) > new Date() ? 'upcoming' : 'failed',
      year: movie.year,
      type: 'movie'
    }));

    res.json(movies);
  } catch (error) {
    console.error('Radarr API error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to fetch Radarr calendar' });
  }
});

// Get Radarr queue (downloading status)
app.get('/api/radarr/queue', authenticateToken, async (req, res) => {
  try {
    const { radarrUrl, radarrApiKey } = serverConfig;

    if (!radarrUrl || !radarrApiKey) {
      return res.status(400).json({ error: 'Radarr not configured' });
    }

    const response = await axios.get(
      `${radarrUrl}/api/v3/queue`,
      {
        headers: {
          'X-Api-Key': radarrApiKey
        }
      }
    );

    const queue = response.data.records.map(item => ({
      id: item.id,
      title: item.movie?.title || 'Unknown',
      status: 'downloading',
      progress: item.sizeleft && item.size ? 
        ((item.size - item.sizeleft) / item.size * 100).toFixed(1) : 0,
      estimatedCompletionTime: item.estimatedCompletionTime,
      type: 'movie'
    }));

    res.json(queue);
  } catch (error) {
    console.error('Radarr queue API error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to fetch Radarr queue' });
  }
});

// ===== COMBINED CALENDAR ROUTE =====

// Get combined calendar from both Sonarr and Radarr
app.get('/api/calendar/combined', authenticateToken, async (req, res) => {
  try {
    const { start, end } = req.query;
    
    // Default to current month if not specified
    const startDate = start || new Date(new Date().setDate(1)).toISOString();
    const endDate = end || new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString();

    const results = await Promise.allSettled([
      // Fetch Sonarr calendar
      serverConfig.sonarrUrl && serverConfig.sonarrApiKey ? 
        axios.get(`${serverConfig.sonarrUrl}/api/v3/calendar`, {
          headers: { 'X-Api-Key': serverConfig.sonarrApiKey },
          params: { start: startDate, end: endDate, includeSeries: true, includeEpisodeFile: true }
        }) : Promise.resolve({ data: [] }),
      
      // Fetch Radarr calendar
      serverConfig.radarrUrl && serverConfig.radarrApiKey ? 
        axios.get(`${serverConfig.radarrUrl}/api/v3/calendar`, {
          headers: { 'X-Api-Key': serverConfig.radarrApiKey },
          params: { start: startDate, end: endDate }
        }) : Promise.resolve({ data: [] })
    ]);

    const sonarrData = results[0].status === 'fulfilled' ? results[0].value.data : [];
    const radarrData = results[1].status === 'fulfilled' ? results[1].value.data : [];

    // Process Sonarr episodes
    const tvShows = sonarrData.map(episode => ({
      id: `sonarr-${episode.id}`,
      title: `${episode.series?.title || 'Unknown'} - S${episode.seasonNumber}E${episode.episodeNumber}`,
      episodeTitle: episode.title,
      date: episode.airDateUtc,
      status: episode.hasFile ? 'downloaded' : 
              new Date(episode.airDateUtc) > new Date() ? 'upcoming' : 'failed',
      type: 'tv',
      time: new Date(episode.airDateUtc).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    }));

    // Process Radarr movies
    const movies = radarrData.map(movie => ({
      id: `radarr-${movie.id}`,
      title: movie.title,
      date: movie.physicalRelease || movie.digitalRelease || movie.inCinemas,
      status: movie.hasFile ? 'downloaded' : 
              new Date(movie.physicalRelease || movie.digitalRelease) > new Date() ? 'upcoming' : 'failed',
      type: 'movie',
      time: new Date(movie.physicalRelease || movie.digitalRelease).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    }));

    // Combine and sort by date
    const combined = [...tvShows, ...movies].sort((a, b) => 
      new Date(a.date) - new Date(b.date)
    );

    res.json(combined);
  } catch (error) {
    console.error('Combined calendar error:', error.message);
    res.status(500).json({ error: 'Failed to fetch combined calendar' });
  }
});

// ===== HEALTH CHECK =====

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    configured: {
      jellyfin: !!serverConfig.jellyfinUrl,
      sonarr: !!serverConfig.sonarrUrl,
      radarr: !!serverConfig.radarrUrl
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Media Server Dashboard API running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
