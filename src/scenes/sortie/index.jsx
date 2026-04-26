import { Box, Button, TextField, MenuItem, Grid, Paper, Typography, IconButton, Tooltip, Dialog, DialogTitle, DialogContent, DialogActions, Alert, Snackbar, CircularProgress, Chip, Card, CardContent, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material";
import { tokens } from "../../theme";
import { Formik } from "formik";
import * as yup from "yup";
import { useEffect, useState } from "react";
import Header from "../../components/Header";
import { DataGrid } from "@mui/x-data-grid";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import api from "../../data/api";

const Sortie = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  const [sorties, setSorties] = useState([]);
  const [articles, setArticles] = useState([]);
  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSortie, setEditingSortie] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [stats, setStats] = useState({
    total: 0,
    totalValeur: 0,
    topArticles: [],
    monthlyTotal: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [sortiesRes, articlesRes, lotsRes] = await Promise.all([
        api.get('sorties-externes/'),
        api.get('articles/'),
        api.get('lots/')
      ]);

      const sortiesData = Array.isArray(sortiesRes.data) ? sortiesRes.data : (sortiesRes.data.results || []);
      const articlesData = Array.isArray(articlesRes.data) ? articlesRes.data : (articlesRes.data.results || []);
      const lotsData = Array.isArray(lotsRes.data) ? lotsRes.data : (lotsRes.data.results || []);

      setSorties(sortiesData);
      setArticles(articlesData);
      setLots(lotsData);
      
      calculateStats(sortiesData, articlesData);
    } catch (error) {
      console.error('Error fetching data:', error);
      showSnackbar('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (sortiesData, articlesData) => {
    const total = sortiesData.reduce((sum, s) => sum + (parseInt(s.quantite_sortie) || 0), 0);
    
    let totalValeur = 0;
    sortiesData.forEach(s => {
      const val = parseFloat(s.valeur_sortie) || 0;
      if (isFinite(val) && val < 1e12) totalValeur += val;
    });
    
    const articleMap = {};
    sortiesData.forEach(s => {
      const articleId = s.id_article?.id_article || s.id_article;
      if (articleId && !isNaN(articleId)) {
        if (!articleMap[articleId]) {
          articleMap[articleId] = 0;
        }
        articleMap[articleId] += (parseInt(s.quantite_sortie) || 0);
      }
    });
    
    const topArticles = Object.entries(articleMap)
      .map(([id, qty]) => ({
        id: parseInt(id),
        name: getArticleName(parseInt(id), articlesData),
        quantity: qty
      }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);
    
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthlyTotal = sortiesData
      .filter(s => {
        if (!s.date_sortie) return false;
        const date = new Date(s.date_sortie);
        return !isNaN(date.getTime()) && date.getMonth() === currentMonth && date.getFullYear() === currentYear;
      })
      .reduce((sum, s) => sum + (parseInt(s.quantite_sortie) || 0), 0);
    
    setStats({ total, totalValeur: Math.round(totalValeur), topArticles, monthlyTotal });
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const getArticleName = (articleId, articlesList = articles) => {
    if (!articleId) return 'Unknown';
    const article = articlesList.find(a => a.id_article === articleId);
    return article ? article.nom_article : 'Unknown';
  };

  const getLotInfo = (lotId) => {
    if (!lotId) return 'N/A';
    const lot = lots.find(l => l.id_lot === lotId);
    return lot ? `Lot #${lot.id_lot} - ${lot.quantite_restante} restants` : 'N/A';
  };

  const getSortieTypeColor = (type) => {
    const typeColors = {
      vente: colors.redAccent[500],
      transfert: colors.blueAccent[500],
      consommation: colors.greenAccent[500]
    };
    return typeColors[type] || colors.grey[500];
  };

  const getSortieTypeLabel = (type) => {
    const labels = {
      vente: 'Vente',
      consommation: 'Consommation'
    };
    return labels[type] || type;
  };

  const handleOpenModal = (sortie = null) => {
    setEditingSortie(sortie);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingSortie(null);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette sortie ?')) {
      try {
        await api.delete(`sorties-externes/${id}/`);
        showSnackbar('Sortie supprimée avec succès');
        fetchData();
      } catch (error) {
        console.error('Error deleting:', error);
        showSnackbar('Erreur lors de la suppression', 'error');
      }
    }
  };

  const getAvailableQuantity = (lotId) => {
    if (!lotId) return 0;
    const lot = lots.find(l => l.id_lot === lotId);
    return lot ? lot.quantite_restante : 0;
  };

  const columns = [
    { field: "id_sortie_externe", headerName: "ID", width: 80 },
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
      width: 150,
      renderCell: ({ row }) => (
        <Typography variant="body2" sx={{ color: colors.grey[200] }}>
          {getLotInfo(row.id_lot?.id_lot || row.id_lot)}
        </Typography>
      )
    },
    { 
      field: "date_sortie", 
      headerName: "Date", 
      width: 110,
      renderCell: ({ row }) => <Typography sx={{ color: colors.grey[100] }}>{row.date_sortie}</Typography>
    },
    { 
      field: "quantite_sortie", 
      headerName: "Quantité", 
      width: 100,
      renderCell: ({ row }) => (
        <Typography fontWeight="bold" sx={{ color: colors.redAccent[500] }}>
          {row.quantite_sortie}
        </Typography>
      )
    },
    { 
      field: "type_sortie", 
      headerName: "Type", 
      width: 160,
      renderCell: ({ row }) => (
        <Chip 
          label={getSortieTypeLabel(row.type_sortie)}
          size="small"
          sx={{ 
            bgcolor: getSortieTypeColor(row.type_sortie),
            color: '#ffffff',
            fontWeight: 'bold'
          }}
        />
      )
    },
    { 
      field: "valeur_sortie", 
      headerName: "Valeur", 
      width: 120,
      renderCell: ({ row }) => (
        <Typography sx={{ color: colors.greenAccent[500] }}>
          {row.valeur_sortie?.toLocaleString()} DH
        </Typography>
      )
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 100,
      sortable: false,
      renderCell: ({ row }) => (
        <Box>
          <Tooltip title="Modifier">
            <IconButton size="small" onClick={() => handleOpenModal(row)} sx={{ color: colors.blueAccent[500] }}>
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Supprimer">
            <IconButton size="small" onClick={() => handleDelete(row.id_sortie_externe)} sx={{ color: colors.redAccent[500] }}>
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  const initialValues = {
    id_article: "",
    id_lot: "",
    date_sortie: new Date().toISOString().split('T')[0],
    quantite_sortie: "",
    type_sortie: "vente",
    documents_reglementaires: "",
  };

  const validationSchema = yup.object().shape({
    id_article: yup.string().required("Article requis"),
    id_lot: yup.string().required("Lot requis"),
    date_sortie: yup.date().required("Date requise").max(new Date(), "Date future non autorisée"),
    quantite_sortie: yup.number().positive().required("Quantité requise"),
    type_sortie: yup.string().required("Type requis"),
  });

  const handleFormSubmit = async (values, { resetForm }) => {
  try {
    // Vérifier la quantité disponible
    const selectedLot = lots.find(l => l.id_lot === parseInt(values.id_lot));
    if (selectedLot && parseInt(values.quantite_sortie) > selectedLot.quantite_restante) {
      showSnackbar(`Quantité insuffisante. Restant: ${selectedLot.quantite_restante}`, 'error');
      return;
    }

    // Préparer les données
    const sortieData = {
      id_article: parseInt(values.id_article),
      id_lot: parseInt(values.id_lot),
      date_sortie: values.date_sortie,
      quantite_sortie: parseInt(values.quantite_sortie),
      type_sortie: values.type_sortie,
      documents_reglementaires: values.documents_reglementaires || ""
    };

    console.log('Envoi des données:', JSON.stringify(sortieData, null, 2));

    let response;
    if (editingSortie) {
      response = await api.put(`sorties-externes/${editingSortie.id_sortie_externe}/`, sortieData);
    } else {
      response = await api.post('sorties-externes/', sortieData);
    }
    
    console.log('Réponse:', response.data);
    showSnackbar(editingSortie ? 'Sortie modifiée avec succès' : 'Sortie ajoutée avec succès');
    handleCloseModal();
    resetForm();
    fetchData();
  } catch (error) {
    console.error('Error saving:', error);
    
    // Afficher plus de détails sur l'erreur
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Headers:', error.response.headers);
      console.error('Data:', error.response.data);
      
      // Si c'est HTML, essayer d'extraire le message
      if (typeof error.response.data === 'string' && error.response.data.includes('<html>')) {
        showSnackbar('Erreur serveur 500. Vérifiez les logs du serveur Django.', 'error');
      } else {
        const errorMessage = error.response.data?.message || 
                            error.response.data?.detail ||
                            error.response.data?.error ||
                            `Erreur ${error.response.status}: Vérifiez les données envoyées`;
        showSnackbar(errorMessage, 'error');
      }
    } else if (error.request) {
      showSnackbar('Pas de réponse du serveur. Vérifiez votre connexion.', 'error');
    } else {
      showSnackbar(error.message, 'error');
    }
  }
};

  if (loading) {
    return (
      <Box m="20px" display="flex" justifyContent="center" alignItems="center" height="75vh">
        <CircularProgress />
        <Typography variant="h5" sx={{ ml: 2, color: colors.grey[100] }}>Chargement des sorties...</Typography>
      </Box>
    );
  }

  return (
    <Box m={isMobile ? "10px" : "20px"}>
      <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2} mb="20px">
        <Header title="SORTIES STOCK" subtitle="Gestion des sorties externes (ventes, consommations)" />
        <Box display="flex" gap={2}>
          <Tooltip title="Rafraîchir">
            <IconButton onClick={fetchData} sx={{ color: colors.grey[100] }}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenModal()}
            sx={{ backgroundColor: colors.greenAccent[500], '&:hover': { backgroundColor: colors.greenAccent[600] } }}
          >
            Nouvelle Sortie
          </Button>
        </Box>
      </Box>

      {/* Statistics Cards - Responsive */}
      <Grid container spacing={isMobile ? 2 : 3} mb="30px">
        <Grid item xs={12} sm={6} md={4}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: colors.primary[400] }}>
            <Typography variant={isMobile ? "h4" : "h3"} sx={{ color: colors.blueAccent[500] }}>{stats.total.toLocaleString()}</Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100] }}>Total unités sorties</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: colors.primary[400] }}>
            <Typography variant={isMobile ? "h4" : "h3"} sx={{ color: colors.orangeAccent[500] }}>{stats.monthlyTotal.toLocaleString()}</Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100] }}>Ce mois-ci</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: colors.primary[400] }}>
            <Typography variant={isMobile ? "h4" : "h3"} sx={{ color: colors.greenAccent[500] }}>{stats.totalValeur.toLocaleString()} DH</Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100] }}>Valeur totale</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Top Articles - Responsive */}
      {stats.topArticles.length > 0 && (
        <Paper sx={{ p: 2, mb: 3, bgcolor: colors.primary[400], overflowX: 'auto' }}>
          <Typography variant="h6" mb={2} sx={{ color: colors.grey[100] }}>Top Articles les plus sortis</Typography>
          <Grid container spacing={2}>
            {stats.topArticles.map((article, index) => (
              <Grid item xs={12} sm={6} md={2.4} key={article.id}>
                <Card sx={{ bgcolor: colors.primary[400], textAlign: 'center' }}>
                  <CardContent>
                    <Typography variant="h4" sx={{ color: colors.blueAccent[500] }}>{index + 1}</Typography>
                    <Typography variant="body2" noWrap title={article.name} sx={{ color: colors.grey[100] }}>{article.name}</Typography>
                    <Typography variant="h6" sx={{ color: colors.redAccent[500] }}>{article.quantity}</Typography>
                    <Typography variant="caption" sx={{ color: colors.grey[200] }}>unités</Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Paper>
      )}

      {/* Data Table - Responsive */}
      <Paper sx={{ height: '60vh', width: '100%', bgcolor: colors.primary[400], overflowX: 'auto' }}>
        <DataGrid
          rows={sorties}
          getRowId={(row) => row.id_sortie_externe}
          columns={columns}
          pageSizeOptions={[10, 25, 50]}
          initialState={{
            pagination: { paginationModel: { pageSize: 10 } },
            sorting: { sortModel: [{ field: 'date_sortie', sort: 'desc' }] },
          }}
          sx={{
            border: 'none',
            minWidth: isMobile ? 800 : '100%',
            '& .MuiDataGrid-cell': { borderBottom: `1px solid ${colors.primary[500]}`, color: colors.grey[100] },
            '& .MuiDataGrid-columnHeaders': { backgroundColor: colors.blueAccent[700], color: '#ffffff' },
            '& .MuiDataGrid-virtualScroller': { backgroundColor: colors.primary[400] },
            '& .MuiDataGrid-footerContainer': { backgroundColor: colors.blueAccent[700], color: '#ffffff' },
          }}
        />
      </Paper>

      {/* Add/Edit Modal */}
      <Dialog open={modalOpen} onClose={handleCloseModal} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: colors.primary[400], color: colors.grey[100] }}>
          {editingSortie ? 'Modifier Sortie' : 'Ajouter une Sortie'}
        </DialogTitle>
        <DialogContent sx={{ bgcolor: colors.primary[400] }}>
          <Formik
            onSubmit={handleFormSubmit}
            initialValues={editingSortie || initialValues}
            validationSchema={validationSchema}
            enableReinitialize
          >
            {({ values, errors, touched, handleBlur, handleChange, handleSubmit, setFieldValue }) => (
              <form onSubmit={handleSubmit}>
                <Box display="grid" gap="20px" gridTemplateColumns={{ xs: "repeat(1, 1fr)", sm: "repeat(4, 1fr)" }} sx={{ mt: 2 }}>
                  <TextField
                    select
                    fullWidth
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
                    sx={{ gridColumn: { xs: "span 1", sm: "span 2" }, '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                  >
                    <MenuItem value="">Sélectionner un article</MenuItem>
                    {articles.map(article => (
                      <MenuItem key={article.id_article} value={article.id_article}>
                        {article.nom_article} - Stock: {(article.quantite_stock_actuel?.() || article.quantite_stock || 0)} {article.unite_mesure}
                      </MenuItem>
                    ))}
                  </TextField>

                  <TextField
                    select
                    fullWidth
                    label="Lot"
                    name="id_lot"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    value={values.id_lot}
                    error={!!touched.id_lot && !!errors.id_lot}
                    helperText={touched.id_lot && errors.id_lot}
                    sx={{ gridColumn: { xs: "span 1", sm: "span 2" }, '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                    disabled={!values.id_article}
                  >
                    <MenuItem value="">Sélectionner un lot</MenuItem>
                    {lots
                      .filter(lot => lot.id_article === parseInt(values.id_article) && lot.quantite_restante > 0)
                      .map(lot => (
                        <MenuItem key={lot.id_lot} value={lot.id_lot}>
                          Lot #{lot.id_lot} - Restant: {lot.quantite_restante} / {lot.quantite_lot}
                        </MenuItem>
                      ))}
                  </TextField>

                  <TextField
                    fullWidth
                    type="date"
                    label="Date de sortie"
                    name="date_sortie"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    value={values.date_sortie}
                    error={!!touched.date_sortie && !!errors.date_sortie}
                    helperText={touched.date_sortie && errors.date_sortie}
                    InputLabelProps={{ shrink: true }}
                    sx={{ gridColumn: { xs: "span 1", sm: "span 2" }, '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                  />

                  <TextField
                    fullWidth
                    type="number"
                    label="Quantité"
                    name="quantite_sortie"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    value={values.quantite_sortie}
                    error={!!touched.quantite_sortie && !!errors.quantite_sortie}
                    helperText={touched.quantite_sortie && errors.quantite_sortie}
                    sx={{ gridColumn: { xs: "span 1", sm: "span 2" }, '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                    inputProps={{ min: 1 }}
                  />

                  <TextField
                    select
                    fullWidth
                    label="Type de sortie"
                    name="type_sortie"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    value={values.type_sortie}
                    error={!!touched.type_sortie && !!errors.type_sortie}
                    helperText={touched.type_sortie && errors.type_sortie}
                    sx={{ gridColumn: "span 4", '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                  >
                    <MenuItem value="vente">Vente</MenuItem>
                    <MenuItem value="consommation">Consommation</MenuItem>
                  </TextField>

                  <TextField
                    fullWidth
                    label="Documents réglementaires"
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
                    Annuler
                  </Button>
                  <Button type="submit" variant="contained" sx={{ backgroundColor: colors.greenAccent[500], '&:hover': { backgroundColor: colors.greenAccent[600] } }}>
                    {editingSortie ? 'Modifier' : 'Créer'}
                  </Button>
                </Box>
              </form>
            )}
          </Formik>
        </DialogContent>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
};

export default Sortie;