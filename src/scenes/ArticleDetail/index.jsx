import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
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
  Snackbar,
  LinearProgress,
  Avatar,
  Tabs,
  Tab
} from "@mui/material";
import { tokens } from "../../theme";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import InventoryIcon from "@mui/icons-material/Inventory";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import CategoryIcon from "@mui/icons-material/Category";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import WarningIcon from "@mui/icons-material/Warning";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import HistoryIcon from "@mui/icons-material/History";
import QrCodeIcon from "@mui/icons-material/QrCode";
import api from "../../data/api";
import Header from "../../components/Header";
import { QRCodeCanvas } from "qrcode.react";

const ArticleDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [tabValue, setTabValue] = useState(0);
  const [lots, setLots] = useState([]);
  const [mouvements, setMouvements] = useState([]);
  const [showQRCode, setShowQRCode] = useState(false);

  const fromDashboard = location.state?.fromDashboard;

  useEffect(() => {
    fetchArticle();
    fetchLots();
    fetchMouvements();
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

  const fetchLots = async () => {
    try {
      const response = await api.get(`lots/?id_article=${id}`);
      setLots(response.data || []);
    } catch (err) {
      console.error("Error fetching lots:", err);
    }
  };

  const fetchMouvements = async () => {
    try {
      const [entreesRes, sortiesRes] = await Promise.all([
        api.get(`entrees/?id_article=${id}`),
        api.get(`sorties/?id_article=${id}`)
      ]);
      const allMouvements = [
        ...(entreesRes.data || []).map(m => ({ ...m, type: 'ENTREE', date: m.date_entree })),
        ...(sortiesRes.data || []).map(m => ({ ...m, type: 'SORTIE', date: m.date_sortie }))
      ];
      allMouvements.sort((a, b) => new Date(b.date) - new Date(a.date));
      setMouvements(allMouvements.slice(0, 10));
    } catch (err) {
      console.error("Error fetching mouvements:", err);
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
    
    if (quantity <= 0) return { label: "Rupture", color: colors.redAccent[500], icon: <WarningIcon /> };
    if (quantity < seuil) return { label: "Stock Critique", color: colors.orangeAccent[500], icon: <WarningIcon /> };
    return { label: "Stock OK", color: colors.greenAccent[500], icon: <CheckCircleIcon /> };
  };

  const getStockPercentage = () => {
    const quantity = article?.quantite_stock_actuel || article?.quantite_stock || 0;
    const seuil = article?.seuil_securite || 0;
    if (seuil === 0) return 100;
    const percentage = (quantity / (seuil * 2)) * 100;
    return Math.min(Math.max(percentage, 0), 100);
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleReturnToDashboard = () => {
    navigate('/dashboard');
  };

  const handleGenerateQRCode = () => {
    setShowQRCode(!showQRCode);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="60vh">
        <CircularProgress />
        <Typography sx={{ ml: 2, color: colors.grey[100] }}>Chargement de l'article...</Typography>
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
  const stockPercentage = getStockPercentage();
  const quantity = article?.quantite_stock_actuel || article?.quantite_stock || 0;
  const seuil = article?.seuil_securite || 0;

  return (
    <Box m="20px">
      {/* Header avec bouton retour */}
      <Box display="flex" alignItems="center" gap={2} mb="20px">
        {fromDashboard ? (
          <Button 
            variant="contained" 
            onClick={handleReturnToDashboard} 
            startIcon={<ArrowBackIcon />}
            sx={{ backgroundColor: colors.secondary[500] }}
          >
            Retour au Dashboard
          </Button>
        ) : (
          <Button 
            variant="outlined" 
            onClick={() => navigate(-1)} 
            startIcon={<ArrowBackIcon />}
            sx={{ color: colors.grey[100], borderColor: colors.grey[400] }}
          >
            Retour
          </Button>
        )}
      </Box>

      {/* Titre et actions */}
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" mb={3}>
        <Box>
          <Typography variant="h4" sx={{ color: colors.grey[100], fontWeight: "bold", mb: 1 }}>
            {article.nom_article}
          </Typography>
          <Box display="flex" gap={1} flexWrap="wrap">
            <Chip 
              icon={<CategoryIcon />} 
              label={article.famille || "Sans catégorie"} 
              size="small" 
              sx={{ bgcolor: colors.blueAccent[500], color: "#fff" }} 
            />
            <Chip 
              icon={<LocalOfferIcon />} 
              label={`Classe ${article.classe_abc || "C"}`} 
              size="small" 
              sx={{ bgcolor: colors.greenAccent[500], color: "#fff" }} 
            />
            <Chip 
              icon={stockStatus.icon}
              label={stockStatus.label} 
              size="small" 
              sx={{ bgcolor: stockStatus.color, color: "#fff" }} 
            />
          </Box>
        </Box>
        <Box display="flex" gap={1} mt={{ xs: 2, sm: 0 }}>
          <Tooltip title="Générer QR Code">
            <IconButton onClick={handleGenerateQRCode} sx={{ color: colors.secondary[500] }}>
              <QrCodeIcon />
            </IconButton>
          </Tooltip>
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

      {/* QR Code Dialog */}
      <Dialog open={showQRCode} onClose={() => setShowQRCode(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ bgcolor: colors.primary[400], color: colors.grey[100], textAlign: "center" }}>
          QR Code - {article.nom_article}
        </DialogTitle>
        <DialogContent sx={{ bgcolor: colors.primary[400], textAlign: "center", py: 4 }}>
          <Box display="flex" justifyContent="center" alignItems="center" flexDirection="column" gap={2}>
            <QRCodeCanvas value={String(article.id_article)} size={200} />
            <Typography variant="body2" sx={{ color: colors.grey[200], mt: 2 }}>
              ID: {article.id_article}
            </Typography>
            <Button 
              variant="contained" 
              onClick={() => setShowQRCode(false)}
              sx={{ bgcolor: colors.greenAccent[500], mt: 2 }}
            >
              Fermer
            </Button>
          </Box>
        </DialogContent>
      </Dialog>

      {/* Tabs */}
      <Paper sx={{ bgcolor: colors.primary[400], mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange} sx={{ borderBottom: 1, borderColor: colors.primary[400] }}>
          <Tab label="Informations" sx={{ color: colors.grey[100] }} />
          <Tab label="Lots & Stock" sx={{ color: colors.grey[100] }} />
          <Tab label="Historique" sx={{ color: colors.grey[100] }} />
        </Tabs>
      </Paper>

      {/* Tab 1: Informations générales */}
      {tabValue === 0 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card sx={{ bgcolor: colors.primary[400], height: "100%" }}>
              <CardContent>
                <Box display="flex" alignItems="center" gap={1} mb={2}>
                  <InventoryIcon sx={{ color: colors.blueAccent[500] }} />
                  <Typography variant="h6" sx={{ color: colors.grey[100] }}>Informations générales</Typography>
                </Box>
                <Divider sx={{ mb: 2, borderColor: colors.primary[400] }} />
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="caption" sx={{ color: colors.grey[200] }}>ID Article</Typography>
                    <Typography variant="body1" sx={{ color: colors.grey[100], fontWeight: "bold" }}>{article.id_article}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" sx={{ color: colors.grey[200] }}>Sous-famille</Typography>
                    <Typography variant="body1" sx={{ color: colors.grey[100] }}>{article.sous_famille || "N/A"}</Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="caption" sx={{ color: colors.grey[200] }}>Description</Typography>
                    <Typography variant="body2" sx={{ color: colors.grey[100], mt: 0.5 }}>
                      {article.description || "Aucune description disponible pour cet article."}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" sx={{ color: colors.grey[200] }}>Fournisseur</Typography>
                    <Typography variant="body1" sx={{ color: colors.grey[100] }}>{article.fournisseur?.nom_fournisseur || "N/A"}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" sx={{ color: colors.grey[200] }}>Emplacement</Typography>
                    <Typography variant="body1" sx={{ color: colors.grey[100] }}>{article.emplacement?.code || "N/A"}</Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card sx={{ bgcolor: colors.primary[400], height: "100%" }}>
              <CardContent>
                <Box display="flex" alignItems="center" gap={1} mb={2}>
                  <AttachMoneyIcon sx={{ color: colors.greenAccent[500] }} />
                  <Typography variant="h6" sx={{ color: colors.grey[100] }}>Informations financières</Typography>
                </Box>
                <Divider sx={{ mb: 2, borderColor: colors.primary[400] }} />
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="caption" sx={{ color: colors.grey[200] }}>Prix unitaire</Typography>
                    <Typography variant="h5" sx={{ color: colors.greenAccent[500], fontWeight: "bold" }}>
                      {(parseFloat(article.prix_unitaire) || 0).toLocaleString()} DH
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" sx={{ color: colors.grey[200] }}>Valeur totale</Typography>
                    <Typography variant="h5" sx={{ color: colors.orangeAccent[500], fontWeight: "bold" }}>
                      {((article.valeur_stock_actuel || article.valeur_stock || 0)).toLocaleString()} DH
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" sx={{ color: colors.grey[200] }}>Méthode valorisation</Typography>
                    <Chip label={article.methode_valorisation || "FIFO"} size="small" sx={{ bgcolor: colors.blueAccent[500], color: "#fff", mt: 0.5 }} />
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" sx={{ color: colors.grey[200] }}>TVA (%)</Typography>
                    <Typography variant="body1" sx={{ color: colors.grey[100] }}>{article.tva || 20}%</Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Date de péremption */}
          {article.date_peremption && (
            <Grid item xs={12}>
              <Card sx={{ bgcolor: colors.primary[400] }}>
                <CardContent>
                  <Box display="flex" alignItems="center" gap={1} mb={2}>
                    <WarningIcon sx={{ color: colors.orangeAccent[500] }} />
                    <Typography variant="h6" sx={{ color: colors.grey[100] }}>Date de péremption</Typography>
                  </Box>
                  <Divider sx={{ mb: 2, borderColor: colors.primary[400] }} />
                  <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
                    <Typography variant="h5" sx={{ color: colors.grey[100] }}>
                      {new Date(article.date_peremption).toLocaleDateString('fr-FR')}
                    </Typography>
                    <Chip 
                      label={new Date(article.date_peremption) < new Date() ? "Expiré" : "Valide"} 
                      size="medium" 
                      sx={{ bgcolor: new Date(article.date_peremption) < new Date() ? colors.redAccent[500] : colors.greenAccent[500], color: "#fff" }} 
                    />
                    {new Date(article.date_peremption) > new Date() && (
                      <Typography variant="body2" sx={{ color: colors.grey[300] }}>
                        {Math.ceil((new Date(article.date_peremption) - new Date()) / (1000 * 60 * 60 * 24))} jours restants
                      </Typography>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          )}
        </Grid>
      )}

      {/* Tab 2: Lots et Stock */}
      {tabValue === 1 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card sx={{ bgcolor: colors.primary[400] }}>
              <CardContent>
                <Box display="flex" alignItems="center" gap={1} mb={2}>
                  <InventoryIcon sx={{ color: colors.blueAccent[500] }} />
                  <Typography variant="h6" sx={{ color: colors.grey[100] }}>État du stock</Typography>
                </Box>
                <Divider sx={{ mb: 3, borderColor: colors.primary[400] }} />
                
                <Box textAlign="center" mb={4}>
                  <Typography variant="h2" sx={{ color: colors.blueAccent[500], fontWeight: "bold" }}>
                    {quantity} {article.unite_mesure}
                  </Typography>
                  <Typography variant="body2" sx={{ color: colors.grey[200] }}>Quantité en stock</Typography>
                  <Box sx={{ mt: 2, maxWidth: 400, mx: 'auto' }}>
                    <LinearProgress 
                      variant="determinate" 
                      value={stockPercentage} 
                      sx={{ height: 10, borderRadius: 5, bgcolor: colors.primary[400] }}
                    />
                    <Typography variant="caption" sx={{ color: colors.grey[300], mt: 1, display: 'block' }}>
                      {quantity} / {seuil * 2} {article.unite_mesure} (Seuil: {seuil})
                    </Typography>
                  </Box>
                </Box>

                <Typography variant="subtitle1" sx={{ color: colors.grey[100], mb: 2 }}>Lots disponibles</Typography>
                {lots.length === 0 ? (
                  <Box textAlign="center" py={4}>
                    <Typography sx={{ color: colors.grey[300] }}>Aucun lot disponible pour cet article</Typography>
                  </Box>
                ) : (
                  <Grid container spacing={2}>
                    {lots.map((lot) => (
                      <Grid item xs={12} sm={6} md={4} key={lot.id_lot}>
                        <Card sx={{ bgcolor: colors.primary[400] }}>
                          <CardContent>
                            <Typography variant="subtitle1" sx={{ color: colors.grey[100], fontWeight: "bold" }}>
                              Lot #{lot.id_lot}
                            </Typography>
                            <Divider sx={{ my: 1, borderColor: colors.primary[600] }} />
                            <Typography variant="body2" sx={{ color: colors.grey[200] }}>
                              Quantité: <strong>{lot.quantite_restante} / {lot.quantite_lot}</strong>
                            </Typography>
                            <Typography variant="body2" sx={{ color: colors.grey[200] }}>
                              Date entrée: {new Date(lot.date_entree).toLocaleDateString('fr-FR')}
                            </Typography>
                            <Typography variant="body2" sx={{ color: colors.grey[200] }}>
                              Coût unitaire: {lot.cout_unitaire?.toLocaleString()} DH
                            </Typography>
                            {lot.date_peremption && (
                              <Chip 
                                label={`Expire: ${new Date(lot.date_peremption).toLocaleDateString('fr-FR')}`}
                                size="small"
                                sx={{ mt: 1, bgcolor: new Date(lot.date_peremption) < new Date() ? colors.redAccent[500] : colors.orangeAccent[500], color: "#fff" }}
                              />
                            )}
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Tab 3: Historique des mouvements */}
      {tabValue === 2 && (
        <Card sx={{ bgcolor: colors.primary[400] }}>
          <CardContent>
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <HistoryIcon sx={{ color: colors.orangeAccent[500] }} />
              <Typography variant="h6" sx={{ color: colors.grey[100] }}>Derniers mouvements</Typography>
            </Box>
            <Divider sx={{ mb: 2, borderColor: colors.primary[400] }} />
            
            {mouvements.length === 0 ? (
              <Box textAlign="center" py={4}>
                <Typography sx={{ color: colors.grey[300] }}>Aucun mouvement enregistré pour cet article</Typography>
              </Box>
            ) : (
              <Grid container spacing={2}>
                {mouvements.map((mouvement, idx) => (
                  <Grid item xs={12} key={idx}>
                    <Paper sx={{ p: 2, bgcolor: colors.primary[400], display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }}>
                      <Box display="flex" alignItems="center" gap={2}>
                        <Chip 
                          label={mouvement.type === 'ENTREE' ? 'Entrée' : 'Sortie'} 
                          size="small"
                          sx={{ bgcolor: mouvement.type === 'ENTREE' ? colors.greenAccent[500] : colors.redAccent[500], color: "#fff" }}
                        />
                        <Typography sx={{ color: colors.grey[100] }}>
                          {mouvement.quantite} {article.unite_mesure}
                        </Typography>
                      </Box>
                      <Typography sx={{ color: colors.grey[200] }}>
                        {new Date(mouvement.date).toLocaleDateString('fr-FR')}
                      </Typography>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            )}
          </CardContent>
        </Card>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel}>
        <DialogTitle sx={{ bgcolor: colors.primary[400], color: colors.grey[100] }}>
          Confirmer la suppression
        </DialogTitle>
        <DialogContent sx={{ bgcolor: colors.primary[400] }}>
          <DialogContentText sx={{ color: colors.grey[200] }}>
            Êtes-vous sûr de vouloir supprimer l'article "{article.nom_article}" ?
            Cette action est irréversible.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ bgcolor: colors.primary[400] }}>
          <Button onClick={handleDeleteCancel} sx={{ color: colors.grey[100] }}>Annuler</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained" disabled={deleting}>
            {deleting ? "Suppression..." : "Supprimer"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ArticleDetail;