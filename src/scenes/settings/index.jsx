import React, { useState, useContext, useEffect } from "react";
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
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
  Avatar,
  CircularProgress,
} from "@mui/material";
import { tokens, ColorModeContext } from "../../theme";
import Header from "../../components/Header";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LanguageIcon from "@mui/icons-material/Language";
import SecurityIcon from "@mui/icons-material/Security";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import SaveIcon from "@mui/icons-material/Save";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import api from "../../data/api";

const Settings = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const colorMode = useContext(ColorModeContext);

  // État pour les paramètres
  const [notifications, setNotifications] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [lowStockAlert, setLowStockAlert] = useState(20);
  const [language, setLanguage] = useState("fr");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  
  // État pour le changement de mot de passe
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [passwordData, setPasswordData] = useState({
    old_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  
  // État pour le profil
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [profileData, setProfileData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    telephone: "",
  });
  
  // État pour les notifications
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  useEffect(() => {
    loadSettings();
    fetchUserProfile();
  }, []);

  const loadSettings = () => {
    const savedNotifications = localStorage.getItem("notifications_enabled");
    const savedEmailAlerts = localStorage.getItem("email_alerts");
    const savedThreshold = localStorage.getItem("low_stock_threshold");
    const savedLanguage = localStorage.getItem("language");
    
    if (savedNotifications !== null) setNotifications(savedNotifications === "true");
    if (savedEmailAlerts !== null) setEmailAlerts(savedEmailAlerts === "true");
    if (savedThreshold !== null) setLowStockAlert(parseInt(savedThreshold));
    if (savedLanguage !== null) setLanguage(savedLanguage);
  };

  const fetchUserProfile = async () => {
    try {
      const response = await api.get("auth/profile/");
      setUser(response.data);
      setProfileData({
        first_name: response.data.first_name || "",
        last_name: response.data.last_name || "",
        email: response.data.email || "",
        telephone: response.data.telephone || "",
      });
    } catch (error) {
      console.error("Error fetching profile:", error);
    }
  };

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

  const handlePasswordChange = async () => {
    if (passwordData.new_password !== passwordData.confirm_password) {
      setPasswordError("Les mots de passe ne correspondent pas");
      return;
    }
    
    if (passwordData.new_password.length < 6) {
      setPasswordError("Le mot de passe doit contenir au moins 6 caractères");
      return;
    }
    
    setLoading(true);
    try {
      await api.post("auth/change-password/", {
        old_password: passwordData.old_password,
        new_password: passwordData.new_password,
        confirm_password: passwordData.confirm_password,
      });
      showSnackbar("Mot de passe modifié avec succès");
      setPasswordDialogOpen(false);
      setPasswordData({ old_password: "", new_password: "", confirm_password: "" });
      setPasswordError("");
    } catch (error) {
      console.error("Error changing password:", error);
      setPasswordError(error.response?.data?.old_password || "Erreur lors du changement de mot de passe");
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async () => {
    setLoading(true);
    try {
      await api.put("auth/profile/", profileData);
      showSnackbar("Profil mis à jour avec succès");
      setProfileDialogOpen(false);
      fetchUserProfile();
    } catch (error) {
      console.error("Error updating profile:", error);
      showSnackbar("Erreur lors de la mise à jour du profil", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleLogoutAllDevices = async () => {
    if (window.confirm("Êtes-vous sûr de vouloir vous déconnecter de tous les appareils ?")) {
      try {
        // Appel API pour révoquer tous les tokens (à implémenter)
        localStorage.clear();
        showSnackbar("Déconnexion de tous les appareils effectuée");
        setTimeout(() => {
          window.location.href = "/login";
        }, 1500);
      } catch (error) {
        console.error("Error logging out all devices:", error);
      }
    }
  };

  const handleExportData = async () => {
    try {
      // Simuler un export
      const data = {
        user: user,
        settings: {
          notifications,
          emailAlerts,
          lowStockAlert,
          language,
        },
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `stockify_export_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showSnackbar("Données exportées avec succès");
    } catch (error) {
      showSnackbar("Erreur lors de l'export", "error");
    }
  };

  const getUserInitials = () => {
    if (user) {
      if (user.first_name && user.last_name) {
        return `${user.first_name.charAt(0)}${user.last_name.charAt(0)}`.toUpperCase();
      }
      return user.username?.charAt(0).toUpperCase() || "U";
    }
    return "U";
  };

  return (
    <Box m="20px">
      <Header title="PARAMÈTRES" subtitle="Configuration de l'application" />

      <Grid container spacing={3}>
        {/* Profile Summary Card */}
        <Grid item xs={12}>
          <Paper
            sx={{
              p: 3,
              bgcolor: colors.primary[400],
              borderRadius: 3,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <Box display="flex" alignItems="center" gap={2}>
              <Avatar
                sx={{
                  width: 70,
                  height: 70,
                  bgcolor: colors.blueAccent[500],
                  fontSize: 32,
                }}
              >
                {getUserInitials()}
              </Avatar>
              <Box>
                <Typography variant="h5" sx={{ color: colors.grey[100], fontWeight: "bold" }}>
                  {user?.first_name && user?.last_name 
                    ? `${user.first_name} ${user.last_name}` 
                    : user?.username || "Utilisateur"}
                </Typography>
                <Typography variant="body2" sx={{ color: colors.grey[300] }}>
                  {user?.role === "Responsable_magasin" 
                    ? "Responsable Magasin" 
                    : user?.role === "Responsable_Audit" 
                    ? "Responsable Audit" 
                    : "Magasinier"}
                </Typography>
                <Typography variant="caption" sx={{ color: colors.grey[400] }}>
                  {user?.email}
                </Typography>
              </Box>
            </Box>
            <Button
              variant="outlined"
              startIcon={<PersonIcon />}
              onClick={() => setProfileDialogOpen(true)}
              sx={{ color: colors.grey[100], borderColor: colors.grey[400] }}
            >
              Modifier le profil
            </Button>
          </Paper>
        </Grid>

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
              onClick={() => setPasswordDialogOpen(true)}
              sx={{ mb: 2, color: colors.grey[100], borderColor: colors.grey[400] }}
            >
              Changer le mot de passe
            </Button>

            <Button
              fullWidth
              variant="outlined"
              color="error"
              onClick={handleLogoutAllDevices}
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
                  Exporter vos données (paramètres et préférences)
                </Typography>
                <Button
                  variant="contained"
                  size="small"
                  sx={{ mt: 1, bgcolor: colors.blueAccent[500] }}
                  onClick={handleExportData}
                >
                  Exporter
                </Button>
              </CardContent>
            </Card>

            <Card sx={{ bgcolor: colors.primary[500] }}>
              <CardContent>
                <Typography variant="body2" sx={{ color: colors.grey[200] }}>
                  Réinitialiser tous les paramètres par défaut
                </Typography>
                <Button
                  variant="contained"
                  size="small"
                  color="warning"
                  sx={{ mt: 1, backgroundColor: colors.orangeAccent[500] }}
                  onClick={() => {
                    if (window.confirm("Réinitialiser tous les paramètres ?")) {
                      localStorage.clear();
                      window.location.reload();
                    }
                  }}
                >
                  Réinitialiser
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
          startIcon={<SaveIcon />}
          sx={{ backgroundColor: colors.greenAccent[500], px: 4, py: 1, '&:hover': { backgroundColor: colors.greenAccent[600] } }}
        >
          Enregistrer les paramètres
        </Button>
      </Box>

      {/* Profile Edit Dialog */}
      <Dialog open={profileDialogOpen} onClose={() => setProfileDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: colors.primary[400], color: colors.grey[100] }}>
          Modifier le profil
        </DialogTitle>
        <DialogContent sx={{ bgcolor: colors.primary[400] }}>
          <Box sx={{ mt: 2, display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField
              fullWidth
              label="Prénom"
              name="first_name"
              value={profileData.first_name}
              onChange={(e) => setProfileData({ ...profileData, first_name: e.target.value })}
              sx={{ "& .MuiInputLabel-root": { color: colors.grey[200] }, "& .MuiOutlinedInput-root": { color: colors.grey[100] } }}
            />
            <TextField
              fullWidth
              label="Nom"
              name="last_name"
              value={profileData.last_name}
              onChange={(e) => setProfileData({ ...profileData, last_name: e.target.value })}
              sx={{ "& .MuiInputLabel-root": { color: colors.grey[200] }, "& .MuiOutlinedInput-root": { color: colors.grey[100] } }}
            />
            <TextField
              fullWidth
              type="email"
              label="Email"
              name="email"
              value={profileData.email}
              onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
              sx={{ "& .MuiInputLabel-root": { color: colors.grey[200] }, "& .MuiOutlinedInput-root": { color: colors.grey[100] } }}
            />
            <TextField
              fullWidth
              label="Téléphone"
              name="telephone"
              value={profileData.telephone}
              onChange={(e) => setProfileData({ ...profileData, telephone: e.target.value })}
              sx={{ "& .MuiInputLabel-root": { color: colors.grey[200] }, "& .MuiOutlinedInput-root": { color: colors.grey[100] } }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ bgcolor: colors.primary[400] }}>
          <Button onClick={() => setProfileDialogOpen(false)} sx={{ color: colors.grey[100] }}>Annuler</Button>
          <Button onClick={handleProfileUpdate} variant="contained" sx={{ backgroundColor: colors.greenAccent[500] }} disabled={loading}>
            {loading ? <CircularProgress size={24} /> : "Enregistrer"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Password Change Dialog */}
      <Dialog open={passwordDialogOpen} onClose={() => setPasswordDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: colors.primary[400], color: colors.grey[100] }}>
          Changer le mot de passe
        </DialogTitle>
        <DialogContent sx={{ bgcolor: colors.primary[400] }}>
          <Box sx={{ mt: 2, display: "flex", flexDirection: "column", gap: 2 }}>
            {passwordError && (
              <Alert severity="error" sx={{ mb: 1 }}>{passwordError}</Alert>
            )}
            <TextField
              fullWidth
              type={showPassword ? "text" : "password"}
              label="Ancien mot de passe"
              name="old_password"
              value={passwordData.old_password}
              onChange={(e) => setPasswordData({ ...passwordData, old_password: e.target.value })}
              InputProps={{
                endAdornment: (
                  <IconButton onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                  </IconButton>
                ),
              }}
              sx={{ "& .MuiInputLabel-root": { color: colors.grey[200] }, "& .MuiOutlinedInput-root": { color: colors.grey[100] } }}
            />
            <TextField
              fullWidth
              type={showPassword ? "text" : "password"}
              label="Nouveau mot de passe"
              name="new_password"
              value={passwordData.new_password}
              onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
              helperText="Minimum 6 caractères"
              sx={{ "& .MuiInputLabel-root": { color: colors.grey[200] }, "& .MuiOutlinedInput-root": { color: colors.grey[100] } }}
            />
            <TextField
              fullWidth
              type={showPassword ? "text" : "password"}
              label="Confirmer le mot de passe"
              name="confirm_password"
              value={passwordData.confirm_password}
              onChange={(e) => setPasswordData({ ...passwordData, confirm_password: e.target.value })}
              sx={{ "& .MuiInputLabel-root": { color: colors.grey[200] }, "& .MuiOutlinedInput-root": { color: colors.grey[100] } }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ bgcolor: colors.primary[400] }}>
          <Button onClick={() => setPasswordDialogOpen(false)} sx={{ color: colors.grey[100] }}>Annuler</Button>
          <Button onClick={handlePasswordChange} variant="contained" sx={{ backgroundColor: colors.greenAccent[500] }} disabled={loading}>
            {loading ? <CircularProgress size={24} /> : "Changer"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: "100%" }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Settings;