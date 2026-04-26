import React, { useState, useContext } from "react";
import {
  Box,
  Typography,
  useTheme,
  Grid,
  Paper,
  Switch,
  Button,
  Divider,
  FormControlLabel,
  Slider,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  Snackbar,
  Card,
  CardContent,
} from "@mui/material";
import { tokens, ColorModeContext } from "../../theme";
import Header from "../../components/Header";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LanguageIcon from "@mui/icons-material/Language";
import SecurityIcon from "@mui/icons-material/Security";

const Settings = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const colorMode = useContext(ColorModeContext);

  const [notifications, setNotifications] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [lowStockAlert, setLowStockAlert] = useState(20);
  const [language, setLanguage] = useState("fr");
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleSaveSettings = () => {
    localStorage.setItem("notifications_enabled", notifications);
    localStorage.setItem("email_alerts", emailAlerts);
    localStorage.setItem("low_stock_threshold", lowStockAlert);
    localStorage.setItem("language", language);
    showSnackbar("Paramètres sauvegardés avec succès");
  };

  return (
    <Box m="20px">
      <Header title="PARAMÈTRES" subtitle="Configuration de l'application" />

      <Grid container spacing={3}>
        {/* Appearance Settings */}
        <Grid item xs={12} md={6}>
          <Paper
            sx={{
              p: 3,
              bgcolor: colors.primary[400],
              borderRadius: 3,
              height: "100%",
            }}
          >
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <DarkModeIcon sx={{ color: colors.blueAccent[500] }} />
              <Typography variant="h6" sx={{ color: colors.grey[100] }}>
                Apparence
              </Typography>
            </Box>
            <Divider sx={{ mb: 2, borderColor: colors.primary[500] }} />

            <FormControlLabel
              control={
                <Switch
                  checked={theme.palette.mode === "dark"}
                  onChange={colorMode.toggleColorMode}
                />
              }
              label={<Typography sx={{ color: colors.grey[100] }}>Mode sombre</Typography>}
              sx={{ mb: 2, display: "block" }}
            />

            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel sx={{ color: colors.grey[200] }}>Langue</InputLabel>
              <Select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                label="Langue"
                sx={{
                  color: colors.grey[100],
                  "& .MuiOutlinedInput-notchedOutline": { borderColor: colors.grey[400] },
                }}
              >
                <MenuItem value="fr">Français</MenuItem>
                <MenuItem value="en">English</MenuItem>
                <MenuItem value="ar">العربية</MenuItem>
              </Select>
            </FormControl>
          </Paper>
        </Grid>

        {/* Notifications Settings */}
        <Grid item xs={12} md={6}>
          <Paper
            sx={{
              p: 3,
              bgcolor: colors.primary[400],
              borderRadius: 3,
              height: "100%",
            }}
          >
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <NotificationsActiveIcon sx={{ color: colors.greenAccent[500] }} />
              <Typography variant="h6" sx={{ color: colors.grey[100] }}>
                Notifications
              </Typography>
            </Box>
            <Divider sx={{ mb: 2, borderColor: colors.primary[500] }} />

            <FormControlLabel
              control={
                <Switch
                  checked={notifications}
                  onChange={(e) => setNotifications(e.target.checked)}
                />
              }
              label={<Typography sx={{ color: colors.grey[100] }}>Notifications push</Typography>}
              sx={{ mb: 2, display: "block" }}
            />

            <FormControlLabel
              control={
                <Switch
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                />
              }
              label={<Typography sx={{ color: colors.grey[100] }}>Alertes email</Typography>}
              sx={{ mb: 2, display: "block" }}
            />

            <Typography sx={{ color: colors.grey[200], mt: 2, mb: 1 }}>
              Seuil d'alerte stock faible: {lowStockAlert}%
            </Typography>
            <Slider
              value={lowStockAlert}
              onChange={(e, v) => setLowStockAlert(v)}
              min={5}
              max={50}
              step={5}
              valueLabelDisplay="auto"
              sx={{ color: colors.blueAccent[500] }}
            />
          </Paper>
        </Grid>

        {/* Security Settings */}
        <Grid item xs={12} md={6}>
          <Paper
            sx={{
              p: 3,
              bgcolor: colors.primary[400],
              borderRadius: 3,
              height: "100%",
            }}
          >
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <SecurityIcon sx={{ color: colors.redAccent[500] }} />
              <Typography variant="h6" sx={{ color: colors.grey[100] }}>
                Sécurité
              </Typography>
            </Box>
            <Divider sx={{ mb: 2, borderColor: colors.primary[500] }} />

            <Button
              fullWidth
              variant="outlined"
              onClick={() => alert("Fonctionnalité à venir")}
              sx={{ mb: 2, color: colors.grey[100], borderColor: colors.grey[400] }}
            >
              Changer le mot de passe
            </Button>

            <Button
              fullWidth
              variant="outlined"
              color="error"
              onClick={() => {
                if (
                  window.confirm(
                    "Êtes-vous sûr de vouloir vous déconnecter de tous les appareils ?"
                  )
                ) {
                  localStorage.clear();
                  window.location.href = "/login";
                }
              }}
              sx={{ borderColor: colors.redAccent[500], color: colors.redAccent[500] }}
            >
              Déconnexion de tous les appareils
            </Button>
          </Paper>
        </Grid>

        {/* Data Management */}
        <Grid item xs={12} md={6}>
          <Paper
            sx={{
              p: 3,
              bgcolor: colors.primary[400],
              borderRadius: 3,
              height: "100%",
            }}
          >
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <LanguageIcon sx={{ color: colors.orangeAccent[500] }} />
              <Typography variant="h6" sx={{ color: colors.grey[100] }}>
                Données
              </Typography>
            </Box>
            <Divider sx={{ mb: 2, borderColor: colors.primary[500] }} />

            <Card sx={{ bgcolor: colors.primary[500], mb: 2 }}>
              <CardContent>
                <Typography variant="body2" sx={{ color: colors.grey[200] }}>
                  Exporter vos données au format CSV
                </Typography>
                <Button
                  variant="contained"
                  size="small"
                  sx={{ mt: 1, bgcolor: colors.blueAccent[500] }}
                  onClick={() => alert("Export en cours de développement")}
                >
                  Exporter
                </Button>
              </CardContent>
            </Card>

            <Card sx={{ bgcolor: colors.primary[500] }}>
              <CardContent>
                <Typography variant="body2" sx={{ color: colors.grey[200] }}>
                  Supprimer toutes vos données
                </Typography>
                <Button
                  variant="contained"
                  size="small"
                  color="error"
                  sx={{ mt: 1, backgroundColor: colors.redAccent[500] }}
                  onClick={() => alert("Cette action est irréversible")}
                >
                  Supprimer
                </Button>
              </CardContent>
            </Card>
          </Paper>
        </Grid>
      </Grid>

      {/* Save Button */}
      <Box display="flex" justifyContent="flex-end" mt={3}>
        <Button
          variant="contained"
          onClick={handleSaveSettings}
          sx={{ backgroundColor: colors.greenAccent[500], px: 4, py: 1, '&:hover': { backgroundColor: colors.greenAccent[600] } }}
        >
          Enregistrer les paramètres
        </Button>
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Settings;