import { Box, Typography, useTheme, Paper, IconButton, Tooltip, Chip, TextField, MenuItem, Grid, Card, CardContent, Button, Dialog, DialogTitle, DialogContent, DialogActions, CircularProgress, Alert } from "@mui/material";
import { tokens } from "../../theme";
import { useEffect, useState } from "react";
import Header from "../../components/Header";
import { DataGrid } from "@mui/x-data-grid";
import RefreshIcon from "@mui/icons-material/Refresh";
import VisibilityIcon from "@mui/icons-material/Visibility";
import FilterListIcon from "@mui/icons-material/FilterList";
import PersonIcon from "@mui/icons-material/Person";
import api from "../../data/api";

const Tracabilite = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  
  // Vérification du rôle - Autoriser Responsable_magasin ET Responsable_Audit
  const userRole = localStorage.getItem("user_role") || "magasinier";
  const isResponsable = userRole === "Responsable_magasin";
  const isAudit = userRole === "Responsable_Audit";
  const hasAccess = isResponsable || isAudit;
  
  const [actions, setActions] = useState([]);
  const [filteredActions, setFilteredActions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState(null);
  const [error, setError] = useState(null);
  
  // Filtres
  const [filterType, setFilterType] = useState("all");
  const [filterUser, setFilterUser] = useState("");
  const [filterTable, setFilterTable] = useState("");
  const [dateRange, setDateRange] = useState("7");
  
  // Liste des utilisateurs et tables pour les filtres
  const [users, setUsers] = useState([]);
  const [tables, setTables] = useState([]);

  useEffect(() => {
    if (hasAccess) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await api.get('historique-actions/');
      let actionsData = response.data || [];
      
      // 🔥 EXCLURE les actions de connexion/déconnexion
      actionsData = actionsData.filter(action => 
        action.type_action !== 'LOGIN' && 
        action.type_action !== 'LOGOUT'
      );
      
      // Extraire les utilisateurs uniques
      const uniqueUsers = [...new Set(actionsData.map(a => a.utilisateur).filter(Boolean))];
      const uniqueTables = [...new Set(actionsData.map(a => a.table_affectee).filter(Boolean))];
      
      setUsers(uniqueUsers);
      setTables(uniqueTables);
      setActions(actionsData);
      setFilteredActions(actionsData);
      
    } catch (error) {
      console.error('Error fetching actions:', error);
      setError("Impossible de charger l'historique des actions");
      setActions([]);
      setFilteredActions([]);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...actions];
    
    // Filtre par type d'action
    if (filterType !== 'all') {
      filtered = filtered.filter(a => a.type_action === filterType);
    }
    
    // Filtre par utilisateur
    if (filterUser) {
      filtered = filtered.filter(a => a.utilisateur === filterUser);
    }
    
    // Filtre par table
    if (filterTable) {
      filtered = filtered.filter(a => a.table_affectee === filterTable);
    }
    
    // Filtre par date
    if (dateRange && dateRange !== 'all') {
      const daysAgo = parseInt(dateRange);
      if (!isNaN(daysAgo)) {
        const cutoffDate = new Date();
        cutoffDate.setHours(0, 0, 0, 0);
        cutoffDate.setDate(cutoffDate.getDate() - daysAgo);
        
        filtered = filtered.filter(a => {
          const actionDate = new Date(a.date_action);
          actionDate.setHours(0, 0, 0, 0);
          return actionDate >= cutoffDate;
        });
      }
    }
    
    setFilteredActions(filtered);
  };

  const resetFilters = () => {
    setFilterType("all");
    setFilterUser("");
    setFilterTable("");
    setDateRange("7");
    setFilteredActions(actions);
  };

  useEffect(() => {
    if (hasAccess && actions.length > 0) {
      applyFilters();
    }
  }, [filterType, filterUser, filterTable, dateRange, actions]);

  const getActionIcon = (type) => {
    const icons = {
      'CREATE': '📝',
      'UPDATE': '✏️',
      'DELETE': '🗑️',
      'DEPRECIATION': '📉',
      'MOVEMENT': '🔄'
    };
    return icons[type] || '📌';
  };

  const getActionColor = (type) => {
    const colorMap = {
      'CREATE': '#4caf50',
      'UPDATE': '#2196f3',
      'DELETE': '#f44336',
      'DEPRECIATION': '#e91e63',
      'MOVEMENT': '#00bcd4'
    };
    return colorMap[type] || '#757575';
  };

  const columns = [
    { 
      field: "date_action", 
      headerName: "DATE & HEURE", 
      width: 180,
      renderCell: ({ value }) => value ? new Date(value).toLocaleString('fr-FR') : '-'
    },
    { 
      field: "type_action", 
      headerName: "ACTION", 
      width: 130,
      renderCell: ({ row, value }) => (
        <Chip 
          label={value}
          size="small"
          sx={{ 
            bgcolor: getActionColor(value), 
            color: '#fff',
            fontWeight: 'bold',
          }}
        />
      )
    },
    { 
      field: "utilisateur", 
      headerName: "UTILISATEUR", 
      width: 150,
      renderCell: ({ value }) => (
        <Box display="flex" alignItems="center" gap={1}>
          <PersonIcon fontSize="small" sx={{ color: colors.grey[200] }} />
          <Typography variant="body2">{value || 'Système'}</Typography>
        </Box>
      )
    },
    { 
      field: "table_affectee", 
      headerName: "TABLE", 
      width: 150,
      renderCell: ({ value }) => (
        <Chip label={value || '-'} size="small" variant="outlined" />
      )
    },
    { 
      field: "id_entite_affectee", 
      headerName: "ID", 
      width: 80,
      type: "number",
      renderCell: ({ value }) => value || '-'
    },
    { 
      field: "details_simplifies", 
      headerName: "DESCRIPTION", 
      flex: 1,
      renderCell: ({ value }) => (
        <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
          {value || '-'}
        </Typography>
      )
    },
    {
      field: "actions",
      headerName: "",
      width: 60,
      sortable: false,
      renderCell: ({ row }) => (
        <Tooltip title="Voir détails">
          <IconButton 
            size="small" 
            onClick={() => {
              setSelectedAction(row);
              setDetailsModalOpen(true);
            }}
            sx={{ color: colors.blueAccent[500] }}
          >
            <VisibilityIcon />
          </IconButton>
        </Tooltip>
      ),
    },
  ];

  // Composant de statistiques simplifié
  const StatsCards = () => {
    const totalActions = filteredActions.length;
    const createCount = filteredActions.filter(a => a.type_action === 'CREATE').length;
    const updateCount = filteredActions.filter(a => a.type_action === 'UPDATE').length;
    const deleteCount = filteredActions.filter(a => a.type_action === 'DELETE').length;
    
    return (
      <Grid container spacing={3} mb="30px">
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: colors.primary[400], textAlign: 'center' }}>
            <CardContent>
              <Typography variant="h3" sx={{ color: colors.greenAccent[500] }}>
                {totalActions}
              </Typography>
              <Typography variant="body2" sx={{ color: colors.grey[100] }}>
                Actions totales
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: colors.primary[400], textAlign: 'center' }}>
            <CardContent>
              <Typography variant="h3" sx={{ color: colors.blueAccent[500] }}>
                {createCount}
              </Typography>
              <Typography variant="body2" sx={{ color: colors.grey[100] }}>
                Créations
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: colors.primary[400], textAlign: 'center' }}>
            <CardContent>
              <Typography variant="h3" sx={{ color: colors.orangeAccent[500] }}>
                {updateCount}
              </Typography>
              <Typography variant="body2" sx={{ color: colors.grey[100] }}>
                Modifications
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: colors.primary[400], textAlign: 'center' }}>
            <CardContent>
              <Typography variant="h3" sx={{ color: colors.redAccent[500] }}>
                {deleteCount}
              </Typography>
              <Typography variant="body2" sx={{ color: colors.grey[100] }}>
                Suppressions
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  // Vérification d'accès - Message si non autorisé
  if (!hasAccess) {
    return (
      <Box m="20px" display="flex" justifyContent="center" alignItems="center" height="75vh">
        <Alert severity="error" sx={{ maxWidth: 500 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>⛔ Accès non autorisé</Typography>
          <Typography variant="body2">
            Cette page est réservée aux :
            <ul style={{ marginTop: 8, marginBottom: 8, paddingLeft: 20 }}>
              <li>Responsables de magasin</li>
              <li>Responsables d'audit</li>
            </ul>
            Votre rôle actuel : <strong>{userRole}</strong>
          </Typography>
        </Alert>
      </Box>
    );
  }

  if (loading && actions.length === 0) {
    return (
      <Box m="20px" display="flex" justifyContent="center" alignItems="center" height="75vh">
        <CircularProgress />
        <Typography variant="h5" sx={{ ml: 2, color: colors.grey[100] }}>
          Chargement de l'historique...
        </Typography>
      </Box>
    );
  }

  return (
    <Box m="20px">
      <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" mb="20px">
        <Header 
          title="TRACABILITÉ & AUDIT" 
          subtitle="Historique complet de toutes les actions utilisateurs" 
        />
        <Box display="flex" gap={1}>
          <Tooltip title="Rafraîchir">
            <IconButton onClick={fetchData} sx={{ color: colors.grey[100] }}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <StatsCards />

      {/* Filtres */}
      <Paper sx={{ p: 2, mb: 3, bgcolor: colors.primary[400] }}>
        <Box display="flex" gap={2} alignItems="center" flexWrap="wrap">
          <Typography variant="subtitle2" sx={{ color: colors.grey[100] }}>
            Filtrer par:
          </Typography>
          
          <TextField
            select
            size="small"
            label="Type"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            sx={{ minWidth: 140 }}
            SelectProps={{ sx: { color: colors.grey[100] } }}
            InputLabelProps={{ sx: { color: colors.grey[200] } }}
          >
            <MenuItem value="all">Tous</MenuItem>
            <MenuItem value="CREATE">Créations</MenuItem>
            <MenuItem value="UPDATE">Modifications</MenuItem>
            <MenuItem value="DELETE">Suppressions</MenuItem>
          </TextField>
          
          <TextField
            select
            size="small"
            label="Utilisateur"
            value={filterUser}
            onChange={(e) => setFilterUser(e.target.value)}
            sx={{ minWidth: 160 }}
            SelectProps={{ sx: { color: colors.grey[100] } }}
            InputLabelProps={{ sx: { color: colors.grey[200] } }}
          >
            <MenuItem value="">Tous</MenuItem>
            {users.map(user => (
              <MenuItem key={user} value={user}>{user}</MenuItem>
            ))}
          </TextField>
          
          <TextField
            select
            size="small"
            label="Table"
            value={filterTable}
            onChange={(e) => setFilterTable(e.target.value)}
            sx={{ minWidth: 160 }}
            SelectProps={{ sx: { color: colors.grey[100] } }}
            InputLabelProps={{ sx: { color: colors.grey[200] } }}
          >
            <MenuItem value="">Toutes</MenuItem>
            {tables.map(table => (
              <MenuItem key={table} value={table}>{table}</MenuItem>
            ))}
          </TextField>
          
          <TextField
            select
            size="small"
            label="Période"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            sx={{ minWidth: 120 }}
            SelectProps={{ sx: { color: colors.grey[100] } }}
            InputLabelProps={{ sx: { color: colors.grey[200] } }}
          >
            <MenuItem value="1">24h</MenuItem>
            <MenuItem value="7">7 jours</MenuItem>
            <MenuItem value="30">30 jours</MenuItem>
            <MenuItem value="90">90 jours</MenuItem>
            <MenuItem value="365">1 an</MenuItem>
          </TextField>
          
          <Button 
            variant="contained" 
            onClick={applyFilters} 
            startIcon={<FilterListIcon />}
            sx={{ backgroundColor: colors.blueAccent[500] }}
          >
            Appliquer
          </Button>
          
          <Button 
            variant="outlined" 
            onClick={resetFilters}
            sx={{ color: colors.grey[100], borderColor: colors.grey[400] }}
          >
            Réinitialiser
          </Button>
        </Box>
      </Paper>

      {/* Tableau des actions */}
      <Paper sx={{ height: '65vh', width: '100%', bgcolor: colors.primary[400] }}>
        <DataGrid
          rows={filteredActions}
          getRowId={(row, index) => row.id || `row-${index}`}
          columns={columns}
          pageSizeOptions={[10, 25, 50, 100]}
          initialState={{
            pagination: { paginationModel: { pageSize: 25 } },
            sorting: { sortModel: [{ field: 'date_action', sort: 'desc' }] },
          }}
          sx={{
            border: 'none',
            '& .MuiDataGrid-cell': { 
              borderBottom: `1px solid ${colors.primary[400]}`, 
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

      {/* Modal des détails */}
      <Dialog open={detailsModalOpen} onClose={() => setDetailsModalOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: colors.primary[400], color: colors.grey[100] }}>
          <Box display="flex" alignItems="center" gap={1}>
            <span>Détails de l'action</span>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ bgcolor: colors.primary[400] }}>
          {selectedAction && (
            <Box sx={{ mt: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="caption" sx={{ color: colors.grey[200] }}>Date</Typography>
                  <Typography variant="body1" sx={{ color: colors.grey[100] }}>
                    {new Date(selectedAction.date_action).toLocaleString('fr-FR')}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" sx={{ color: colors.grey[200] }}>Type</Typography>
                  <Chip 
                    label={selectedAction.type_action} 
                    size="small" 
                    sx={{ bgcolor: getActionColor(selectedAction.type_action), color: '#fff', mt: 0.5 }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" sx={{ color: colors.grey[200] }}>Utilisateur</Typography>
                  <Typography variant="body1" sx={{ color: colors.grey[100] }}>
                    {selectedAction.utilisateur}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" sx={{ color: colors.grey[200] }}>Table</Typography>
                  <Typography variant="body1" sx={{ color: colors.grey[100] }}>
                    {selectedAction.table_affectee}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="caption" sx={{ color: colors.grey[200] }}>Description</Typography>
                  <Paper sx={{ p: 1.5, bgcolor: colors.primary[500], mt: 0.5 }}>
                    <Typography variant="body2" sx={{ color: colors.grey[100] }}>
                      {selectedAction.details_simplifies || 'Aucun détail'}
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ bgcolor: colors.primary[400] }}>
          <Button onClick={() => setDetailsModalOpen(false)} variant="contained" sx={{ backgroundColor: colors.blueAccent[500] }}>
            Fermer
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Tracabilite;