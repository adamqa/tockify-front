import { Box, Typography, useTheme, Chip, IconButton, Tooltip, Button, CircularProgress, Snackbar, Alert } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { tokens } from "../../theme";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import InventoryOutlinedIcon from "@mui/icons-material/InventoryOutlined";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import WarningOutlinedIcon from "@mui/icons-material/WarningOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import Header from "../../components/Header";
import api from "../../data/api";

const Articles = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const navigate = useNavigate(); 
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRows, setSelectedRows] = useState([]);
  const [deleting, setDeleting] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      const response = await api.get('articles/');
      
      if (Array.isArray(response.data)) {
        setArticles(response.data);
        setError(null);
        console.log('Articles loaded:', response.data.length);
      } else if (response.data.results && Array.isArray(response.data.results)) {
        setArticles(response.data.results);
        setError(null);
        console.log('Articles loaded:', response.data.results.length);
      } else {
        console.error('Unexpected response format:', response.data);
        setError('Invalid data format received from server');
      }
    } catch (err) {
      console.error('Error fetching articles:', err);
      setError(err.response?.data?.detail || err.message || 'Failed to load articles');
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

  const handleEdit = (article) => {
    navigate(`/articles/edit/${article.id_article}`);
  };

  const handleDeleteSelected = async () => {
    if (selectedRows.length === 0) return;
    
    const confirmDelete = window.confirm(`Êtes-vous sûr de vouloir supprimer ${selectedRows.length} article(s) ?`);
    if (!confirmDelete) return;
    
    setDeleting(true);
    try {
      for (const id of selectedRows) {
        await api.delete(`articles/${id}/`);
      }
      showSnackbar(`${selectedRows.length} article(s) supprimé(s) avec succès`, 'success');
      setSelectedRows([]);
      fetchArticles();
    } catch (error) {
      console.error('Error deleting articles:', error);
      showSnackbar('Erreur lors de la suppression', 'error');
    } finally {
      setDeleting(false);
    }
  };

  // Log when selection changes
  const handleSelectionChange = (newSelection) => {
    console.log('Selection changed:', newSelection);
    setSelectedRows(newSelection);
  };

  const getStockStatusColor = (status) => {
    if (status === 'disponible') return colors.greenAccent[500];
    if (status === 'bloqué') return colors.redAccent[500];
    if (status === 'en contrôle') return colors.blueAccent[500];
    if (status === 'réservé') return colors.orangeAccent[500];
    return colors.grey[400];
  };

  const getStockStatusIcon = (status) => {
    if (status === 'disponible') return <CheckCircleOutlinedIcon />;
    if (status === 'bloqué') return <BlockOutlinedIcon />;
    if (status === 'en contrôle') return <WarningOutlinedIcon />;
    if (status === 'réservé') return <InventoryOutlinedIcon />;
    return null;
  };

  const getAlertStatus = (article) => {
    const quantity = article.quantite_stock || article.quantite_stock_actuel || 0;
    const seuil = article.seuil_securite || 0;
    
    if (quantity <= 0) return { label: 'Rupture', color: 'error' };
    if (quantity <= seuil) return { label: 'Stock Critique', color: 'warning' };
    return { label: 'Stock OK', color: 'success' };
  };

  const getAvailableCount = () => {
    return articles.filter(a => a.statut === 'disponible').length;
  };

  const getCriticalCount = () => {
    return articles.filter(a => {
      const quantity = a.quantite_stock || a.quantite_stock_actuel || 0;
      const seuil = a.seuil_securite || 0;
      return quantity <= seuil && quantity > 0;
    }).length;
  };

  const getRuptureCount = () => {
    return articles.filter(a => {
      const quantity = a.quantite_stock || a.quantite_stock_actuel || 0;
      return quantity <= 0;
    }).length;
  };

  const getClassACount = () => {
    return articles.filter(a => a.classe_abc === 'A').length;
  };

  const columns = [
    { 
      field: "id_article", 
      headerName: "ID", 
      width: 70,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "nom_article",
      headerName: "Nom de l'Article",
      flex: 1.5,
      cellClassName: "name-column--cell",
      renderCell: ({ row }) => (
        <Box>
          <Typography variant="body2" fontWeight="bold" sx={{ color: colors.grey[100] }}>
            {row.nom_article || 'N/A'}
          </Typography>
          {row.description && (
            <Typography variant="caption" sx={{ color: colors.grey[200] }}>
              {row.description}
            </Typography>
          )}
        </Box>
      ),
    },
    {
      field: "famille",
      headerName: "Famille",
      flex: 0.8,
      renderCell: ({ row }) => (
        <Chip
          icon={<CategoryOutlinedIcon />}
          label={row.famille || 'N/A'}
          size="small"
          sx={{
            backgroundColor: colors.blueAccent[500],
            color: "#ffffff",
          }}
        />
      ),
    },
    {
      field: "quantite_stock",
      headerName: "Quantité Stock",
      type: "number",
      flex: 0.8,
      headerAlign: "left",
      align: "left",
      renderCell: ({ row }) => {
        const quantity = row.quantite_stock || row.quantite_stock_actuel || 0;
        return (
          <Typography fontWeight="bold" sx={{ color: colors.greenAccent[500] }}>
            {quantity} {row.unite_mesure || ''}
          </Typography>
        );
      },
    },
    {
      field: "prix_unitaire",
      headerName: "Prix Unitaire",
      flex: 0.8,
      renderCell: ({ row }) => (
        <Typography sx={{ color: colors.grey[100] }}>
          {parseFloat(row.prix_unitaire || 0).toLocaleString()} DH
        </Typography>
      ),
    },
    {
      field: "valeur_stock",
      headerName: "Valeur Stock",
      flex: 0.8,
      renderCell: ({ row }) => {
        const value = row.valeur_stock || row.valeur_stock_actuel || 0;
        return (
          <Typography fontWeight="bold" sx={{ color: colors.blueAccent[500] }}>
            {value.toLocaleString()} DH
          </Typography>
        );
      },
    },
    {
      field: "statut_stock",
      headerName: "Statut Stock",
      flex: 0.9,
      renderCell: ({ row }) => {
        const alertStatus = getAlertStatus(row);
        return (
          <Chip
            label={alertStatus.label}
            color={alertStatus.color}
            size="small"
            icon={alertStatus.label === 'Stock OK' ? <CheckCircleOutlinedIcon /> : <WarningOutlinedIcon />}
          />
        );
      },
    },
    {
      field: "statut",
      headerName: "Statut Article",
      flex: 0.9,
      renderCell: ({ row }) => (
        <Chip
          icon={getStockStatusIcon(row.statut)}
          label={row.statut || 'N/A'}
          size="small"
          sx={{
            backgroundColor: getStockStatusColor(row.statut),
            color: "#ffffff",
            '& .MuiChip-icon': { color: "#ffffff" }
          }}
        />
      ),
    },
    {
      field: "classe_abc",
      headerName: "Classe ABC",
      flex: 0.6,
      headerAlign: "center",
      align: "center",
      renderCell: ({ row }) => {
        let bgColor;
        if (row.classe_abc === 'A') bgColor = colors.redAccent[500];
        else if (row.classe_abc === 'B') bgColor = colors.orangeAccent[500];
        else bgColor = colors.greenAccent[500];
        
        return (
          <Box
            sx={{
              backgroundColor: bgColor,
              borderRadius: "50%",
              width: 35,
              height: 35,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: "bold",
              fontSize: "16px",
              color: "#ffffff",
            }}
          >
            {row.classe_abc || 'C'}
          </Box>
        );
      },
    },
    {
      field: "date_peremption",
      headerName: "Date Péremption",
      flex: 0.9,
      renderCell: ({ row }) => {
        if (!row.date_peremption) return <Typography sx={{ color: colors.grey[200] }}>N/A</Typography>;
        const today = new Date();
        const expiry = new Date(row.date_peremption);
        const daysLeft = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
        const isExpiring = daysLeft <= 30 && daysLeft > 0;
        const isExpired = daysLeft <= 0;
        
        let textColor = colors.grey[100];
        if (isExpired) textColor = colors.redAccent[500];
        else if (isExpiring) textColor = colors.orangeAccent[500];
        
        return (
          <Typography
            sx={{
              color: textColor,
              fontWeight: isExpired || isExpiring ? "bold" : "normal",
            }}
          >
            {row.date_peremption}
            {isExpiring && daysLeft > 0 && ` (${daysLeft}j)`}
            {isExpired && " (Expiré)"}
          </Typography>
        );
      },
    },
    {
      field: "seuil_securite",
      headerName: "Seuil Securité",
      type: "number",
      flex: 0.7,
      renderCell: ({ row }) => (
        <Typography sx={{ color: colors.grey[100] }}>
          {row.seuil_securite || 0} {row.unite_mesure || ''}
        </Typography>
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      flex: 0.7,
      sortable: false,
      renderCell: ({ row }) => (
        <Box>
          <Tooltip title="Voir détails">
            <IconButton 
              size="small" 
              onClick={() => navigate(`/articles/${row.id_article}`)} 
              sx={{ color: colors.blueAccent[500] }}
            >
              <VisibilityOutlinedIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Modifier">
            <IconButton 
              size="small" 
              onClick={() => handleEdit(row)} 
              sx={{ color: colors.greenAccent[500] }}
            >
              <EditOutlinedIcon />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  if (loading) {
    return (
      <Box m="20px" display="flex" justifyContent="center" alignItems="center" height="75vh">
        <CircularProgress />
        <Typography variant="h5" sx={{ ml: 2, color: colors.grey[100] }}>Chargement des articles...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box m="20px" display="flex" justifyContent="center" alignItems="center" height="75vh" flexDirection="column">
        <Typography variant="h5" color="error">{error}</Typography>
        <Button 
          variant="contained" 
          onClick={fetchArticles} 
          sx={{ mt: 2 }}
        >
          Réessayer
        </Button>
      </Box>
    );
  }

  return (
    <Box m="20px">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb="20px">
        <Header 
          title="GESTION DES ARTICLES" 
          subtitle={`${articles.length} articles au total`} 
        />
        <Box display="flex" gap={2}>
          <Tooltip title="Rafraîchir">
            <IconButton onClick={fetchArticles}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/articles/new')}
            sx={{ backgroundColor: colors.greenAccent[500], '&:hover': { backgroundColor: colors.greenAccent[600] } }}
          >
            Nouvel Article
          </Button>
          {selectedRows.length > 0 && (
            <Button
              variant="contained"
              startIcon={<DeleteIcon />}
              onClick={handleDeleteSelected}
              disabled={deleting}
              sx={{ backgroundColor: colors.redAccent[500], '&:hover': { backgroundColor: colors.redAccent[600] } }}
            >
              Supprimer ({selectedRows.length})
            </Button>
          )}
        </Box>
      </Box>
      
      {/* Summary Cards */}
      <Box display="flex" gap="20px" mb="30px" flexWrap="wrap">
        <Box
          sx={{ backgroundColor: colors.primary[400], p: "15px 20px", borderRadius: "8px", flex: 1, minWidth: "150px" }}
        >
          <Typography variant="h6" sx={{ color: colors.greenAccent[500] }}>
            {getAvailableCount()}
          </Typography>
          <Typography variant="body2" sx={{ color: colors.grey[100] }}>Articles Disponibles</Typography>
        </Box>
        <Box
          sx={{ backgroundColor: colors.primary[400], p: "15px 20px", borderRadius: "8px", flex: 1, minWidth: "150px" }}
        >
          <Typography variant="h6" sx={{ color: colors.orangeAccent[500] }}>
            {getCriticalCount()}
          </Typography>
          <Typography variant="body2" sx={{ color: colors.grey[100] }}>Stock Critique</Typography>
        </Box>
        <Box
          sx={{ backgroundColor: colors.primary[400], p: "15px 20px", borderRadius: "8px", flex: 1, minWidth: "150px" }}
        >
          <Typography variant="h6" sx={{ color: colors.redAccent[500] }}>
            {getRuptureCount()}
          </Typography>
          <Typography variant="body2" sx={{ color: colors.grey[100] }}>Rupture de Stock</Typography>
        </Box>
        <Box
          sx={{ backgroundColor: colors.primary[400], p: "15px 20px", borderRadius: "8px", flex: 1, minWidth: "150px" }}
        >
          <Typography variant="h6" sx={{ color: colors.blueAccent[500] }}>
            {getClassACount()}
          </Typography>
          <Typography variant="body2" sx={{ color: colors.grey[100] }}>Articles Classe A</Typography>
        </Box>
      </Box>

      {/* Data Grid */}
      <Box
        height="65vh"
        sx={{
          "& .MuiDataGrid-root": {
            border: "none",
          },
          "& .MuiDataGrid-cell": {
            borderBottom: `1px solid ${colors.primary[500]}`,
            color: colors.grey[100],
          },
          "& .name-column--cell": {
            color: colors.greenAccent[300],
          },
          "& .MuiDataGrid-columnHeaders": {
            backgroundColor: colors.blueAccent[700],
            borderBottom: "none",
            fontSize: "14px",
            fontWeight: "bold",
            color: "#ffffff",
          },
          "& .MuiDataGrid-virtualScroller": {
            backgroundColor: colors.primary[400],
          },
          "& .MuiDataGrid-footerContainer": {
            borderTop: "none",
            backgroundColor: colors.blueAccent[700],
            color: "#ffffff",
          },
          "& .MuiCheckbox-root": {
            color: `${colors.greenAccent[200]} !important`,
          },
          "& .MuiDataGrid-row:hover": {
            backgroundColor: colors.primary[500],
            cursor: "pointer",
          },
        }}
      >
        <DataGrid
          rows={articles}
          getRowId={(row) => row.id_article}
          columns={columns}
          initialState={{
            pagination: { paginationModel: { pageSize: 10 } },
          }}
          pageSizeOptions={[10, 25, 50]}
          checkboxSelection
          disableRowSelectionOnClick
          onRowSelectionModelChange={handleSelectionChange}
        />
      </Box>

      {/* Snackbar */}
      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Articles;