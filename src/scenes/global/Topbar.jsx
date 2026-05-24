import React, { useContext, useState, useEffect } from "react";
import { Box, IconButton, useTheme, Button, Badge, Avatar, Menu, MenuItem, Tooltip, Typography, Divider, Popover, List, ListItem, ListItemText, ListItemIcon, TextField, InputAdornment, CircularProgress } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { tokens } from "../../theme";
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import SearchIcon from "@mui/icons-material/Search";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import HelpOutlineOutlinedIcon from "@mui/icons-material/HelpOutlineOutlined";
import PeopleIcon from "@mui/icons-material/People"; // ← Ajouté pour l'icône utilisateurs
import api from "../../data/api";

const Topbar = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  
  const [anchorEl, setAnchorEl] = useState(null);
  const [notificationAnchor, setNotificationAnchor] = useState(null);
  const [user, setUser] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);

  const open = Boolean(anchorEl);
  const notificationOpen = Boolean(notificationAnchor);

  useEffect(() => {
    fetchUserInfo();
    fetchNotifications();
  }, []);

  const fetchUserInfo = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (token) {
        const response = await api.get('auth/profile/');
        setUser(response.data);
      }
    } catch (error) {
      console.error('Error fetching user info:', error);
    }
  };

  const fetchNotifications = async () => {
    try {
      // Récupérer les alertes depuis l'API existante
      const response = await api.get('articles/alerts/');
      const alerts = response.data || [];
      
      // Filtrer les alertes critiques
      const criticalAlerts = alerts.filter(a => a.priorite_alerte === 1);
      
      setNotifications(criticalAlerts.map(alert => ({
        id: alert.id_article,
        title: alert.nom_article,
        message: `${alert.details_alerte || 'Stock critique'}`,
        type: 'critical',
        date: new Date().toLocaleDateString('fr-FR')
      })));
    } catch (error) {
      console.error('Error fetching notifications:', error);
      setNotifications([]);
    }
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleNotificationOpen = (event) => {
    setNotificationAnchor(event.currentTarget);
  };

  const handleNotificationClose = () => {
    setNotificationAnchor(null);
  };

  const handleProfile = () => {
    handleMenuClose();
    navigate('/profile');
  };

  const handleSettings = () => {
    handleMenuClose();
    navigate('/settings');
  };

  const handleHelp = () => {
    handleMenuClose();
    navigate('/help');
  };

  const handleLogout = async () => {
    handleMenuClose();
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        await api.post('auth/logout/', { refresh_token: refreshToken });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.clear();
      delete api.defaults.headers.common['Authorization'];
      navigate('/login');
    }
  };

  const handleSearch = async (query) => {
    setSearchQuery(query);
    
    if (query.length < 2) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    setSearchLoading(true);
    
    try {
      const response = await api.get(`articles/?search=${encodeURIComponent(query)}`);
      let results = response.data || [];
      
      if (results.results && Array.isArray(results.results)) {
        results = results.results;
      }
      
      if (results.length === 0) {
        setSearchResults([]);
        setShowSearchResults(true);
      } else {
        setSearchResults(results.slice(0, 10));
        setShowSearchResults(true);
      }
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
      setShowSearchResults(true);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSearchResultClick = (articleId) => {
    setShowSearchResults(false);
    setSearchQuery("");
    navigate(`/articles/${articleId}`);
  };

  const getUserName = () => {
    if (user) {
      if (user.first_name && user.last_name) {
        return `${user.first_name} ${user.last_name}`;
      }
      return user.username;
    }
    return 'Utilisateur';
  };

  const getUserInitials = () => {
    const name = getUserName();
    return name.charAt(0).toUpperCase();
  };

  const getNotificationColor = (type) => {
    return type === 'critical' ? '#ef4444' : '#f59e0b';
  };

  const criticalCount = notifications.filter(n => n.type === 'critical').length;

  // Vérifier si l'utilisateur est Responsable Magasin
  const isResponsableMagasin = user?.role === 'Responsable_magasin';

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        p: 2,
        bgcolor: theme.palette.background.paper,
        borderBottom: `1px solid ${theme.palette.divider}`,
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
      }}
    >
      {/* SEARCH BAR */}
      <Box sx={{ position: 'relative', flex: 1, maxWidth: 400 }}>
        <TextField
          size="small"
          placeholder="Rechercher un article..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => searchResults.length > 0 && setShowSearchResults(true)}
          sx={{
            width: '100%',
            '& .MuiOutlinedInput-root': {
              bgcolor: theme.palette.background.default,
              borderRadius: 2,
              transition: 'all 0.2s ease',
              '& fieldset': { borderColor: theme.palette.divider },
              '&:hover fieldset': { borderColor: theme.palette.primary.main },
              '&.Mui-focused fieldset': { borderColor: theme.palette.primary.main },
            },
            '& .MuiInputBase-input': { color: theme.palette.text.primary, py: 1 },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: theme.palette.text.secondary }} />
              </InputAdornment>
            ),
            endAdornment: searchLoading && (
              <InputAdornment position="end">
                <CircularProgress size={20} />
              </InputAdornment>
            ),
          }}
        />
        
        {/* Search Results Dropdown */}
        {showSearchResults && (
          <Box
            sx={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              mt: 1,
              bgcolor: theme.palette.background.paper,
              borderRadius: 2,
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
              zIndex: 1000,
              maxHeight: 300,
              overflow: 'auto',
              border: `1px solid ${theme.palette.divider}`,
            }}
          >
            {searchResults.length === 0 ? (
              <Box sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
                  {searchQuery.length < 2 ? "Tapez au moins 2 caractères" : "Aucun article trouvé"}
                </Typography>
              </Box>
            ) : (
              searchResults.map((article) => (
                <Box
                  key={article.id_article}
                  sx={{
                    p: 1.5,
                    cursor: 'pointer',
                    borderBottom: `1px solid ${theme.palette.divider}`,
                    transition: 'background 0.2s ease',
                    '&:hover': { bgcolor: theme.palette.action.hover },
                  }}
                  onClick={() => handleSearchResultClick(article.id_article)}
                >
                  <Typography variant="body2" sx={{ color: theme.palette.text.primary, fontWeight: 'bold' }}>
                    {article.nom_article}
                  </Typography>
                  <Typography variant="caption" sx={{ color: theme.palette.text.secondary }}>
                    {article.famille || 'N/A'} • Stock: {article.quantite_stock_actuel || article.quantite_stock || 0}
                  </Typography>
                </Box>
              ))
            )}
          </Box>
        )}
      </Box>

      {/* ICONS & USER MENU */}
      <Box display="flex" alignItems="center" gap={1}>
        {/* 🔥 BOUTON GESTION UTILISATEURS - Visible uniquement pour Responsable Magasin */}
        {isResponsableMagasin && (
          <Tooltip title="Gestion des utilisateurs">
            <Button
              variant="outlined"
              startIcon={<PeopleIcon />}
              onClick={() => navigate('/gestion-utilisateurs')}
              sx={{
                borderColor: theme.palette.primary.main,
                color: theme.palette.primary.main,
                textTransform: 'none',
                fontWeight: 500,
                mr: 1,
                borderRadius: 2,
                '&:hover': {
                  borderColor: theme.palette.primary.dark,
                  backgroundColor: 'rgba(25, 118, 210, 0.04)',
                },
              }}
            >
              Utilisateurs
            </Button>
          </Tooltip>
        )}

        {/* Notifications */}
        <Tooltip title="Notifications">
          <IconButton onClick={handleNotificationOpen} sx={{ color: theme.palette.text.primary }}>
            <Badge badgeContent={criticalCount} color="error">
              <NotificationsOutlinedIcon />
            </Badge>
          </IconButton>
        </Tooltip>
        
        {/* Settings */}
        <Tooltip title="Paramètres">
          <IconButton onClick={handleSettings} sx={{ color: theme.palette.text.primary }}>
            <SettingsOutlinedIcon />
          </IconButton>
        </Tooltip>
        
        {/* User Avatar with Dropdown */}
        <Tooltip title="Compte">
          <IconButton onClick={handleMenuOpen} size="small">
            <Avatar
              sx={{
                width: 36,
                height: 36,
                bgcolor: theme.palette.primary.main,
                cursor: 'pointer',
                transition: 'transform 0.2s ease',
                '&:hover': { transform: 'scale(1.05)' },
              }}
            >
              {getUserInitials()}
            </Avatar>
          </IconButton>
        </Tooltip>
        
        {/* User Menu Dropdown */}
        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleMenuClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          PaperProps={{
            sx: {
              bgcolor: theme.palette.background.paper,
              color: theme.palette.text.primary,
              minWidth: 250,
              mt: 1,
              borderRadius: 2,
              boxShadow: '0 8px 20px rgba(0, 0, 0, 0.12)',
            },
          }}
        >
          <Box sx={{ px: 2, py: 1.5, borderBottom: `1px solid ${theme.palette.divider}` }}>
            <Typography variant="subtitle2" sx={{ color: theme.palette.text.secondary }}>
              Connecté en tant que
            </Typography>
            <Typography variant="body1" fontWeight="bold" sx={{ color: theme.palette.text.primary }}>
              {getUserName()}
            </Typography>
            <Typography variant="caption" sx={{ color: theme.palette.primary.main }}>
              {user?.role === 'Responsable_magasin' ? 'Responsable Magasin' : 
               user?.role === 'magasinier' ? 'Magasinier' : 
               user?.role === 'Responsable_Audit' ? 'Responsable Audit' : 'Utilisateur'}
            </Typography>
          </Box>
          
          <MenuItem onClick={handleProfile} sx={{ py: 1, transition: 'background 0.2s ease' }}>
            <ListItemIcon>
              <AccountCircleOutlinedIcon fontSize="small" sx={{ color: theme.palette.text.primary }} />
            </ListItemIcon>
            <ListItemText>Mon profil</ListItemText>
          </MenuItem>
          
          <MenuItem onClick={handleSettings} sx={{ py: 1, transition: 'background 0.2s ease' }}>
            <ListItemIcon>
              <SettingsOutlinedIcon fontSize="small" sx={{ color: theme.palette.text.primary }} />
            </ListItemIcon>
            <ListItemText>Paramètres</ListItemText>
          </MenuItem>
          
          <MenuItem onClick={() => { handleMenuClose(); navigate('/'); }} sx={{ py: 1, transition: 'background 0.2s ease' }}>
            <ListItemIcon>
              <DashboardOutlinedIcon fontSize="small" sx={{ color: theme.palette.text.primary }} />
            </ListItemIcon>
            <ListItemText>Tableau de bord</ListItemText>
          </MenuItem>
          
          <MenuItem onClick={handleHelp} sx={{ py: 1, transition: 'background 0.2s ease' }}>
            <ListItemIcon>
              <HelpOutlineOutlinedIcon fontSize="small" sx={{ color: theme.palette.text.primary }} />
            </ListItemIcon>
            <ListItemText>Aide</ListItemText>
          </MenuItem>
          
          <Divider sx={{ my: 1, bgcolor: theme.palette.divider }} />
          
          <MenuItem onClick={handleLogout} sx={{ py: 1, color: '#ef4444', transition: 'background 0.2s ease' }}>
            <ListItemIcon>
              <LogoutOutlinedIcon fontSize="small" sx={{ color: '#ef4444' }} />
            </ListItemIcon>
            <ListItemText>Déconnexion</ListItemText>
          </MenuItem>
        </Menu>
        
        {/* Notifications Popover */}
        <Popover
          open={notificationOpen}
          anchorEl={notificationAnchor}
          onClose={handleNotificationClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          PaperProps={{
            sx: {
              bgcolor: theme.palette.background.paper,
              color: theme.palette.text.primary,
              width: 320,
              maxHeight: 400,
              borderRadius: 2,
              mt: 1,
              boxShadow: '0 8px 20px rgba(0, 0, 0, 0.12)',
            },
          }}
        >
          <Box sx={{ p: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>Notifications</Typography>
          </Box>
          <List sx={{ p: 0 }}>
            {notifications.length === 0 ? (
              <Box sx={{ p: 3, textAlign: 'center' }}>
                <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
                  Aucune notification
                </Typography>
              </Box>
            ) : (
              notifications.map((notif) => (
                <ListItem
                  key={notif.id}
                  sx={{
                    borderBottom: `1px solid ${theme.palette.divider}`,
                    transition: 'background 0.2s ease',
                    '&:hover': { bgcolor: theme.palette.action.hover, cursor: 'pointer' },
                  }}
                  onClick={() => {
                    handleNotificationClose();
                    navigate('/alertes');
                  }}
                >
                  <ListItemIcon>
                    <Box
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        bgcolor: getNotificationColor(notif.type),
                      }}
                    />
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Typography variant="body2" sx={{ color: theme.palette.text.primary, fontWeight: 500 }}>
                        {notif.title}
                      </Typography>
                    }
                    secondary={
                      <Typography variant="caption" sx={{ color: theme.palette.text.secondary }}>
                        {notif.message}
                      </Typography>
                    }
                  />
                </ListItem>
              ))
            )}
          </List>
          {notifications.length > 0 && (
            <Box sx={{ p: 1, borderTop: `1px solid ${theme.palette.divider}` }}>
              <Button
                fullWidth
                size="small"
                onClick={() => {
                  handleNotificationClose();
                  navigate('/alertes');
                }}
                sx={{ 
                  color: theme.palette.primary.main,
                  textTransform: 'none',
                  fontWeight: 600,
                  '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
                }}
              >
                Voir toutes les alertes
              </Button>
            </Box>
          )}
        </Popover>
      </Box>
    </Box>
  );
};

export default Topbar;