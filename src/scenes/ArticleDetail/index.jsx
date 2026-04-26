import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  useTheme,
  Paper,
  Grid,
  Chip,
  Button,
  CircularProgress,
  Divider,
  Card,
  CardContent,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Alert,
  Snackbar
} from "@mui/material";
import { tokens } from "../../theme";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import api from "../../data/api";
import Header from "../../components/Header";

const ArticleDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchArticle();
  }, [id]);

  const fetchArticle = async () => {
    try {
      setLoading(true);
      const response = await api.get(`articles/${id}/`);
      setArticle(response.data);
    } catch (err) {
      console.error("Error fetching article:", err);
      setError("Article non trouvé");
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

  const handleEdit = () => {
    navigate(`/articles/edit/${id}`);
  };

  const handleDeleteClick = () => {
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      await api.delete(`articles/${id}/`);
      showSnackbar('Article supprimé avec succès', 'success');
      setTimeout(() => {
        navigate('/articles');
      }, 1500);
    } catch (error) {
      console.error("Error deleting article:", error);
      showSnackbar('Erreur lors de la suppression', 'error');
    } finally {
      setDeleting(false);
      setDeleteDialogOpen(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
  };

  const getStockStatus = () => {
    const quantity = article?.quantite_stock_actuel || article?.quantite_stock || 0;
    const seuil = article?.seuil_securite || 0;
    
    if (quantity <= 0) return { label: "Rupture", color: colors.redAccent[500] };
    if (quantity < seuil) return { label: "Stock Critique", color: colors.orangeAccent[500] };
    return { label: "Stock OK", color: colors.greenAccent[500] };
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="60vh">
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Chargement de l'article...</Typography>
      </Box>
    );
  }

  if (error || !article) {
    return (
      <Box m="20px">
        <Header title="Article non trouvé" subtitle="L'article que vous recherchez n'existe pas" />
        <Button variant="contained" onClick={() => navigate('/articles')} startIcon={<ArrowBackIcon />}>
          Retour aux articles
        </Button>
      </Box>
    );
  }

  const stockStatus = getStockStatus();

  return (
    <Box m="20px">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box display="flex" alignItems="center" gap={2}>
          <IconButton onClick={() => navigate('/articles')} sx={{ color: colors.grey[100] }}>
            <ArrowBackIcon />
          </IconButton>
          <Header title={article.nom_article} subtitle="Détails de l'article" />
        </Box>
        <Box display="flex" gap={1}>
          <Tooltip title="Modifier">
            <IconButton onClick={handleEdit} sx={{ color: colors.blueAccent[500] }}>
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Supprimer">
            <IconButton onClick={handleDeleteClick} sx={{ color: colors.redAccent[500] }}>
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Main Info Card */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, bgcolor: colors.primary[400], borderRadius: 2 }}>
            <Typography variant="h6" sx={{ color: colors.grey[100], mb: 2 }}>Informations générales</Typography>
            <Divider sx={{ mb: 2, borderColor: colors.primary[500] }} />
            
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="caption" sx={{ color: colors.grey[200] }}>ID Article</Typography>
                <Typography variant="body1" sx={{ color: colors.grey[100], fontWeight: "bold" }}>{article.id_article}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" sx={{ color: colors.grey[200] }}>Famille</Typography>
                <Chip label={article.famille} size="small" sx={{ bgcolor: colors.blueAccent[500], color: "#fff", mt: 0.5 }} />
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" sx={{ color: colors.grey[200] }}>Sous-famille</Typography>
                <Typography variant="body1" sx={{ color: colors.grey[100] }}>{article.sous_famille || "N/A"}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" sx={{ color: colors.grey[200] }}>Classe ABC</Typography>
                <Typography variant="body1" sx={{ color: colors.greenAccent[500], fontWeight: "bold" }}>{article.classe_abc || "C"}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="caption" sx={{ color: colors.grey[200] }}>Description</Typography>
                <Typography variant="body2" sx={{ color: colors.grey[100] }}>{article.description || "Aucune description"}</Typography>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Stock Info Card */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, bgcolor: colors.primary[400], borderRadius: 2 }}>
            <Typography variant="h6" sx={{ color: colors.grey[100], mb: 2 }}>Informations stock</Typography>
            <Divider sx={{ mb: 2, borderColor: colors.primary[500] }} />
            
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="caption" sx={{ color: colors.grey[200] }}>Quantité en stock</Typography>
                <Typography variant="h4" sx={{ color: colors.blueAccent[500], fontWeight: "bold" }}>
                  {article.quantite_stock_actuel || article.quantite_stock || 0}
                </Typography>
                <Typography variant="caption" sx={{ color: colors.grey[200] }}>{article.unite_mesure}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" sx={{ color: colors.grey[200] }}>Statut</Typography>
                <Chip label={stockStatus.label} size="medium" sx={{ bgcolor: stockStatus.color, color: "#fff", mt: 1 }} />
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" sx={{ color: colors.grey[200] }}>Prix unitaire</Typography>
                <Typography variant="h6" sx={{ color: colors.greenAccent[500] }}>{parseFloat(article.prix_unitaire).toLocaleString()} DH</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" sx={{ color: colors.grey[200] }}>Valeur totale</Typography>
                <Typography variant="h6" sx={{ color: colors.orangeAccent[500] }}>
                  {(article.valeur_stock_actuel || article.valeur_stock || 0).toLocaleString()} DH
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" sx={{ color: colors.grey[200] }}>Seuil de sécurité</Typography>
                <Typography variant="body1" sx={{ color: colors.grey[100] }}>{article.seuil_securite} {article.unite_mesure}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" sx={{ color: colors.grey[200] }}>Méthode valorisation</Typography>
                <Typography variant="body1" sx={{ color: colors.grey[100] }}>{article.methode_valorisation || "FIFO"}</Typography>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Expiration Info */}
        {article.date_peremption && (
          <Grid item xs={12}>
            <Paper sx={{ p: 3, bgcolor: colors.primary[400], borderRadius: 2 }}>
              <Typography variant="h6" sx={{ color: colors.grey[100], mb: 2 }}>Date de péremption</Typography>
              <Divider sx={{ mb: 2, borderColor: colors.primary[500] }} />
              <Box display="flex" alignItems="center" gap={2}>
                <Typography variant="body1" sx={{ color: colors.grey[100] }}>{article.date_peremption}</Typography>
                <Chip 
                  label={new Date(article.date_peremption) < new Date() ? "Expiré" : "Valide"} 
                  size="small" 
                  sx={{ bgcolor: new Date(article.date_peremption) < new Date() ? colors.redAccent[500] : colors.greenAccent[500], color: "#fff" }} 
                />
              </Box>
            </Paper>
          </Grid>
        )}

        {/* Action Buttons */}
        <Grid item xs={12}>
          <Box display="flex" gap={2} justifyContent="flex-end">
            <Button variant="outlined" onClick={() => navigate('/articles')} sx={{ color: colors.grey[100], borderColor: colors.grey[400] }}>
              Retour
            </Button>
            <Button variant="contained" onClick={handleEdit} sx={{ bgcolor: colors.blueAccent[500], '&:hover': { backgroundColor: colors.blueAccent[600] } }}>
              Modifier l'article
            </Button>
          </Box>
        </Grid>
      </Grid>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <DialogTitle id="delete-dialog-title" sx={{ bgcolor: colors.primary[400], color: colors.grey[100] }}>
          Confirmer la suppression
        </DialogTitle>
        <DialogContent sx={{ bgcolor: colors.primary[400] }}>
          <DialogContentText id="delete-dialog-description" sx={{ color: colors.grey[200] }}>
            Êtes-vous sûr de vouloir supprimer l'article "{article.nom_article}" ?
            Cette action est irréversible.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ bgcolor: colors.primary[400] }}>
          <Button onClick={handleDeleteCancel} sx={{ color: colors.grey[100] }}>
            Annuler
          </Button>
          <Button 
            onClick={handleDeleteConfirm} 
            color="error" 
            variant="contained"
            disabled={deleting}
            sx={{ backgroundColor: colors.redAccent[500], '&:hover': { backgroundColor: colors.redAccent[600] } }}
          >
            {deleting ? "Suppression..." : "Supprimer"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ArticleDetail;