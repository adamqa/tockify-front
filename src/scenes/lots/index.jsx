import { Box, Button, Typography, useTheme, IconButton, Tooltip, Modal, TextField, MenuItem, Alert, Snackbar, Chip, Grid, Paper, CircularProgress } from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { tokens } from "../../theme";
import { useEffect, useState } from "react";
import Header from "../../components/Header";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import InventoryIcon from "@mui/icons-material/Inventory";
import EventBusyOutlinedIcon from '@mui/icons-material/EventBusyOutlined';
import ProductionQuantityLimitsOutlinedIcon from '@mui/icons-material/ProductionQuantityLimitsOutlined';
import WarehouseOutlinedIcon from '@mui/icons-material/WarehouseOutlined';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import api from "../../data/api";

const modalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 500,
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
  borderRadius: 2,
};

const Lots = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [lots, setLots] = useState([]);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLot, setEditingLot] = useState(null);
  const [formData, setFormData] = useState({
    id_article: '',
    quantite_lot: '',
    cout_unitaire: '',
    date_peremption: '',
    date_entree: new Date().toISOString().split('T')[0],
    proche: '1',
    statut: 'disponible'
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchLots();
    fetchArticles();
  }, []);

  const fetchLots = async () => {
    try {
      setLoading(true);
      const response = await api.get('lots/');
      const lotsData = Array.isArray(response.data) ? response.data : (response.data.results || []);
      setLots(lotsData);
    } catch (error) {
      console.error('Error fetching lots:', error);
      showSnackbar('Failed to load lots', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchArticles = async () => {
    try {
      const response = await api.get('articles/');
      const articlesData = Array.isArray(response.data) ? response.data : (response.data.results || []);
      setArticles(articlesData);
    } catch (error) {
      console.error('Error fetching articles:', error);
    }
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleOpenModal = (lot = null) => {
    if (lot) {
      setEditingLot(lot);
      setFormData({
        id_article: lot.id_article?.id_article || lot.id_article,
        quantite_lot: lot.quantite_lot,
        cout_unitaire: lot.cout_unitaire,
        date_peremption: lot.date_peremption,
        date_entree: lot.date_entree,
        proche: lot.proche?.toString() || '1',
        statut: lot.statut
      });
    } else {
      setEditingLot(null);
      setFormData({
        id_article: '',
        quantite_lot: '',
        cout_unitaire: '',
        date_peremption: '',
        date_entree: new Date().toISOString().split('T')[0],
        proche: '1',
        statut: 'disponible'
      });
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingLot(null);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const lotData = {
        id_article: formData.id_article,
        quantite_lot: parseInt(formData.quantite_lot),
        cout_unitaire: parseFloat(formData.cout_unitaire),
        date_peremption: formData.date_peremption,
        date_entree: formData.date_entree,
        proche: parseInt(formData.proche),
        statut: formData.statut
      };

      if (editingLot) {
        await api.put(`lots/${editingLot.id_lot}/`, lotData);
        showSnackbar('Lot updated successfully');
      } else {
        await api.post('lots/', lotData);
        showSnackbar('Lot created successfully');
      }
      handleCloseModal();
      fetchLots();
    } catch (error) {
      console.error('Error saving lot:', error);
      showSnackbar(error.response?.data?.message || 'Error saving lot', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this lot?')) {
      try {
        await api.delete(`lots/${id}/`);
        showSnackbar('Lot deleted successfully');
        fetchLots();
      } catch (error) {
        console.error('Error deleting lot:', error);
        showSnackbar('Error deleting lot', 'error');
      }
    }
  };

  const getArticleName = (articleId) => {
    const article = articles.find(a => a.id_article === articleId);
    return article ? article.nom_article : 'Unknown';
  };

  const getExpiryColor = (datePeremption) => {
    const today = new Date();
    const expiry = new Date(datePeremption);
    const daysLeft = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
    if (daysLeft <= 0) return colors.redAccent[500];
    if (daysLeft <= 30) return colors.orangeAccent[500];
    return colors.grey[100];
  };

  const getStatusColor = (statut) => {
    switch(statut) {
      case 'disponible': return colors.greenAccent[500];
      case 'bloqué': return colors.redAccent[500];
      case 'réservé': return colors.orangeAccent[500];
      case 'en contrôle': return colors.blueAccent[500];
      default: return colors.grey[500];
    }
  };

  const columns = [
    { field: "id_lot", headerName: "Lot ID", width: 80 },
    { 
      field: "article", 
      headerName: "Article", 
      flex: 1,
      renderCell: ({ row }) => {
        const articleId = row.id_article?.id_article || row.id_article;
        return (
          <Typography fontWeight="bold" sx={{ color: colors.grey[100] }}>
            {getArticleName(articleId)}
          </Typography>
        );
      }
    },
    { 
      field: "quantite_lot", 
      headerName: "Quantity", 
      type: "number", 
      width: 100,
      renderCell: ({ row }) => (
        <Typography sx={{ color: colors.greenAccent[500], fontWeight: "bold" }}>
          {row.quantite_lot}
        </Typography>
      )
    },
    { 
      field: "quantite_restante", 
      headerName: "Remaining", 
      type: "number", 
      width: 100,
      renderCell: ({ row }) => (
        <Typography sx={{ color: colors.grey[100] }}>{row.quantite_restante}</Typography>
      )
    },
    { 
      field: "cout_unitaire", 
      headerName: "Unit Cost", 
      width: 100,
      renderCell: ({ row }) => (
        <Typography sx={{ color: colors.grey[100] }}>{parseFloat(row.cout_unitaire || 0).toLocaleString()} DH</Typography>
      )
    },
    { 
      field: "date_peremption", 
      headerName: "Expiry Date", 
      width: 110,
      renderCell: ({ row }) => (
        <Typography sx={{ color: getExpiryColor(row.date_peremption), fontWeight: getExpiryColor(row.date_peremption) !== colors.grey[100] ? "bold" : "normal" }}>
          {row.date_peremption}
        </Typography>
      )
    },
    { 
      field: "statut", 
      headerName: "Status", 
      width: 110,
      renderCell: ({ row }) => (
        <Chip 
          label={row.statut} 
          size="small"
          sx={{
            bgcolor: getStatusColor(row.statut),
            color: '#ffffff'
          }}
        />
      )
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 100,
      sortable: false,
      renderCell: ({ row }) => (
        <Box>
          <Tooltip title="Edit">
            <IconButton size="small" onClick={() => handleOpenModal(row)} sx={{ color: colors.blueAccent[500] }}>
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton size="small" onClick={() => handleDelete(row.id_lot)} sx={{ color: colors.redAccent[500] }}>
              <DeleteIcon />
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
        <Typography variant="h5" sx={{ ml: 2, color: colors.grey[100] }}>Loading lots...</Typography>
      </Box>
    );
  }

  return (
    <Box m="20px">
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Header title="GESTION DES LOTS" subtitle="Manage inventory lots" />
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenModal()}
          sx={{
            backgroundColor: colors.greenAccent[500],
            '&:hover': { backgroundColor: colors.greenAccent[600] },
            color: "#ffffff"
          }}
        >
          Add Lot
        </Button>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} mb="30px">
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, bgcolor: colors.primary[400], textAlign: 'center' }}>
            <WarehouseOutlinedIcon sx={{ fontSize: 40, color: colors.blueAccent[500] }} />
            <Typography variant="h3" sx={{ color: colors.grey[100] }}>{lots.length}</Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100] }}>Total Lots</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, bgcolor: colors.primary[400], textAlign: 'center' }}>
            <CheckCircleOutlineOutlinedIcon sx={{ fontSize: 40, color: colors.greenAccent[500] }} />
            <Typography variant="h3" sx={{ color: colors.greenAccent[500] }}>
              {lots.filter(l => l.statut === 'disponible').length}
            </Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100] }}>Available Lots</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, bgcolor: colors.primary[400], textAlign: 'center' }}>
            <ProductionQuantityLimitsOutlinedIcon sx={{ fontSize: 40, color: colors.redAccent[500] }} />
            <Typography variant="h3" sx={{ color: colors.redAccent[500] }}>
              {lots.filter(l => l.quantite_restante <= 0).length}
            </Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100] }}>Empty Lots</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, bgcolor: colors.primary[400], textAlign: 'center' }}>
            <EventBusyOutlinedIcon sx={{ fontSize: 40, color: colors.orangeAccent[500] }} />
            <Typography variant="h3" sx={{ color: colors.orangeAccent[500] }}>
              {lots.filter(l => {
                const expiry = new Date(l.date_peremption);
                const daysLeft = Math.ceil((expiry - new Date()) / (1000 * 60 * 60 * 24));
                return daysLeft <= 30 && daysLeft > 0;
              }).length}
            </Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100] }}>Expiring Soon</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Data Grid */}
      <Box
        height="60vh"
        sx={{
          "& .MuiDataGrid-root": { border: "none" },
          "& .MuiDataGrid-cell": { borderBottom: `1px solid ${colors.primary[500]}`, color: colors.grey[100] },
          "& .MuiDataGrid-columnHeaders": {
            backgroundColor: colors.blueAccent[700],
            borderBottom: "none",
            color: "#ffffff",
          },
          "& .MuiDataGrid-virtualScroller": { backgroundColor: colors.primary[400] },
          "& .MuiDataGrid-footerContainer": {
            borderTop: "none",
            backgroundColor: colors.blueAccent[700],
            color: "#ffffff",
          },
          "& .MuiCheckbox-root": { color: `${colors.greenAccent[200]} !important` },
        }}
      >
        <DataGrid
          rows={lots}
          getRowId={(row) => row.id_lot}
          columns={columns}
          loading={loading}
          slots={{ toolbar: GridToolbar }}
          slotProps={{ toolbar: { showQuickFilter: true } }}
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
        />
      </Box>

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={handleCloseModal}>
        <Box sx={{ ...modalStyle, bgcolor: colors.primary[400] }}>
          <Typography variant="h5" mb={2} sx={{ color: colors.grey[100] }}>
            {editingLot ? 'Edit Lot' : 'Add New Lot'}
          </Typography>
          <form onSubmit={handleSubmit}>
            <TextField
              select
              fullWidth
              label="Article"
              name="id_article"
              value={formData.id_article}
              onChange={handleInputChange}
              margin="normal"
              required
              SelectProps={{ native: true }}
              sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
            >
              <option value="">Select Article</option>
              {articles.map(article => (
                <option key={article.id_article} value={article.id_article}>
                  {article.nom_article}
                </option>
              ))}
            </TextField>
            
            <TextField
              fullWidth
              label="Quantity"
              name="quantite_lot"
              type="number"
              value={formData.quantite_lot}
              onChange={handleInputChange}
              margin="normal"
              required
              sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
            />
            
            <TextField
              fullWidth
              label="Unit Cost"
              name="cout_unitaire"
              type="number"
              value={formData.cout_unitaire}
              onChange={handleInputChange}
              margin="normal"
              required
              sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
            />
            
            <TextField
              fullWidth
              label="Expiry Date"
              name="date_peremption"
              type="date"
              value={formData.date_peremption}
              onChange={handleInputChange}
              margin="normal"
              InputLabelProps={{ shrink: true }}
              required
              sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
            />
            
            <TextField
              fullWidth
              label="Entry Date"
              name="date_entree"
              type="date"
              value={formData.date_entree}
              onChange={handleInputChange}
              margin="normal"
              InputLabelProps={{ shrink: true }}
              required
              sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
            />
            
            <TextField
              select
              fullWidth
              label="Proche Type"
              name="proche"
              value={formData.proche}
              onChange={handleInputChange}
              margin="normal"
              sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
            >
              <MenuItem value="1">Proche 1 (Capacity: 5)</MenuItem>
              <MenuItem value="20">Proche 20 (Capacity: 50)</MenuItem>
              <MenuItem value="100">Proche 100 (Capacity: 300)</MenuItem>
            </TextField>
            
            <TextField
              select
              fullWidth
              label="Status"
              name="statut"
              value={formData.statut}
              onChange={handleInputChange}
              margin="normal"
              sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
            >
              <MenuItem value="disponible">Disponible</MenuItem>
              <MenuItem value="bloqué">Bloqué</MenuItem>
              <MenuItem value="réservé">Réservé</MenuItem>
              <MenuItem value="en contrôle">En Contrôle</MenuItem>
            </TextField>
            
            <Box display="flex" gap={2} mt={3}>
              <Button type="submit" variant="contained" fullWidth sx={{ backgroundColor: colors.greenAccent[500], '&:hover': { backgroundColor: colors.greenAccent[600] } }}>
                {editingLot ? 'Update' : 'Create'}
              </Button>
              <Button variant="outlined" onClick={handleCloseModal} fullWidth sx={{ color: colors.grey[100], borderColor: colors.grey[400] }}>
                Cancel
              </Button>
            </Box>
          </form>
        </Box>
      </Modal>

      {/* Snackbar for notifications */}
      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Lots;