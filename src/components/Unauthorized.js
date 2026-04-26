import { Box, Button, Typography, useTheme, Paper } from "@mui/material";
import { useNavigate } from "react-router-dom";
import LockIcon from '@mui/icons-material/Lock';
import { tokens } from "../theme";

const Unauthorized = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: theme.palette.mode === 'dark' 
          ? 'linear-gradient(135deg, #0f0f0f 0%, #1a1a2e 100%)'
          : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}
    >
      <Paper
        sx={{
          p: 5,
          borderRadius: 4,
          textAlign: 'center',
          backgroundColor: colors.primary[400],
          maxWidth: 500,
          mx: 2,
        }}
      >
        <LockIcon sx={{ fontSize: 80, color: '#f44336', mb: 2 }} />
        <Typography variant="h4" sx={{ color: '#fff', fontWeight: 'bold', mb: 2 }}>
          Accès Non Autorisé
        </Typography>
        <Typography variant="body1" sx={{ color: '#aaa', mb: 4 }}>
          Vous n'avez pas les permissions nécessaires pour accéder à cette page.
          Veuillez contacter votre administrateur si vous pensez que c'est une erreur.
        </Typography>
        <Box display="flex" gap={2} justifyContent="center">
          <Button
            variant="contained"
            onClick={() => navigate('/index')}
            sx={{ backgroundColor: '#2196f3' }}
          >
            Retour au Tableau de bord
          </Button>
          <Button
            variant="outlined"
            onClick={() => {
              localStorage.clear();
              navigate('/login');
            }}
            sx={{ color: '#fff', borderColor: '#fff' }}
          >
            Se déconnecter
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default Unauthorized;