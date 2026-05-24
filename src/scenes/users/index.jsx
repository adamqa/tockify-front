import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  useTheme,
  Paper,
  Button,
  IconButton,
  Tooltip,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Switch,
  FormControlLabel,
  Avatar,
  CircularProgress,
  Snackbar,
  Alert,
  Grid,
  Card,
  CardContent,
} from "@mui/material";
import { tokens } from "../../theme";
import Header from "../../components/Header";
import { DataGrid } from "@mui/x-data-grid";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import BlockIcon from "@mui/icons-material/Block";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import WarehouseIcon from "@mui/icons-material/Warehouse";
import AssignmentIndIcon from "@mui/icons-material/AssignmentInd";
import api from "../../data/api";

const GestionUtilisateurs = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    role: 'magasinier',
    telephone: '',
    password: '',
    password_confirm: '',
    is_active: true,
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);

  useEffect(() => {
    fetchUsers();
    // Récupérer l'ID de l'utilisateur connecté
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    setCurrentUserId(user.id);
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('users/');
      setUsers(response.data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      showSnackbar('Erreur lors du chargement des utilisateurs', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleOpenModal = (user = null) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        username: user.username || '',
        email: user.email || '',
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        role: user.role || 'magasinier',
        telephone: user.telephone || '',
        password: '',
        password_confirm: '',
        is_active: user.is_active !== false,
      });
    } else {
      setEditingUser(null);
      setFormData({
        username: '',
        email: '',
        first_name: '',
        last_name: '',
        role: 'magasinier',
        telephone: '',
        password: '',
        password_confirm: '',
        is_active: true,
      });
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingUser(null);
  };

  const handleInputChange = (e) => {
    const { name, value, checked } = e.target;
    setFormData({
      ...formData,
      [name]: e.target.type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.username) {
      showSnackbar('Le nom d\'utilisateur est requis', 'error');
      return;
    }
    
    if (!editingUser && !formData.password) {
      showSnackbar('Le mot de passe est requis', 'error');
      return;
    }
    
    if (formData.password !== formData.password_confirm) {
      showSnackbar('Les mots de passe ne correspondent pas', 'error');
      return;
    }
    
    try {
      const data = {
        username: formData.username,
        email: formData.email,
        first_name: formData.first_name,
        last_name: formData.last_name,
        role: formData.role,
        telephone: formData.telephone,
        is_active: formData.is_active,
      };
      
      if (!editingUser) {
        data.password = formData.password;
      }
      
      if (editingUser) {
        await api.put(`users/${editingUser.id}/`, data);
        showSnackbar('Utilisateur modifié avec succès');
      } else {
        await api.post('users/', data);
        showSnackbar('Utilisateur créé avec succès');
      }
      
      handleCloseModal();
      fetchUsers();
    } catch (error) {
      console.error('Error saving user:', error);
      const errorMsg = error.response?.data?.username?.[0] || 
                       error.response?.data?.email?.[0] ||
                       error.response?.data?.detail ||
                       'Erreur lors de l\'enregistrement';
      showSnackbar(errorMsg, 'error');
    }
  };

  const handleDeleteClick = (user) => {
    if (user.id === currentUserId) {
      showSnackbar('Vous ne pouvez pas supprimer votre propre compte', 'error');
      return;
    }
    setUserToDelete(user);
    setConfirmDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    try {
      await api.delete(`users/${userToDelete.id}/`);
      showSnackbar('Utilisateur supprimé avec succès');
      fetchUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
      showSnackbar('Erreur lors de la suppression', 'error');
    } finally {
      setConfirmDeleteOpen(false);
      setUserToDelete(null);
    }
  };

  const handleToggleActive = async (user) => {
    if (user.id === currentUserId) {
      showSnackbar('Vous ne pouvez pas désactiver votre propre compte', 'error');
      return;
    }
    
    try {
      await api.put(`users/${user.id}/`, { ...user, is_active: !user.is_active });
      showSnackbar(`Utilisateur ${user.is_active ? 'désactivé' : 'activé'} avec succès`);
      fetchUsers();
    } catch (error) {
      console.error('Error toggling user status:', error);
      showSnackbar('Erreur lors du changement de statut', 'error');
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'Responsable_magasin':
        return colors.redAccent[500];
      case 'Responsable_Audit':
        return colors.orangeAccent[500];
      case 'magasinier':
        return colors.blueAccent[500];
      default:
        return colors.grey[500];
    }
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case 'Responsable_magasin':
        return 'Responsable Magasin';
      case 'Responsable_Audit':
        return 'Responsable Audit';
      case 'magasinier':
        return 'Magasinier';
      default:
        return role;
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'Responsable_magasin':
        return <AdminPanelSettingsIcon fontSize="small" />;
      case 'Responsable_Audit':
        return <AssignmentIndIcon fontSize="small" />;
      case 'magasinier':
        return <WarehouseIcon fontSize="small" />;
      default:
        return <PersonAddIcon fontSize="small" />;
    }
  };

  const columns = [
    { 
      field: "username", 
      headerName: "UTILISATEUR", 
      width: 150,
      renderCell: ({ row }) => (
        <Box display="flex" alignItems="center" gap={1}>
          <Avatar sx={{ width: 32, height: 32, bgcolor: getRoleColor(row.role) }}>
            {row.username?.charAt(0).toUpperCase()}
          </Avatar>
          <Box>
            <Typography variant="body2" fontWeight="bold">{row.username}</Typography>
            <Typography variant="caption" sx={{ color: colors.grey[300] }}>
              {row.first_name} {row.last_name}
            </Typography>
          </Box>
        </Box>
      )
    },
    { 
      field: "email", 
      headerName: "EMAIL", 
      width: 200,
      renderCell: ({ value }) => (
        <Typography variant="body2">{value || '-'}</Typography>
      )
    },
    { 
      field: "role", 
      headerName: "RÔLE", 
      width: 180,
      renderCell: ({ row, value }) => (
        <Chip 
          icon={getRoleIcon(value)}
          label={getRoleLabel(value)} 
          size="small"
          sx={{ 
            bgcolor: getRoleColor(value), 
            color: '#fff',
            fontWeight: 'bold',
            '& .MuiChip-icon': { color: '#fff' }
          }}
        />
      )
    },
    { 
      field: "telephone", 
      headerName: "TÉLÉPHONE", 
      width: 130,
      renderCell: ({ value }) => (
        <Typography variant="body2">{value || '-'}</Typography>
      )
    },
    { 
      field: "is_active", 
      headerName: "STATUT", 
      width: 120,
      renderCell: ({ row, value }) => (
        <Chip 
          icon={value ? <CheckCircleIcon /> : <BlockIcon />}
          label={value ? "Actif" : "Inactif"} 
          size="small"
          sx={{ 
            bgcolor: value ? colors.greenAccent[500] : colors.redAccent[500], 
            color: '#fff',
            '& .MuiChip-icon': { color: '#fff' }
          }}
        />
      )
    },
    { 
      field: "date_joined", 
      headerName: "DATE INSCRIPTION", 
      width: 130,
      renderCell: ({ value }) => (
        <Typography variant="body2">
          {value ? new Date(value).toLocaleDateString('fr-FR') : '-'}
        </Typography>
      )
    },
    {
      field: "actions",
      headerName: "ACTIONS",
      width: 150,
      sortable: false,
      renderCell: ({ row }) => (
        <Box display="flex" gap={1}>
          <Tooltip title="Modifier">
            <IconButton 
              size="small" 
              onClick={() => handleOpenModal(row)} 
              sx={{ color: colors.blueAccent[500] }}
            >
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title={row.is_active ? "Désactiver" : "Activer"}>
            <IconButton 
              size="small" 
              onClick={() => handleToggleActive(row)} 
              sx={{ color: row.is_active ? colors.orangeAccent[500] : colors.greenAccent[500] }}
            >
              {row.is_active ? <BlockIcon fontSize="small" /> : <CheckCircleIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
          <Tooltip title="Supprimer">
            <IconButton 
              size="small" 
              onClick={() => handleDeleteClick(row)} 
              sx={{ color: colors.redAccent[500] }}
              disabled={row.id === currentUserId}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  // Statistiques
  const totalUsers = users.length;
  const activeUsers = users.filter(u => u.is_active).length;
  const responsableCount = users.filter(u => u.role === 'Responsable_magasin').length;
  const auditCount = users.filter(u => u.role === 'Responsable_Audit').length;
  const magasinierCount = users.filter(u => u.role === 'magasinier').length;

  if (loading) {
    return (
      <Box m="20px" display="flex" justifyContent="center" alignItems="center" height="75vh">
        <CircularProgress />
        <Typography variant="h5" sx={{ ml: 2, color: colors.grey[100] }}>
          Chargement des utilisateurs...
        </Typography>
      </Box>
    );
  }

  return (
    <Box m="20px">
      <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" mb="20px">
        <Header 
          title="GESTION DES UTILISATEURS" 
          subtitle="Gérer les comptes utilisateurs et leurs permissions" 
        />
        <Box display="flex" gap={2}>
          <Tooltip title="Rafraîchir">
            <IconButton onClick={fetchUsers} sx={{ color: colors.grey[100] }}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenModal()}
            sx={{ backgroundColor: colors.greenAccent[500], '&:hover': { backgroundColor: colors.greenAccent[600] } }}
          >
            Nouvel Utilisateur
          </Button>
        </Box>
      </Box>

      {/* Cartes de statistiques */}
      <Grid container spacing={3} mb="30px">
        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ bgcolor: colors.primary[400], textAlign: 'center' }}>
            <CardContent>
              <Typography variant="h3" sx={{ color: colors.blueAccent[500] }}>{totalUsers}</Typography>
              <Typography variant="body2" sx={{ color: colors.grey[100] }}>Total</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ bgcolor: colors.primary[400], textAlign: 'center' }}>
            <CardContent>
              <Typography variant="h3" sx={{ color: colors.greenAccent[500] }}>{activeUsers}</Typography>
              <Typography variant="body2" sx={{ color: colors.grey[100] }}>Actifs</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ bgcolor: colors.primary[400], textAlign: 'center' }}>
            <CardContent>
              <Typography variant="h3" sx={{ color: colors.redAccent[500] }}>{responsableCount}</Typography>
              <Typography variant="body2" sx={{ color: colors.grey[100] }}>Responsables</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ bgcolor: colors.primary[400], textAlign: 'center' }}>
            <CardContent>
              <Typography variant="h3" sx={{ color: colors.orangeAccent[500] }}>{auditCount}</Typography>
              <Typography variant="body2" sx={{ color: colors.grey[100] }}>Auditeurs</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ bgcolor: colors.primary[400], textAlign: 'center' }}>
            <CardContent>
              <Typography variant="h3" sx={{ color: colors.blueAccent[500] }}>{magasinierCount}</Typography>
              <Typography variant="body2" sx={{ color: colors.grey[100] }}>Magasiniers</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tableau des utilisateurs */}
      <Paper sx={{ height: '60vh', width: '100%', bgcolor: colors.primary[400] }}>
        <DataGrid
          rows={users}
          getRowId={(row) => row.id}
          columns={columns}
          pageSizeOptions={[10, 25, 50]}
          initialState={{
            pagination: { paginationModel: { pageSize: 25 } },
            sorting: { sortModel: [{ field: 'date_joined', sort: 'desc' }] },
          }}
          sx={{
            border: 'none',
            '& .MuiDataGrid-cell': { 
              borderBottom: `1px solid ${colors.primary[500]}`, 
              color: colors.grey[100]
            },
            '& .MuiDataGrid-columnHeaders': { 
              backgroundColor: colors.blueAccent[700], 
              color: '#ffffff'
            },
            '& .MuiDataGrid-virtualScroller': { backgroundColor: colors.primary[400] },
            '& .MuiDataGrid-footerContainer': { backgroundColor: colors.blueAccent[700] },
          }}
        />
      </Paper>

      {/* Modal d'ajout/modification */}
      <Dialog open={modalOpen} onClose={handleCloseModal} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: colors.primary[400], color: colors.grey[100] }}>
          {editingUser ? 'Modifier l\'utilisateur' : 'Ajouter un utilisateur'}
        </DialogTitle>
        <DialogContent sx={{ bgcolor: colors.primary[400] }}>
          <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              fullWidth
              label="Nom d'utilisateur"
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              required
              sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
            />
            
            <TextField
              fullWidth
              type="email"
              label="Email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
            />
            
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Prénom"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleInputChange}
                  sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Nom"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleInputChange}
                  sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                />
              </Grid>
            </Grid>
            
            <FormControl fullWidth>
              <InputLabel sx={{ color: colors.grey[200] }}>Rôle</InputLabel>
              <Select
                name="role"
                value={formData.role}
                onChange={handleInputChange}
                label="Rôle"
                sx={{ color: colors.grey[100] }}
              >
                <MenuItem value="magasinier">Magasinier</MenuItem>
                <MenuItem value="Responsable_magasin">Responsable Magasin</MenuItem>
                <MenuItem value="Responsable_Audit">Responsable Audit</MenuItem>
              </Select>
            </FormControl>
            
            <TextField
              fullWidth
              label="Téléphone"
              name="telephone"
              value={formData.telephone}
              onChange={handleInputChange}
              sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
            />
            
            {!editingUser && (
              <>
                <TextField
                  fullWidth
                  type="password"
                  label="Mot de passe"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                />
                <TextField
                  fullWidth
                  type="password"
                  label="Confirmer le mot de passe"
                  name="password_confirm"
                  value={formData.password_confirm}
                  onChange={handleInputChange}
                  required
                  sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                />
              </>
            )}
            
            <FormControlLabel
              control={
                <Switch
                  name="is_active"
                  checked={formData.is_active}
                  onChange={handleInputChange}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: colors.greenAccent[500] } }}
                />
              }
              label={formData.is_active ? "Compte actif" : "Compte inactif"}
              sx={{ color: colors.grey[100] }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ bgcolor: colors.primary[400] }}>
          <Button onClick={handleCloseModal} sx={{ color: colors.grey[100] }}>Annuler</Button>
          <Button 
            variant="contained" 
            onClick={handleSubmit} 
            sx={{ backgroundColor: colors.greenAccent[500], '&:hover': { backgroundColor: colors.greenAccent[600] } }}
          >
            {editingUser ? 'Mettre à jour' : 'Créer'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal de confirmation suppression */}
      <Dialog open={confirmDeleteOpen} onClose={() => setConfirmDeleteOpen(false)}>
        <DialogTitle sx={{ bgcolor: colors.primary[400], color: colors.grey[100] }}>
          Confirmer la suppression
        </DialogTitle>
        <DialogContent sx={{ bgcolor: colors.primary[400] }}>
          <Typography sx={{ color: colors.grey[100] }}>
            Êtes-vous sûr de vouloir supprimer l'utilisateur <strong>{userToDelete?.username}</strong> ?
            Cette action est irréversible.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ bgcolor: colors.primary[400] }}>
          <Button onClick={() => setConfirmDeleteOpen(false)} sx={{ color: colors.grey[100] }}>Annuler</Button>
          <Button onClick={handleConfirmDelete} sx={{ color: colors.redAccent[500] }}>Supprimer</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
};

export default GestionUtilisateurs;