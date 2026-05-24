import { Box, Typography, useTheme, Grid, Paper, Button, IconButton, Tooltip, Chip, Alert, Snackbar, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, FormControl, InputLabel, Select } from "@mui/material";
import { tokens } from "../../theme";
import { useEffect, useState } from "react";
import Header from "../../components/Header";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import WarningIcon from "@mui/icons-material/Warning";
import api from "../../data/api";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';

const Planification = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [articles, setArticles] = useState([]);
  const [inventaires, setInventaires] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [editingInventaire, setEditingInventaire] = useState(null);
  const [formData, setFormData] = useState({
    article: '',
    quantite_reelle: '',
    raison_ecart: '',
    commentaire_raison: '',
    notes: ''
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Options pour les raisons d'écart
  const raisonEcartOptions = [
    { value: 'erreur_saisie', label: ' Erreur de saisie', icon: '' },
    { value: 'perte_inventaire', label: ' Perte inventoriée', icon: '' },
    { value: 'casse', label: ' Casse / Détérioration', icon: '' },
    { value: 'vol', label: ' Vol / Disparition', icon: '' },
    { value: 'etiquetage', label: ' Erreur d\'étiquetage', icon: '' },
    { value: 'reception_non_enregistree', label: ' Réception non enregistrée', icon: '' },
    { value: 'sortie_non_enregistree', label: ' Sortie non enregistrée', icon: '' },
    { value: 'defaut_emballage', label: ' Défaut d\'emballage', icon: '' },
    { value: 'retour_client', label: ' Retour client non comptabilisé', icon: '' },
    { value: 'autre', label: ' Autre', icon: '' },
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [articlesRes, inventairesRes] = await Promise.all([
        api.get('articles/'),
        api.get('inventaires/')
      ]);
      setArticles(articlesRes.data || []);
      
      const inventairesData = inventairesRes.data || [];
      const processedInventaires = inventairesData.map(inv => {
        const article = articlesRes.data.find(a => a.id_article === inv.article);
        return {
          ...inv,
          article_nom: article?.nom_article || 'Unknown',
          unite_mesure: article?.unite_mesure || 'unité'
        };
      });
      setInventaires(processedInventaires);
    } catch (error) {
      console.error('Error fetching data:', error);
      showSnackbar('Erreur lors du chargement', 'error');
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

  const handleOpenModal = (article = null, inventaire = null) => {
    if (inventaire) {
      setEditingInventaire(inventaire);
      setSelectedArticle(articles.find(a => a.id_article === inventaire.article));
      setFormData({
        article: inventaire.article,
        quantite_reelle: inventaire.quantite_reelle,
        raison_ecart: inventaire.raison_ecart || '',
        commentaire_raison: inventaire.commentaire_raison || '',
        notes: inventaire.notes || ''
      });
    } else if (article) {
      setEditingInventaire(null);
      setSelectedArticle(article);
      setFormData({
        article: article.id_article,
        quantite_reelle: '',
        raison_ecart: '',
        commentaire_raison: '',
        notes: ''
      });
    } else {
      setEditingInventaire(null);
      setSelectedArticle(null);
      setFormData({
        article: '',
        quantite_reelle: '',
        raison_ecart: '',
        commentaire_raison: '',
        notes: ''
      });
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedArticle(null);
    setEditingInventaire(null);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleArticleSelect = (e) => {
    const articleId = parseInt(e.target.value);
    const article = articles.find(a => a.id_article === articleId);
    setSelectedArticle(article);
    setFormData({
      ...formData,
      article: articleId,
      quantite_reelle: '',
      raison_ecart: '',
      commentaire_raison: ''
    });
  };

  const getRaisonLabel = (value) => {
    const option = raisonEcartOptions.find(opt => opt.value === value);
    return option ? option.label : value;
  };

  const handleSubmit = async () => {
    try {
      const quantiteReelle = parseInt(formData.quantite_reelle);
      const quantiteTheorique = selectedArticle?.quantite_stock_actuel?.() || selectedArticle?.quantite_stock || 0;
      const ecart = quantiteReelle - quantiteTheorique;
      
      const data = {
        article: parseInt(formData.article),
        quantite_reelle: quantiteReelle,
        quantite_theorique: quantiteTheorique,
        ecart: ecart,
        raison_ecart: formData.raison_ecart || null,
        commentaire_raison: formData.commentaire_raison || null,
        notes: formData.notes,
        statut: 'valide'
      };
      
      console.log('Données envoyées:', data);
      
      if (editingInventaire) {
        await api.put(`inventaires/${editingInventaire.id_inventaire}/`, data);
        showSnackbar('Inventaire mis à jour avec succès');
      } else {
        const response = await api.post('inventaires/', data);
        showSnackbar('Inventaire ajouté avec succès');
      }
      handleCloseModal();
      fetchData();
    } catch (error) {
      console.error('Error saving inventory:', error);
      console.error('Response data:', error.response?.data);
      showSnackbar(error.response?.data?.message || 'Erreur lors de l\'enregistrement', 'error');
    }
  };

  const handleDelete = async (inventaire) => {
    if (window.confirm(`Supprimer l'inventaire pour ${inventaire.article_nom} ?`)) {
      try {
        await api.delete(`inventaires/${inventaire.id_inventaire}/`);
        showSnackbar('Inventaire supprimé avec succès');
        fetchData();
      } catch (error) {
        console.error('Error deleting inventory:', error);
        showSnackbar('Erreur lors de la suppression', 'error');
      }
    }
  };

  const getEcartColor = (ecart) => {
    if (ecart > 0) return colors.greenAccent[500];
    if (ecart < 0) return colors.redAccent[500];
    return colors.grey[500];
  };

  const getEcartIcon = (ecart) => {
    if (ecart > 0) return <TrendingUpIcon />;
    if (ecart < 0) return <TrendingDownIcon />;
    return <CheckCircleIcon />;
  };

  // Statistiques
  const totalInventaires = inventaires.length;
  const totalEcart = inventaires.reduce((sum, i) => sum + i.ecart, 0);
  const articlesAvecEcart = inventaires.filter(i => i.ecart !== 0).length;
  const articlesConformes = inventaires.filter(i => i.ecart === 0).length;

  // Données pour le graphique
  const chartData = inventaires.slice(0, 10).map(item => ({
    name: item.article_nom?.length > 20 ? item.article_nom.substring(0, 20) + '...' : item.article_nom,
    théorique: item.quantite_theorique,
    réel: item.quantite_reelle,
  }));

  if (loading) {
    return (
      <Box m="20px" display="flex" justifyContent="center" alignItems="center" height="75vh">
        <CircularProgress />
        <Typography variant="h5" sx={{ ml: 2 }}>Chargement...</Typography>
      </Box>
    );
  }

  return (
    <Box m="20px">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb="20px">
        <Header title="ÉCARTS D'INVENTAIRE" subtitle="Comparaison stock théorique vs inventaire réel" />
        <Box display="flex" gap={2}>
          <Tooltip title="Rafraîchir">
            <IconButton onClick={fetchData}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenModal()}
            sx={{ backgroundColor: colors.greenAccent[500], '&:hover': { backgroundColor: colors.greenAccent[600] } }}
          >
            Ajouter Inventaire
          </Button>
        </Box>
      </Box>

      {/* Cartes de statistiques */}
      <Grid container spacing={3} mb="30px">
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: colors.primary[400] }}>
            <Typography variant="h3" sx={{ color: colors.blueAccent[500] }}>{totalInventaires}</Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100] }}>Articles inventoriés</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: colors.primary[400] }}>
            <Typography variant="h3" sx={{ color: totalEcart >= 0 ? colors.greenAccent[500] : colors.redAccent[500] }}>
              {totalEcart > 0 ? `+${totalEcart}` : totalEcart}
            </Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100] }}>Écart total</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: colors.primary[400] }}>
            <Typography variant="h3" sx={{ color: colors.orangeAccent[500] }}>{articlesAvecEcart}</Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100] }}>Articles avec écart</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: colors.primary[400] }}>
            <Typography variant="h3" sx={{ color: colors.greenAccent[500] }}>{articlesConformes}</Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100] }}>Articles conformes</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Graphique */}
      <Grid container spacing={3} mb="30px">
        <Grid item xs={12}>
          <Paper sx={{ p: 2, bgcolor: colors.primary[400] }}>
            <Typography variant="h6" mb={2} textAlign="center" sx={{ color: colors.grey[100] }}>
              Comparaison Stock Théorique vs Réel
            </Typography>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={colors.grey[400]} />
                <XAxis dataKey="name" tick={{ fill: colors.grey[100] }} angle={-45} textAnchor="end" height={80} />
                <YAxis tick={{ fill: colors.grey[100] }} />
                <RechartsTooltip contentStyle={{ backgroundColor: colors.primary[400], color: colors.grey[100] }} />
                <Legend wrapperStyle={{ color: colors.grey[100] }} />
                <Bar dataKey="théorique" fill={colors.blueAccent[500]} name="Stock théorique" />
                <Bar dataKey="réel" fill={colors.greenAccent[500]} name="Stock réel" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>

      {/* Tableau des inventaires */}
      <Typography variant="h6" mb={2} sx={{ color: colors.grey[100] }}>Détail des inventaires</Typography>
      <Paper sx={{ overflow: 'auto', bgcolor: colors.primary[400] }}>
        <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: colors.blueAccent[700] }}>
              <th style={{ padding: '12px', textAlign: 'left', color: '#fff' }}>Article</th>
              <th style={{ padding: '12px', textAlign: 'center', color: '#fff' }}>Stock Théorique</th>
              <th style={{ padding: '12px', textAlign: 'center', color: '#fff' }}>Stock Réel</th>
              <th style={{ padding: '12px', textAlign: 'center', color: '#fff' }}>Écart</th>
              <th style={{ padding: '12px', textAlign: 'center', color: '#fff' }}>Raison</th>
              <th style={{ padding: '12px', textAlign: 'center', color: '#fff' }}>Date</th>
              <th style={{ padding: '12px', textAlign: 'center', color: '#fff' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {inventaires.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: '40px', textAlign: 'center', color: colors.grey[300] }}>
                  Aucun inventaire enregistré
                </td>
              </tr>
            ) : (
              inventaires.map((inv) => (
                <tr key={inv.id_inventaire} style={{ borderBottom: `1px solid ${colors.primary[500]}` }}>
                  <td style={{ padding: '12px', color: colors.grey[100] }}>{inv.article_nom}</td>
                  <td style={{ padding: '12px', textAlign: 'center', color: colors.blueAccent[500] }}>{inv.quantite_theorique} {inv.unite_mesure}</td>
                  <td style={{ padding: '12px', textAlign: 'center', color: colors.greenAccent[500] }}>{inv.quantite_reelle} {inv.unite_mesure}</td>
                  <td style={{ padding: '12px', textAlign: 'center', color: getEcartColor(inv.ecart), fontWeight: 'bold' }}>
                    <Box display="flex" alignItems="center" justifyContent="center" gap={0.5}>
                      {getEcartIcon(inv.ecart)}
                      {inv.ecart > 0 ? `+${inv.ecart}` : inv.ecart}
                    </Box>
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    {inv.raison_ecart ? (
                      <Tooltip title={inv.commentaire_raison || ''}>
                        <Chip 
                          icon={<WarningIcon />}
                          label={getRaisonLabel(inv.raison_ecart)} 
                          size="small"
                          sx={{ 
                            bgcolor: colors.orangeAccent[500], 
                            color: '#fff',
                            maxWidth: '200px',
                            '& .MuiChip-label': { fontSize: '0.7rem' }
                          }}
                        />
                      </Tooltip>
                    ) : (
                      <Typography variant="caption" sx={{ color: colors.grey[400] }}>Non spécifié</Typography>
                    )}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center', color: colors.grey[100] }}>
                    {new Date(inv.date_inventaire).toLocaleDateString('fr-FR')}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    <Box display="flex" gap={1} justifyContent="center">
                      <Tooltip title="Modifier">
                        <IconButton size="small" onClick={() => handleOpenModal(null, inv)} sx={{ color: colors.orangeAccent[500] }}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Supprimer">
                        <IconButton size="small" onClick={() => handleDelete(inv)} sx={{ color: colors.redAccent[500] }}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Box>
      </Paper>

      {/* Modal d'ajout/modification */}
      <Dialog open={modalOpen} onClose={handleCloseModal} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: colors.primary[400], color: colors.grey[100] }}>
          {editingInventaire ? 'Modifier l\'inventaire' : 'Ajouter un inventaire'}
        </DialogTitle>
        <DialogContent sx={{ bgcolor: colors.primary[400] }}>
          <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            {!selectedArticle ? (
              <TextField
                select
                fullWidth
                label="Article"
                name="article"
                value={formData.article}
                onChange={handleArticleSelect}
                required
                sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
              >
                <MenuItem value="">Sélectionner un article</MenuItem>
                {articles.map(article => (
                  <MenuItem key={article.id_article} value={article.id_article}>
                    {article.nom_article} - Stock: {article.quantite_stock_actuel?.() || article.quantite_stock || 0} {article.unite_mesure}
                  </MenuItem>
                ))}
              </TextField>
            ) : (
              <Paper sx={{ p: 2, bgcolor: colors.primary[400] }}>
                <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>Article sélectionné</Typography>
                <Typography variant="h6" sx={{ color: colors.grey[100] }}>{selectedArticle.nom_article}</Typography>
                <Typography variant="body2" sx={{ color: colors.blueAccent[400] }}>
                  Stock théorique: {selectedArticle.quantite_stock_actuel?.() || selectedArticle.quantite_stock || 0} {selectedArticle.unite_mesure}
                </Typography>
              </Paper>
            )}

            <TextField
              fullWidth
              type="number"
              label="Quantité réelle"
              name="quantite_reelle"
              value={formData.quantite_reelle}
              onChange={handleInputChange}
              required
              inputProps={{ min: 0 }}
              sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
              helperText="Entrez la quantité comptée physiquement"
            />

            {/* Champ Raison de l'écart - NOUVEAU */}
            <FormControl fullWidth>
              <InputLabel sx={{ color: colors.grey[200] }}>Raison de l'écart</InputLabel>
              <Select
                name="raison_ecart"
                value={formData.raison_ecart}
                onChange={handleInputChange}
                label="Raison de l'écart"
                sx={{ color: colors.grey[100] }}
              >
                <MenuItem value="">Sélectionner une raison</MenuItem>
                {raisonEcartOptions.map(option => (
                  <MenuItem key={option.value} value={option.value}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <span>{option.icon}</span>
                      <span>{option.label}</span>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Commentaire supplémentaire - NOUVEAU */}
            {formData.raison_ecart && (
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Commentaire supplémentaire (optionnel)"
                name="commentaire_raison"
                value={formData.commentaire_raison}
                onChange={handleInputChange}
                placeholder="Détaillez la raison de l'écart..."
                sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
              />
            )}

            <TextField
              fullWidth
              multiline
              rows={2}
              label="Notes générales (optionnel)"
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
            />

            {selectedArticle && formData.quantite_reelle && (
              <Paper sx={{ p: 2, bgcolor: colors.primary[400] }}>
                <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>Écart calculé</Typography>
                <Box display="flex" alignItems="center" gap={1}>
                  {getEcartIcon(parseInt(formData.quantite_reelle) - (selectedArticle.quantite_stock_actuel?.() || selectedArticle.quantite_stock || 0))}
                  <Typography variant="h5" sx={{ color: getEcartColor(parseInt(formData.quantite_reelle) - (selectedArticle.quantite_stock_actuel?.() || selectedArticle.quantite_stock || 0)) }}>
                    {parseInt(formData.quantite_reelle) - (selectedArticle.quantite_stock_actuel?.() || selectedArticle.quantite_stock || 0)} {selectedArticle.unite_mesure}
                  </Typography>
                </Box>
              </Paper>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ bgcolor: colors.primary[400] }}>
          <Button onClick={handleCloseModal} sx={{ color: colors.grey[100] }}>Annuler</Button>
          <Button variant="contained" onClick={handleSubmit} sx={{ backgroundColor: colors.greenAccent[500], '&:hover': { backgroundColor: colors.greenAccent[600] } }}>
            {editingInventaire ? 'Mettre à jour' : 'Enregistrer'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
};

export default Planification;