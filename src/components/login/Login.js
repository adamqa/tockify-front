import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from '../../data/api';
import { 
  Box, 
  Container, 
  Paper, 
  TextField, 
  Button, 
  Typography, 
  InputAdornment, 
  IconButton, 
  Alert, 
  CircularProgress,
  Divider,
  useTheme
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { ColorModeContext, useMode } from "../../theme";
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import InventoryIcon from '@mui/icons-material/Inventory';

const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  borderRadius: 20,
  backgroundColor: theme.palette.background.paper,
  boxShadow: '0 20px 35px -10px rgba(0, 0, 0, 0.15)',
}));

const StyledButton = styled(Button)(({ theme }) => ({
  borderRadius: 10,
  padding: '12px 24px',
  fontSize: '15px',
  fontWeight: 600,
  textTransform: 'none',
  backgroundColor: theme.palette.primary.main,
  '&:hover': {
    backgroundColor: theme.palette.primary.dark,
  },
  '&:disabled': {
    backgroundColor: theme.palette.grey[400],
  },
}));

export const Login = () => {
  const [theme, colorMode] = useMode();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const muiTheme = useTheme();

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      const verifyToken = async () => {
        try {
          await api.get('home/');
          navigate('/index');
        } catch (error) {
          localStorage.clear();
          delete api.defaults.headers.common['Authorization'];
        }
      };
      verifyToken();
    }
  }, [navigate]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('auth/login/', {
        username: username,
        password: password
      });
      
      localStorage.setItem('access_token', response.data.access);
      localStorage.setItem('refresh_token', response.data.refresh);
      localStorage.setItem('user_role', response.data.role);
      
      if (response.data.user?.username) {
        localStorage.setItem('user_name', response.data.user.username);
      } else if (response.data.username) {
        localStorage.setItem('user_name', response.data.username);
      }
      
      api.defaults.headers.common['Authorization'] = `Bearer ${response.data.access}`;
      window.location.href = '/index';
      
    } catch (error) {
      console.error('Login error:', error);
      
      if (error.response?.status === 401) {
        setError('Identifiant ou mot de passe incorrect');
      } else if (error.response?.status === 400) {
        setError('Veuillez remplir tous les champs');
      } else {
        setError('Erreur de connexion. Veuillez réessayer.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ColorModeContext.Provider value={colorMode}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Box
          sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: muiTheme.palette.background.default,
          }}
        >
          <Container maxWidth="sm">
            <StyledPaper elevation={0}>
              {/* Logo Section */}
              <Box textAlign="center" mb={3}>
                <Box
                  sx={{
                    width: 60,
                    height: 60,
                    margin: '0 auto',
                    backgroundColor: muiTheme.palette.primary.main,
                    borderRadius: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 2,
                  }}
                >
                  <InventoryIcon sx={{ fontSize: 32, color: '#fff' }} />
                </Box>
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 700,
                    color: muiTheme.palette.text.primary,
                    mb: 0.5,
                  }}
                >
                  STOCKIFY
                </Typography>
                <Typography variant="body2" sx={{ color: muiTheme.palette.text.secondary }}>
                  Gestion de stock
                </Typography>
              </Box>

              <Divider sx={{ my: 3 }} />

              <Typography
                variant="h5"
                sx={{
                  fontWeight: 600,
                  color: muiTheme.palette.text.primary,
                  mb: 0.5,
                  textAlign: 'center',
                }}
              >
                Connexion
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: muiTheme.palette.text.secondary,
                  mb: 3,
                  textAlign: 'center',
                }}
              >
                Accédez à votre espace de gestion
              </Typography>

              {error && (
                <Alert 
                  severity="error" 
                  sx={{ mb: 3, borderRadius: 2 }}
                >
                  {error}
                </Alert>
              )}

              <form onSubmit={submit}>
                <TextField
                  fullWidth
                  label="Nom d'utilisateur"
                  variant="outlined"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  sx={{ mb: 2.5 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonOutlineIcon sx={{ color: muiTheme.palette.text.secondary }} />
                      </InputAdornment>
                    ),
                  }}
                />

                <TextField
                  fullWidth
                  label="Mot de passe"
                  type={showPassword ? 'text' : 'password'}
                  variant="outlined"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  sx={{ mb: 3 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlinedIcon sx={{ color: muiTheme.palette.text.secondary }} />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                        >
                          {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <StyledButton
                  type="submit"
                  fullWidth
                  disabled={loading}
                  variant="contained"
                >
                  {loading ? <CircularProgress size={24} color="inherit" /> : 'Se connecter'}
                </StyledButton>
              </form>

              <Box mt={3} textAlign="center">
                <Typography variant="caption" sx={{ color: muiTheme.palette.text.secondary }}>
                  © 2026 STOCKIFY
                </Typography>
              </Box>
            </StyledPaper>
          </Container>
        </Box>
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
};