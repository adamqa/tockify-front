import { Box, Button, TextField, MenuItem, Grid, Paper, Typography, IconButton, Tooltip, Dialog, DialogTitle, DialogContent, DialogActions, Alert, Snackbar, CircularProgress } from "@mui/material";
import { Formik } from "formik";
import * as yup from "yup";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useEffect, useState } from "react";
import { useTheme } from "@mui/material";
import { tokens } from "../../theme";
import Header from "../../components/Header";
import { DataGrid } from "@mui/x-data-grid";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import api from "../../data/api";

const Entree = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const isNonMobile = useMediaQuery("(min-width:600px)");
  const [entrees, setEntrees] = useState([]);
  const [articles, setArticles] = useState([]);
  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntree, setEditingEntree] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [entreesRes, articlesRes, lotsRes] = await Promise.all([
        api.get('entrees/'),
        api.get('articles/'),
        api.get('lots/')
      ]);

      const entreesData = Array.isArray(entreesRes.data) ? entreesRes.data : (entreesRes.data.results || []);
      const articlesData = Array.isArray(articlesRes.data) ? articlesRes.data : (articlesRes.data.results || []);
      const lotsData = Array.isArray(lotsRes.data) ? lotsRes.data : (lotsRes.data.results || []);

      setEntrees(entreesData);
      setArticles(articlesData);
      setLots(lotsData);
    } catch (error) {
      console.error('Error fetching data:', error);
      showSnackbar('Failed to load data', 'error');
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

  const handleOpenModal = (entree = null) => {
    if (entree) {
      setEditingEntree(entree);
    } else {
      setEditingEntree(null);
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingEntree(null);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this stock entry?')) {
      try {
        await api.delete(`entrees/${id}/`);
        showSnackbar('Stock entry deleted successfully');
        fetchData();
      } catch (error) {
        console.error('Error deleting entry:', error);
        showSnackbar('Error deleting stock entry', 'error');
      }
    }
  };

  const getArticleName = (articleId) => {
    const article = articles.find(a => a.id_article === articleId);
    return article ? article.nom_article : 'Unknown';
  };

  const getLotInfo = (lotId) => {
    const lot = lots.find(l => l.id_lot === lotId);
    return lot ? `Lot #${lot.id_lot} - ${lot.quantite_restante} restants` : 'Unknown';
  };

  const getTypeColor = (type) => {
    switch(type) {
      case 'achat': return colors.greenAccent[500];
      case 'transfert': return colors.blueAccent[500];
      case 'retour': return colors.orangeAccent[500];
      default: return colors.grey[100];
    }
  };

  const columns = [
    { field: "id_entree", headerName: "ID", width: 80 },
    { 
      field: "article", 
      headerName: "Article", 
      flex: 1,
      renderCell: ({ row }) => (
        <Typography fontWeight="bold" sx={{ color: colors.grey[100] }}>
          {getArticleName(row.id_article?.id_article || row.id_article)}
        </Typography>
      )
    },
    { 
      field: "lot", 
      headerName: "Lot", 
      flex: 1,
      renderCell: ({ row }) => (
        <Typography sx={{ color: colors.grey[200] }}>
          {getLotInfo(row.id_lot?.id_lot || row.id_lot)}
        </Typography>
      )
    },
    { 
      field: "date_entree", 
      headerName: "Entry Date", 
      width: 120,
      renderCell: ({ row }) => (
        <Typography sx={{ color: colors.grey[100] }}>{row.date_entree}</Typography>
      )
    },
    { 
      field: "type_entree", 
      headerName: "Type", 
      width: 120,
      renderCell: ({ row }) => (
        <Typography sx={{ 
          color: getTypeColor(row.type_entree),
          fontWeight: 'bold'
        }}>
          {row.type_entree?.toUpperCase()}
        </Typography>
      )
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 120,
      sortable: false,
      renderCell: ({ row }) => (
        <Box>
          <Tooltip title="Edit">
            <IconButton size="small" onClick={() => handleOpenModal(row)} sx={{ color: colors.blueAccent[500] }}>
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton size="small" onClick={() => handleDelete(row.id_entree)} sx={{ color: colors.redAccent[500] }}>
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  // Validation schema for stock entry
  const entrySchema = yup.object().shape({
    id_article: yup.string().required("Article is required"),
    id_lot: yup.string().required("Lot is required"),
    date_entree: yup.date().required("Entry date is required").max(new Date(), "Date cannot be in the future"),
    type_entree: yup.string().required("Entry type is required"),
    documents_reglementaires: yup.string(),
  });

  const initialValues = {
    id_article: "",
    id_lot: "",
    date_entree: new Date().toISOString().split('T')[0],
    type_entree: "achat",
    documents_reglementaires: "",
  };

  const handleFormSubmit = async (values, { resetForm }) => {
    try {
      if (editingEntree) {
        await api.put(`entrees/${editingEntree.id_entree}/`, values);
        showSnackbar('Stock entry updated successfully');
      } else {
        await api.post('entrees/', values);
        showSnackbar('Stock entry created successfully');
      }
      handleCloseModal();
      fetchData();
      resetForm();
    } catch (error) {
      console.error('Error saving stock entry:', error);
      showSnackbar(error.response?.data?.message || 'Error saving stock entry', 'error');
    }
  };

  // Filter lots based on selected article
  const availableLots = editingEntree 
    ? lots.filter(l => l.id_article === (editingEntree.id_article?.id_article || editingEntree.id_article))
    : [];

  if (loading) {
    return (
      <Box m="20px" display="flex" justifyContent="center" alignItems="center" height="75vh">
        <CircularProgress />
        <Typography variant="h5" sx={{ ml: 2, color: colors.grey[100] }}>Loading stock entries...</Typography>
      </Box>
    );
  }

  return (
    <Box m="20px">
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Header title="ENTRÉES STOCK" subtitle="Gestion des entrées de stock" />
        <Box>
          <Tooltip title="Refresh">
            <IconButton onClick={fetchData} sx={{ mr: 1, color: colors.grey[100] }}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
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
            Add Stock Entry
          </Button>
        </Box>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} mb="30px">
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: colors.primary[400] }}>
            <Typography variant="h3" sx={{ color: colors.blueAccent[500] }}>{entrees.length}</Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100] }}>Total Entries</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: colors.primary[400] }}>
            <Typography variant="h3" sx={{ color: colors.greenAccent[500] }}>
              {entrees.filter(e => e.type_entree === 'achat').length}
            </Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100] }}>Achats</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: colors.primary[400] }}>
            <Typography variant="h3" sx={{ color: colors.blueAccent[500] }}>
              {entrees.filter(e => e.type_entree === 'transfert').length}
            </Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100] }}>Transferts</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: colors.primary[400] }}>
            <Typography variant="h3" sx={{ color: colors.orangeAccent[500] }}>
              {entrees.filter(e => e.type_entree === 'retour').length}
            </Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100] }}>Retours</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Data Grid */}
      <Paper sx={{ height: '60vh', width: '100%', bgcolor: colors.primary[400] }}>
        <DataGrid
          rows={entrees}
          getRowId={(row) => row.id_entree}
          columns={columns}
          pageSizeOptions={[10, 25, 50]}
          initialState={{
            pagination: { paginationModel: { pageSize: 10 } },
            sorting: { sortModel: [{ field: 'date_entree', sort: 'desc' }] },
          }}
          sx={{
            border: 'none',
            '& .MuiDataGrid-cell': { borderBottom: `1px solid ${colors.primary[500]}`, color: colors.grey[100] },
            '& .MuiDataGrid-columnHeaders': { backgroundColor: colors.blueAccent[700], color: '#ffffff' },
            '& .MuiDataGrid-virtualScroller': { backgroundColor: colors.primary[400] },
            '& .MuiDataGrid-footerContainer': { borderTop: 'none', backgroundColor: colors.blueAccent[700], color: '#ffffff' },
            '& .MuiCheckbox-root': { color: `${colors.greenAccent[200]} !important` },
          }}
        />
      </Paper>

      {/* Add/Edit Modal */}
      <Dialog open={modalOpen} onClose={handleCloseModal} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: colors.primary[400], color: colors.grey[100] }}>
          {editingEntree ? 'Edit Stock Entry' : 'Add New Stock Entry'}
        </DialogTitle>
        <DialogContent sx={{ bgcolor: colors.primary[400] }}>
          <Formik
            onSubmit={handleFormSubmit}
            initialValues={editingEntree || initialValues}
            validationSchema={entrySchema}
            enableReinitialize
          >
            {({
              values,
              errors,
              touched,
              handleBlur,
              handleChange,
              handleSubmit,
              setFieldValue,
            }) => (
              <form onSubmit={handleSubmit}>
                <Box
                  display="grid"
                  gap="20px"
                  gridTemplateColumns="repeat(4, minmax(0, 1fr))"
                  sx={{ mt: 2 }}
                >
                  <TextField
                    select
                    fullWidth
                    variant="outlined"
                    label="Article"
                    name="id_article"
                    onBlur={handleBlur}
                    onChange={(e) => {
                      handleChange(e);
                      setFieldValue('id_lot', '');
                    }}
                    value={values.id_article}
                    error={!!touched.id_article && !!errors.id_article}
                    helperText={touched.id_article && errors.id_article}
                    sx={{ gridColumn: "span 2", '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                  >
                    <MenuItem value="">Select Article</MenuItem>
                    {articles.map(article => (
                      <MenuItem key={article.id_article} value={article.id_article}>
                        {article.nom_article} - {article.famille}
                      </MenuItem>
                    ))}
                  </TextField>

                  <TextField
                    select
                    fullWidth
                    variant="outlined"
                    label="Lot"
                    name="id_lot"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    value={values.id_lot}
                    error={!!touched.id_lot && !!errors.id_lot}
                    helperText={touched.id_lot && errors.id_lot}
                    sx={{ gridColumn: "span 2", '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                    disabled={!values.id_article}
                  >
                    <MenuItem value="">Select Lot</MenuItem>
                    {lots
                      .filter(lot => lot.id_article === values.id_article)
                      .map(lot => (
                        <MenuItem key={lot.id_lot} value={lot.id_lot}>
                          Lot #{lot.id_lot} - Qty: {lot.quantite_restante}/{lot.quantite_lot}
                        </MenuItem>
                      ))}
                  </TextField>

                  <TextField
                    fullWidth
                    variant="outlined"
                    type="date"
                    label="Entry Date"
                    name="date_entree"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    value={values.date_entree}
                    error={!!touched.date_entree && !!errors.date_entree}
                    helperText={touched.date_entree && errors.date_entree}
                    InputLabelProps={{ shrink: true }}
                    sx={{ gridColumn: "span 2", '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                  />

                  <TextField
                    select
                    fullWidth
                    variant="outlined"
                    label="Entry Type"
                    name="type_entree"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    value={values.type_entree}
                    error={!!touched.type_entree && !!errors.type_entree}
                    helperText={touched.type_entree && errors.type_entree}
                    sx={{ gridColumn: "span 2", '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                  >
                    <MenuItem value="achat">Achat (Purchase)</MenuItem>
                    <MenuItem value="transfert">Transfert (Transfer)</MenuItem>
                    <MenuItem value="retour">Retour (Return)</MenuItem>
                  </TextField>

                  <TextField
                    fullWidth
                    variant="outlined"
                    label="Regulatory Documents (Optional)"
                    name="documents_reglementaires"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    value={values.documents_reglementaires}
                    error={!!touched.documents_reglementaires && !!errors.documents_reglementaires}
                    helperText={touched.documents_reglementaires && errors.documents_reglementaires}
                    sx={{ gridColumn: "span 4", '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                  />
                </Box>

                <Box display="flex" justifyContent="flex-end" gap={2} mt={3}>
                  <Button onClick={handleCloseModal} variant="outlined" sx={{ color: colors.grey[100], borderColor: colors.grey[400] }}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="contained" sx={{ backgroundColor: colors.greenAccent[500], '&:hover': { backgroundColor: colors.greenAccent[600] } }}>
                    {editingEntree ? 'Update' : 'Create'}
                  </Button>
                </Box>
              </form>
            )}
          </Formik>
        </DialogContent>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Entree;