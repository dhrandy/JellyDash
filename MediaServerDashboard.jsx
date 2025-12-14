import React, { useState, useEffect } from 'react';
import { Calendar, Settings, LogOut, Film, Tv, Clock, Download, AlertCircle, Check, Play, RefreshCw } from 'lucide-react';

// API Configuration
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const MediaServerDashboard = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('authToken'));
  const [config, setConfig] = useState(null);
  const [recentlyAdded, setRecentlyAdded] = useState([]);
  const [calendarData, setCalendarData] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [adminForm, setAdminForm] = useState({
    jellyfinUrl: '',
    jellyfinApiKey: '',
    sonarrUrl: '',
    sonarrApiKey: '',
    radarrUrl: '',
    radarrApiKey: ''
  });

  // API Helper
  const apiCall = async (endpoint, options = {}) => {
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers
      };

      const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers
      });

      if (response.status === 401) {
        handleLogout();
        throw new Error('Session expired. Please login again.');
      }

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'API request failed');
      }

      return await response.json();
    } catch (err) {
      console.error('API Error:', err);
      throw err;
    }
  };

  // Load data on mount and when token changes
  useEffect(() => {
    if (token) {
      verifyToken();
    }
  }, [token]);

  useEffect(() => {
    if (currentUser && currentView === 'dashboard') {
      loadDashboardData();
    }
  }, [currentUser, selectedDate]);

  const verifyToken = async () => {
    try {
      const data = await apiCall('/auth/me');
      setCurrentUser(data.user);
    } catch (err) {
      console.error('Token verification failed:', err);
      handleLogout();
    }
  };

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);

    try {
      const year = selectedDate.getFullYear();
      const month = selectedDate.getMonth();
      const startDate = new Date(year, month, 1).toISOString();
      const endDate = new Date(year, month + 1, 0, 23, 59, 59).toISOString();

      const [recentData, calendarResponse] = await Promise.all([
        apiCall('/jellyfin/recent').catch(() => []),
        apiCall(`/calendar/combined?start=${startDate}&end=${endDate}`).catch(() => [])
      ]);

      setRecentlyAdded(recentData);
      setCalendarData(calendarResponse);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const data = await apiCall('/auth/jellyfin/login', {
        method: 'POST',
        body: JSON.stringify(loginForm)
      });

      setToken(data.token);
      localStorage.setItem('authToken', data.token);
      setCurrentUser(data.user);
      setLoginForm({ username: '', password: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAdminSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await apiCall('/config', {
        method: 'POST',
        body: JSON.stringify(adminForm)
      });

      setConfig(adminForm);
      setCurrentView('dashboard');
      await loadDashboardData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setToken(null);
    localStorage.removeItem('authToken');
    setCurrentView('dashboard');
  };

  const loadConfig = async () => {
    try {
      const configData = await apiCall('/config');
      setAdminForm(configData);
      setConfig(configData);
    } catch (err) {
      console.error('Failed to load config:', err);
    }
  };

  const getCalendarDays = () => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days = [];
    const adjustedStart = startingDayOfWeek === 0 ? 6 : startingDayOfWeek - 1;
    for (let i = 0; i < adjustedStart; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    return days;
  };

  const getMediaForDay = (day) => {
    if (!day) return [];
    const date = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), day);
    
    return calendarData.filter(item => {
      const itemDate = new Date(item.date);
      return itemDate.getDate() === day && 
             itemDate.getMonth() === date.getMonth() && 
             itemDate.getFullYear() === date.getFullYear();
    });
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'downloaded': return '#10b981';
      case 'premiere': return '#f59e0b';
      case 'upcoming': return '#f59e0b';
      case 'failed': return '#ef4444';
      case 'downloading': return '#6366f1';
      default: return '#6366f1';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'downloaded': return <Check size={12} />;
      case 'premiere': return <Play size={12} />;
      case 'upcoming': return <Clock size={12} />;
      case 'failed': return <AlertCircle size={12} />;
      case 'downloading': return <Download size={12} />;
      default: return <Clock size={12} />;
    }
  };

  // Login View
  if (!currentUser) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: '"Cinzel", serif',
        padding: '20px'
      }}>
        <div style={{
          background: 'rgba(15, 15, 35, 0.8)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(218, 165, 32, 0.2)',
          borderRadius: '16px',
          padding: '48px',
          width: '100%',
          maxWidth: '420px',
          boxShadow: '0 25px 50px -12px rgba(218, 165, 32, 0.15)'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <Film size={48} color="#daa520" style={{ marginBottom: '16px' }} />
            <h1 style={{
              fontSize: '32px',
              fontWeight: '700',
              background: 'linear-gradient(135deg, #daa520 0%, #ffd700 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              marginBottom: '8px',
              letterSpacing: '2px'
            }}>MEDIA SERVER</h1>
            <p style={{ color: '#94a3b8', fontFamily: '"Inter", sans-serif', fontSize: '14px', letterSpacing: '1px' }}>DASHBOARD</p>
          </div>

          {error && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '8px',
              padding: '12px',
              marginBottom: '20px',
              color: '#ef4444',
              fontSize: '14px',
              fontFamily: '"Inter", sans-serif'
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '20px' }}>
              <label style={{
                display: 'block',
                color: '#cbd5e1',
                fontSize: '13px',
                fontWeight: '600',
                marginBottom: '8px',
                fontFamily: '"Inter", sans-serif',
                letterSpacing: '0.5px',
                textTransform: 'uppercase'
              }}>Jellyfin Username</label>
              <input
                type="text"
                value={loginForm.username}
                onChange={(e) => setLoginForm({...loginForm, username: e.target.value})}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: 'rgba(30, 30, 60, 0.5)',
                  border: '1px solid rgba(218, 165, 32, 0.2)',
                  borderRadius: '8px',
                  color: '#e2e8f0',
                  fontSize: '15px',
                  fontFamily: '"Inter", sans-serif',
                  outline: 'none',
                  transition: 'all 0.3s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#daa520'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(218, 165, 32, 0.2)'}
                required
              />
            </div>

            <div style={{ marginBottom: '28px' }}>
              <label style={{
                display: 'block',
                color: '#cbd5e1',
                fontSize: '13px',
                fontWeight: '600',
                marginBottom: '8px',
                fontFamily: '"Inter", sans-serif',
                letterSpacing: '0.5px',
                textTransform: 'uppercase'
              }}>Password</label>
              <input
                type="password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: 'rgba(30, 30, 60, 0.5)',
                  border: '1px solid rgba(218, 165, 32, 0.2)',
                  borderRadius: '8px',
                  color: '#e2e8f0',
                  fontSize: '15px',
                  fontFamily: '"Inter", sans-serif',
                  outline: 'none',
                  transition: 'all 0.3s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#daa520'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(218, 165, 32, 0.2)'}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '14px',
                background: 'linear-gradient(135deg, #daa520 0%, #ffd700 100%)',
                border: 'none',
                borderRadius: '8px',
                color: '#0f0f23',
                fontSize: '15px',
                fontWeight: '700',
                fontFamily: '"Inter", sans-serif',
                letterSpacing: '1px',
                textTransform: 'uppercase',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'transform 0.2s',
                opacity: loading ? 0.7 : 1
              }}
              onMouseEnter={(e) => !loading && (e.target.style.transform = 'translateY(-2px)')}
              onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
            >
              {loading ? 'Signing In...' : 'Sign In with Jellyfin'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Admin View
  if (currentView === 'admin') {
    if (!config && currentUser.isAdmin) {
      loadConfig();
    }

    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a2e 100%)',
        fontFamily: '"Inter", sans-serif',
        color: '#e2e8f0',
        padding: '20px'
      }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '32px'
          }}>
            <h1 style={{
              fontSize: '32px',
              fontWeight: '700',
              fontFamily: '"Cinzel", serif',
              background: 'linear-gradient(135deg, #daa520 0%, #ffd700 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '1px'
            }}>Admin Configuration</h1>
            <button
              onClick={() => setCurrentView('dashboard')}
              style={{
                padding: '10px 20px',
                background: 'rgba(30, 30, 60, 0.5)',
                border: '1px solid rgba(218, 165, 32, 0.3)',
                borderRadius: '8px',
                color: '#daa520',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => e.target.style.background = 'rgba(218, 165, 32, 0.1)'}
              onMouseLeave={(e) => e.target.style.background = 'rgba(30, 30, 60, 0.5)'}
            >
              Back to Dashboard
            </button>
          </div>

          {error && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '8px',
              padding: '16px',
              marginBottom: '24px',
              color: '#ef4444',
              fontSize: '14px'
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleAdminSave}>
            {/* Jellyfin Config */}
            <div style={{
              background: 'rgba(15, 15, 35, 0.6)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(218, 165, 32, 0.2)',
              borderRadius: '12px',
              padding: '32px',
              marginBottom: '24px'
            }}>
              <h2 style={{
                fontSize: '20px',
                fontWeight: '600',
                color: '#daa520',
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <Film size={24} />
                Jellyfin Configuration
              </h2>

              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: '600',
                  marginBottom: '8px',
                  color: '#cbd5e1',
                  letterSpacing: '0.5px',
                  textTransform: 'uppercase'
                }}>Server URL</label>
                <input
                  type="url"
                  value={adminForm.jellyfinUrl}
                  onChange={(e) => setAdminForm({...adminForm, jellyfinUrl: e.target.value})}
                  placeholder="https://jellyfin.example.com"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    background: 'rgba(30, 30, 60, 0.5)',
                    border: '1px solid rgba(218, 165, 32, 0.2)',
                    borderRadius: '8px',
                    color: '#e2e8f0',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: '600',
                  marginBottom: '8px',
                  color: '#cbd5e1',
                  letterSpacing: '0.5px',
                  textTransform: 'uppercase'
                }}>API Key (Optional)</label>
                <input
                  type="password"
                  value={adminForm.jellyfinApiKey}
                  onChange={(e) => setAdminForm({...adminForm, jellyfinApiKey: e.target.value})}
                  placeholder="Enter your Jellyfin API key"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    background: 'rgba(30, 30, 60, 0.5)',
                    border: '1px solid rgba(218, 165, 32, 0.2)',
                    borderRadius: '8px',
                    color: '#e2e8f0',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            {/* Sonarr Config */}
            <div style={{
              background: 'rgba(15, 15, 35, 0.6)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(218, 165, 32, 0.2)',
              borderRadius: '12px',
              padding: '32px',
              marginBottom: '24px'
            }}>
              <h2 style={{
                fontSize: '20px',
                fontWeight: '600',
                color: '#daa520',
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <Tv size={24} />
                Sonarr Configuration
              </h2>

              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: '600',
                  marginBottom: '8px',
                  color: '#cbd5e1',
                  letterSpacing: '0.5px',
                  textTransform: 'uppercase'
                }}>Server URL</label>
                <input
                  type="url"
                  value={adminForm.sonarrUrl}
                  onChange={(e) => setAdminForm({...adminForm, sonarrUrl: e.target.value})}
                  placeholder="https://sonarr.example.com"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    background: 'rgba(30, 30, 60, 0.5)',
                    border: '1px solid rgba(218, 165, 32, 0.2)',
                    borderRadius: '8px',
                    color: '#e2e8f0',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: '600',
                  marginBottom: '8px',
                  color: '#cbd5e1',
                  letterSpacing: '0.5px',
                  textTransform: 'uppercase'
                }}>API Key</label>
                <input
                  type="password"
                  value={adminForm.sonarrApiKey}
                  onChange={(e) => setAdminForm({...adminForm, sonarrApiKey: e.target.value})}
                  placeholder="Enter your Sonarr API key"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    background: 'rgba(30, 30, 60, 0.5)',
                    border: '1px solid rgba(218, 165, 32, 0.2)',
                    borderRadius: '8px',
                    color: '#e2e8f0',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            {/* Radarr Config */}
            <div style={{
              background: 'rgba(15, 15, 35, 0.6)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(218, 165, 32, 0.2)',
              borderRadius: '12px',
              padding: '32px',
              marginBottom: '32px'
            }}>
              <h2 style={{
                fontSize: '20px',
                fontWeight: '600',
                color: '#daa520',
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <Film size={24} />
                Radarr Configuration
              </h2>

              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: '600',
                  marginBottom: '8px',
                  color: '#cbd5e1',
                  letterSpacing: '0.5px',
                  textTransform: 'uppercase'
                }}>Server URL</label>
                <input
                  type="url"
                  value={adminForm.radarrUrl}
                  onChange={(e) => setAdminForm({...adminForm, radarrUrl: e.target.value})}
                  placeholder="https://radarr.example.com"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    background: 'rgba(30, 30, 60, 0.5)',
                    border: '1px solid rgba(218, 165, 32, 0.2)',
                    borderRadius: '8px',
                    color: '#e2e8f0',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: '600',
                  marginBottom: '8px',
                  color: '#cbd5e1',
                  letterSpacing: '0.5px',
                  textTransform: 'uppercase'
                }}>API Key</label>
                <input
                  type="password"
                  value={adminForm.radarrApiKey}
                  onChange={(e) => setAdminForm({...adminForm, radarrApiKey: e.target.value})}
                  placeholder="Enter your Radarr API key"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    background: 'rgba(30, 30, 60, 0.5)',
                    border: '1px solid rgba(218, 165, 32, 0.2)',
                    borderRadius: '8px',
                    color: '#e2e8f0',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '16px',
                background: 'linear-gradient(135deg, #daa520 0%, #ffd700 100%)',
                border: 'none',
                borderRadius: '8px',
                color: '#0f0f23',
                fontSize: '15px',
                fontWeight: '700',
                letterSpacing: '1px',
                textTransform: 'uppercase',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'transform 0.2s',
                opacity: loading ? 0.7 : 1
              }}
              onMouseEnter={(e) => !loading && (e.target.style.transform = 'translateY(-2px)')}
              onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
            >
              {loading ? 'Saving...' : 'Save Configuration'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Main Dashboard
  const calendarDays = getCalendarDays();
  const monthNames = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%)',
      fontFamily: '"Inter", sans-serif',
      color: '#e2e8f0'
    }}>
      {/* Header */}
      <header style={{
        background: 'rgba(15, 15, 35, 0.8)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(218, 165, 32, 0.2)',
        padding: '16px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Film size={32} color="#daa520" />
          <h1 style={{
            fontSize: '24px',
            fontWeight: '700',
            fontFamily: '"Cinzel", serif',
            background: 'linear-gradient(135deg, #daa520 0%, #ffd700 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '2px'
          }}>MEDIA SERVER DASH</h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ color: '#94a3b8', fontSize: '14px' }}>Welcome, {currentUser.username}</span>
          <button
            onClick={loadDashboardData}
            disabled={loading}
            style={{
              padding: '8px 16px',
              background: 'rgba(99, 102, 241, 0.1)',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              borderRadius: '6px',
              color: '#6366f1',
              fontSize: '13px',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.3s',
              opacity: loading ? 0.6 : 1
            }}
            onMouseEnter={(e) => !loading && (e.target.style.background = 'rgba(99, 102, 241, 0.2)')}
            onMouseLeave={(e) => e.target.style.background = 'rgba(99, 102, 241, 0.1)'}
          >
            <RefreshCw size={16} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
            Refresh
          </button>
          {currentUser.isAdmin && (
            <button
              onClick={() => setCurrentView('admin')}
              style={{
                padding: '8px 16px',
                background: 'rgba(218, 165, 32, 0.1)',
                border: '1px solid rgba(218, 165, 32, 0.3)',
                borderRadius: '6px',
                color: '#daa520',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => e.target.style.background = 'rgba(218, 165, 32, 0.2)'}
              onMouseLeave={(e) => e.target.style.background = 'rgba(218, 165, 32, 0.1)'}
            >
              <Settings size={16} />
              Admin
            </button>
          )}
          <button
            onClick={handleLogout}
            style={{
              padding: '8px 16px',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '6px',
              color: '#ef4444',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.3s'
            }}
            onMouseEnter={(e) => e.target.style.background = 'rgba(239, 68, 68, 0.2)'}
            onMouseLeave={(e) => e.target.style.background = 'rgba(239, 68, 68, 0.1)'}
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div style={{ padding: '32px 24px' }}>
        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '24px',
            color: '#ef4444',
            fontSize: '14px'
          }}>
            {error}
          </div>
        )}

        {/* Recently Added Section */}
        <div style={{
          background: 'rgba(15, 15, 35, 0.6)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(218, 165, 32, 0.2)',
          borderRadius: '16px',
          padding: '32px',
          marginBottom: '32px'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '24px'
          }}>
            <h2 style={{
              fontSize: '24px',
              fontWeight: '700',
              fontFamily: '"Cinzel", serif',
              color: '#daa520',
              letterSpacing: '1px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <Download size={28} />
              Recently Added
            </h2>
          </div>

          {recentlyAdded.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '48px 24px',
              color: '#64748b'
            }}>
              <Film size={48} color="rgba(218, 165, 32, 0.3)" style={{ margin: '0 auto 16px' }} />
              <p>No recently added media found</p>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
              gap: '20px'
            }}>
              {recentlyAdded.map((item, idx) => (
                <div
                  key={item.id}
                  style={{
                    cursor: 'pointer',
                    transition: 'transform 0.3s, box-shadow 0.3s',
                    animation: `fadeInUp 0.6s ease-out ${idx * 0.1}s both`
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-8px) scale(1.02)';
                    e.currentTarget.style.boxShadow = '0 20px 40px rgba(218, 165, 32, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0) scale(1)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <div style={{
                    aspectRatio: '2/3',
                    background: item.posterUrl 
                      ? `url(${item.posterUrl}) center/cover`
                      : 'linear-gradient(135deg, rgba(218, 165, 32, 0.2) 0%, rgba(255, 215, 0, 0.1) 100%)',
                    borderRadius: '12px',
                    border: '1px solid rgba(218, 165, 32, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '12px',
                    position: 'relative',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      position: 'absolute',
                      top: '8px',
                      right: '8px',
                      background: item.type === 'movie' ? 'rgba(218, 165, 32, 0.9)' : 'rgba(99, 102, 241, 0.9)',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: '700',
                      color: '#0f0f23',
                      letterSpacing: '0.5px'
                    }}>
                      {item.type === 'movie' ? <Film size={14} /> : <Tv size={14} />}
                    </div>
                    {!item.posterUrl && <Film size={48} color="rgba(218, 165, 32, 0.3)" />}
                  </div>
                  <h3 style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#e2e8f0',
                    marginBottom: '4px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>{item.title}</h3>
                  <p style={{
                    fontSize: '12px',
                    color: '#64748b'
                  }}>{item.year}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Calendar Section */}
        <div style={{
          background: 'rgba(15, 15, 35, 0.6)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(218, 165, 32, 0.2)',
          borderRadius: '16px',
          padding: '32px'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '32px'
          }}>
            <button
              onClick={() => {
                const newDate = new Date(selectedDate);
                newDate.setMonth(newDate.getMonth() - 1);
                setSelectedDate(newDate);
              }}
              style={{
                width: '40px',
                height: '40px',
                background: 'rgba(218, 165, 32, 0.1)',
                border: '1px solid rgba(218, 165, 32, 0.3)',
                borderRadius: '8px',
                color: '#daa520',
                cursor: 'pointer',
                fontSize: '18px',
                fontWeight: '700',
                transition: 'all 0.3s'
              }}
            >←</button>

            <h2 style={{
              fontSize: '28px',
              fontWeight: '700',
              fontFamily: '"Cinzel", serif',
              background: 'linear-gradient(135deg, #daa520 0%, #ffd700 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '2px'
            }}>
              {monthNames[selectedDate.getMonth()]} {selectedDate.getFullYear()}
            </h2>

            <button
              onClick={() => {
                const newDate = new Date(selectedDate);
                newDate.setMonth(newDate.getMonth() + 1);
                setSelectedDate(newDate);
              }}
              style={{
                width: '40px',
                height: '40px',
                background: 'rgba(218, 165, 32, 0.1)',
                border: '1px solid rgba(218, 165, 32, 0.3)',
                borderRadius: '8px',
                color: '#daa520',
                cursor: 'pointer',
                fontSize: '18px',
                fontWeight: '700',
                transition: 'all 0.3s'
              }}
            >→</button>
          </div>

          {/* Calendar Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '12px'
          }}>
            {/* Day Headers */}
            {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map(day => (
              <div key={day} style={{
                textAlign: 'center',
                fontSize: '13px',
                fontWeight: '700',
                color: '#daa520',
                letterSpacing: '1px',
                padding: '12px 0',
                borderBottom: '2px solid rgba(218, 165, 32, 0.3)'
              }}>
                {day}
              </div>
            ))}

            {/* Calendar Days */}
            {calendarDays.map((day, idx) => {
              const mediaItems = getMediaForDay(day);
              return (
                <div
                  key={idx}
                  style={{
                    minHeight: '120px',
                    background: day ? 'rgba(30, 30, 60, 0.3)' : 'transparent',
                    border: day ? '1px solid rgba(218, 165, 32, 0.2)' : 'none',
                    borderRadius: '8px',
                    padding: day ? '12px' : '0',
                    position: 'relative'
                  }}
                >
                  {day && (
                    <>
                      <div style={{
                        fontSize: '18px',
                        fontWeight: '700',
                        color: '#cbd5e1',
                        marginBottom: '8px'
                      }}>{day}</div>
                      <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px'
                      }}>
                        {mediaItems.map((media, mediaIdx) => (
                          <div
                            key={mediaIdx}
                            title={media.episodeTitle || media.title}
                            style={{
                              background: `${getStatusColor(media.status)}22`,
                              border: `1px solid ${getStatusColor(media.status)}`,
                              borderRadius: '6px',
                              padding: '6px 8px',
                              fontSize: '11px',
                              fontWeight: '600',
                              color: '#e2e8f0',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            <span style={{ color: getStatusColor(media.status), flexShrink: 0 }}>
                              {getStatusIcon(media.status)}
                            </span>
                            <span style={{
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}>
                              {media.title}
                            </span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div style={{
            marginTop: '32px',
            paddingTop: '24px',
            borderTop: '1px solid rgba(218, 165, 32, 0.2)',
            display: 'flex',
            gap: '32px',
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}>
            {[
              { status: 'downloaded', label: 'Downloaded' },
              { status: 'upcoming', label: 'Upcoming' },
              { status: 'failed', label: 'Failed' },
              { status: 'downloading', label: 'Downloading' }
            ].map(item => (
              <div key={item.status} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <div style={{
                  width: '16px',
                  height: '16px',
                  background: getStatusColor(item.status),
                  borderRadius: '4px'
                }} />
                <span style={{
                  fontSize: '13px',
                  color: '#cbd5e1',
                  fontWeight: '600'
                }}>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Inter:wght@400;500;600;700&display=swap');
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }
      `}</style>
    </div>
  );
};

export default MediaServerDashboard;
