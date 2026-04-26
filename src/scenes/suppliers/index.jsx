import { Box, Typography, useTheme, Grid, Paper, Card, CardContent, Button, IconButton, Tooltip, Chip, LinearProgress, Avatar, Rating, TextField, MenuItem, Dialog, DialogTitle, DialogContent, DialogActions, Alert, Snackbar, CircularProgress, Tabs, Tab, Divider } from "@mui/material";
import { tokens } from "../../theme";
import { useEffect, useState } from "react";
import Header from "../../components/Header";
import { DataGrid } from "@mui/x-data-grid";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import RefreshIcon from "@mui/icons-material/Refresh";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import AssessmentIcon from "@mui/icons-material/Assessment";
import StarIcon from "@mui/icons-material/Star";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import BusinessIcon from "@mui/icons-material/Business";
import api from "../../data/api";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const Suppliers = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [suppliers, setSuppliers] = useState([]);
  const [commands, setCommands] = useState([]);
  const [spendingData, setSpendingData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [stats, setStats] = useState({
    total: 0,
    actifs: 0,
    avgQualite: 0,
    avgDelai: 0
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [formData, setFormData] = useState({
    nom: '',
    code: '',
    email: '',
    telephone: '',
    adresse: '',
    ville: '',
    pays: 'Maroc',
    categorie: 'matieres_premieres',
    note: 3,
    delai_livraison_moyen: 7,
    taux_qualite: 95,
    ice: '',
    rib: '',
    est_actif: true
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      const [suppliersRes, commandsRes, statsRes] = await Promise.all([
        api.get('fournisseurs/'),
        api.get('commandes-fournisseur/'),
        api.get('fournisseurs/stats/')
      ]);
      
      setSuppliers(suppliersRes.data || []);
      setCommands(commandsRes.data || []);
      setStats({
        total: statsRes.data.total || 0,
        actifs: statsRes.data.actifs || 0,
        avgQualite: statsRes.data.avg_qualite || 0,
        avgDelai: statsRes.data.avg_delai || 0
      });
      
      try {
        const spendingRes = await api.get('fournisseurs/spending_stats/');
        setSpendingData(spendingRes.data || []);
      } catch (spendingError) {
        console.warn('Spending stats endpoint not available yet');
        const mockSpending = (commandsRes.data || []).reduce((acc, cmd) => {
          const fournisseurId = cmd.fournisseur;
          if (!acc[fournisseurId]) {
            acc[fournisseurId] = 0;
          }
          acc[fournisseurId] += cmd.montant_total || 0;
          return acc;
        }, {});
        
        const mockSpendingArray = Object.entries(mockSpending).map(([id, depenses]) => ({
          id_fournisseur: parseInt(id),
          nom: suppliersRes.data?.find(s => s.id_fournisseur === parseInt(id))?.nom || `Fournisseur ${id}`,
          depenses: depenses
        }));
        setSpendingData(mockSpendingArray);
      }
      
    } catch (error) {
      console.error('Error fetching data:', error);
      showSnackbar('Erreur lors du chargement des données', 'error');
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

  const handleOpenModal = (supplier = null) => {
    if (supplier) {
      setEditingSupplier(supplier);
      setFormData({
        nom: supplier.nom,
        code: supplier.code,
        email: supplier.email,
        telephone: supplier.telephone,
        adresse: supplier.adresse || '',
        ville: supplier.ville,
        pays: supplier.pays || 'Maroc',
        categorie: supplier.categorie,
        note: supplier.note,
        delai_livraison_moyen: supplier.delai_livraison_moyen,
        taux_qualite: supplier.taux_qualite,
        ice: supplier.ice || '',
        rib: supplier.rib || '',
        est_actif: supplier.est_actif
      });
    } else {
      setEditingSupplier(null);
      setFormData({
        nom: '',
        code: '',
        email: '',
        telephone: '',
        adresse: '',
        ville: '',
        pays: 'Maroc',
        categorie: 'matieres_premieres',
        note: 3,
        delai_livraison_moyen: 7,
        taux_qualite: 95,
        ice: '',
        rib: '',
        est_actif: true
      });
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingSupplier(null);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      if (editingSupplier) {
        await api.put(`fournisseurs/${editingSupplier.id_fournisseur}/`, formData);
        showSnackbar('Fournisseur modifié avec succès');
      } else {
        await api.post('fournisseurs/', formData);
        showSnackbar('Fournisseur ajouté avec succès');
      }
      handleCloseModal();
      fetchData();
    } catch (error) {
      console.error('Error saving supplier:', error);
      showSnackbar(error.response?.data?.message || 'Erreur lors de la sauvegarde', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce fournisseur ?')) {
      try {
        await api.delete(`fournisseurs/${id}/`);
        showSnackbar('Fournisseur supprimé avec succès');
        fetchData();
      } catch (error) {
        console.error('Error deleting supplier:', error);
        showSnackbar('Erreur lors de la suppression', 'error');
      }
    }
  };

  const getSupplierPerformance = () => {
    return suppliers.map(supplier => {
      const supplierCommands = commands.filter(c => c.fournisseur === supplier.id_fournisseur);
      const totalSpent = spendingData.find(s => s.id_fournisseur === supplier.id_fournisseur)?.depenses || 0;
      const completedCommands = supplierCommands.filter(c => c.statut === 'recue').length;
      const performanceScore = (supplier.taux_qualite * 0.6) + ((100 - Math.min(supplier.delai_livraison_moyen, 30)) * 0.4);
      
      return {
        ...supplier,
        totalSpent,
        commandsCount: supplierCommands.length,
        completionRate: supplierCommands.length > 0 ? (completedCommands / supplierCommands.length) * 100 : 100,
        performanceScore: Math.min(100, Math.max(0, performanceScore))
      };
    });
  };

  const performanceData = getSupplierPerformance();

  const categoryData = suppliers.reduce((acc, s) => {
    const cat = s.categorie === 'matieres_premieres' ? 'Matières 1ères' :
               s.categorie === 'emballages' ? 'Emballages' :
               s.categorie === 'equipements' ? 'Équipements' : 'Autres';
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {});

  const chartSpendingData = spendingData.slice(0, 5).map(s => ({
    name: s.nom,
    depenses: s.depenses
  }));

  const qualityData = performanceData.slice(0, 8).map(s => ({
    name: s.nom,
    qualite: s.taux_qualite,
    delai: s.delai_livraison_moyen
  }));

  const COLORS = [colors.blueAccent[500], colors.greenAccent[500], colors.orangeAccent[500], colors.redAccent[500], colors.secondary[500], colors.blueAccent[400]];

  if (loading) {
    return (
      <Box m="20px" display="flex" justifyContent="center" alignItems="center" height="75vh">
        <CircularProgress />
        <Typography variant="h5" sx={{ ml: 2, color: colors.grey[100] }}>Chargement des fournisseurs...</Typography>
      </Box>
    );
  }

  return (
    <Box m="20px">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb="20px" flexWrap="wrap" gap={2}>
        <Header title="GESTION DES FOURNISSEURS" subtitle="Performance et suivi des fournisseurs" />
        <Button 
          variant="contained" 
          startIcon={<AddIcon />} 
          onClick={() => handleOpenModal()} 
          sx={{ 
            backgroundColor: colors.greenAccent[500], 
            color: '#ffffff',
            '&:hover': { backgroundColor: colors.greenAccent[600] },
            px: 3,
            py: 1
          }}
        >
          Nouveau Fournisseur
        </Button>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} mb="30px">
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: colors.primary[400], borderRadius: 3, transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-5px)' } }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="body2" sx={{ color: colors.grey[200] }}>Total Fournisseurs</Typography>
                  <Typography variant="h3" sx={{ color: colors.blueAccent[500], fontWeight: 'bold' }}>{stats.total}</Typography>
                </Box>
                <Avatar sx={{ bgcolor: colors.blueAccent[500], width: 50, height: 50 }}>
                  <BusinessIcon sx={{ fontSize: 28 }} />
                </Avatar>
              </Box>
              <LinearProgress variant="determinate" value={100} sx={{ mt: 2, height: 6, borderRadius: 3, bgcolor: colors.primary[500] }} />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: colors.primary[400], borderRadius: 3, transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-5px)' } }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="body2" sx={{ color: colors.grey[200] }}>Fournisseurs Actifs</Typography>
                  <Typography variant="h3" sx={{ color: colors.greenAccent[500], fontWeight: 'bold' }}>{stats.actifs}</Typography>
                </Box>
                <Avatar sx={{ bgcolor: colors.greenAccent[500], width: 50, height: 50 }}>
                  <AssessmentIcon sx={{ fontSize: 28 }} />
                </Avatar>
              </Box>
              <LinearProgress variant="determinate" value={(stats.actifs / stats.total) * 100} sx={{ mt: 2, height: 6, borderRadius: 3, bgcolor: colors.primary[500] }} />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: colors.primary[400], borderRadius: 3, transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-5px)' } }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="body2" sx={{ color: colors.grey[200] }}>Qualité Moyenne</Typography>
                  <Typography variant="h3" sx={{ color: colors.orangeAccent[500], fontWeight: 'bold' }}>{stats.avgQualite.toFixed(0)}%</Typography>
                </Box>
                <Avatar sx={{ bgcolor: colors.orangeAccent[500], width: 50, height: 50 }}>
                  <StarIcon sx={{ fontSize: 28 }} />
                </Avatar>
              </Box>
              <LinearProgress variant="determinate" value={stats.avgQualite} sx={{ mt: 2, height: 6, borderRadius: 3, bgcolor: colors.primary[500] }} />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: colors.primary[400], borderRadius: 3, transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-5px)' } }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="body2" sx={{ color: colors.grey[200] }}>Score Performance</Typography>
                  <Typography variant="h3" sx={{ color: colors.purpleAccent?.[500] || '#9c27b0', fontWeight: 'bold' }}>
                    {Math.round(performanceData.reduce((sum, p) => sum + p.performanceScore, 0) / suppliers.length || 0)}%
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: colors.purpleAccent?.[500] || '#9c27b0', width: 50, height: 50 }}>
                  <TrendingUpIcon sx={{ fontSize: 28 }} />
                </Avatar>
              </Box>
              <LinearProgress variant="determinate" value={performanceData.reduce((sum, p) => sum + p.performanceScore, 0) / suppliers.length || 0} sx={{ mt: 2, height: 6, borderRadius: 3, bgcolor: colors.primary[500] }} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={3} mb="30px">
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 2, bgcolor: colors.primary[400], borderRadius: 3 }}>
            <Typography variant="h6" mb={2} textAlign="center" sx={{ color: colors.grey[100] }}>Répartition par Catégorie</Typography>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie 
                  data={Object.entries(categoryData).map(([name, value], idx) => ({ name, value, color: COLORS[idx % COLORS.length] }))} 
                  cx="50%" 
                  cy="50%" 
                  innerRadius={50} 
                  outerRadius={90} 
                  dataKey="value" 
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  labelLine={{ stroke: colors.grey[100] }}
                >
                  {Object.entries(categoryData).map((_, idx) => (
                    <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip contentStyle={{ backgroundColor: colors.primary[500], color: colors.grey[100], borderRadius: 8 }} />
                <Legend wrapperStyle={{ color: colors.grey[100] }} />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 2, bgcolor: colors.primary[400], borderRadius: 3 }}>
            <Typography variant="h6" mb={2} textAlign="center" sx={{ color: colors.grey[100] }}>Dépenses par Fournisseur (Top 5)</Typography>
            {chartSpendingData.length === 0 ? (
              <Box display="flex" justifyContent="center" alignItems="center" height={280}>
                <Typography sx={{ color: colors.grey[200] }}>Aucune dépense enregistrée</Typography>
              </Box>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartSpendingData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke={colors.grey[400]} />
                  <XAxis type="number" tick={{ fill: colors.grey[100] }} />
                  <YAxis type="category" dataKey="name" tick={{ fill: colors.grey[100] }} width={120} />
                  <RechartsTooltip contentStyle={{ backgroundColor: colors.primary[500], color: colors.grey[100], borderRadius: 8 }} formatter={(value) => `${value.toLocaleString()} DH`} />
                  <Bar dataKey="depenses" fill={colors.blueAccent[500]} name="Dépenses (DH)" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Quality vs Delivery Chart */}
      <Grid container spacing={3} mb="30px">
        <Grid item xs={12}>
          <Paper sx={{ p: 2, bgcolor: colors.primary[400], borderRadius: 3 }}>
            <Typography variant="h6" mb={2} textAlign="center" sx={{ color: colors.grey[100] }}>Qualité vs Délai de Livraison</Typography>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={qualityData}>
                <CartesianGrid strokeDasharray="3 3" stroke={colors.grey[400]} />
                <XAxis dataKey="name" tick={{ fill: colors.grey[100] }} angle={-45} textAnchor="end" height={100} />
                <YAxis yAxisId="left" tick={{ fill: colors.grey[100] }} domain={[0, 100]} />
                <YAxis yAxisId="right" orientation="right" tick={{ fill: colors.grey[100] }} />
                <RechartsTooltip contentStyle={{ backgroundColor: colors.primary[500], color: colors.grey[100], borderRadius: 8 }} />
                <Legend wrapperStyle={{ color: colors.grey[100] }} />
                <Bar yAxisId="left" dataKey="qualite" fill={colors.greenAccent[500]} name="Taux Qualité (%)" radius={[8, 8, 0, 0]} />
                <Bar yAxisId="right" dataKey="delai" fill={colors.orangeAccent[500]} name="Délai (jours)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: colors.primary[500], mb: 2 }}>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          <Tab label="Liste des Fournisseurs" sx={{ color: colors.grey[100], '&.Mui-selected': { color: colors.blueAccent[500] } }} />
          <Tab label="Classement Performance" sx={{ color: colors.grey[100], '&.Mui-selected': { color: colors.blueAccent[500] } }} />
        </Tabs>
      </Box>

      {tabValue === 0 && (
        <Paper sx={{ height: '60vh', width: '100%', bgcolor: colors.primary[400], borderRadius: 3 }}>
          <DataGrid 
            rows={suppliers} 
            getRowId={(row) => row.id_fournisseur} 
            columns={[
              { field: "code", headerName: "Code", width: 100 },
              { field: "nom", headerName: "Nom", flex: 1 },
              { field: "ville", headerName: "Ville", width: 120 },
              { 
                field: "categorie", 
                headerName: "Catégorie", 
                width: 150,
                renderCell: ({ row }) => {
                  const labels = { matieres_premieres: 'Matières 1ères', emballages: 'Emballages', equipements: 'Équipements', services: 'Services', autres: 'Autres' };
                  return <Chip label={labels[row.categorie] || row.categorie} size="small" sx={{ bgcolor: colors.blueAccent[500], color: '#ffffff' }} />;
                }
              },
              { 
                field: "note", 
                headerName: "Note", 
                width: 120,
                renderCell: ({ row }) => <Rating value={row.note} readOnly size="small" />
              },
              { 
                field: "taux_qualite", 
                headerName: "Qualité", 
                width: 100,
                renderCell: ({ row }) => (
                  <Typography sx={{ color: row.taux_qualite >= 95 ? colors.greenAccent[500] : row.taux_qualite >= 85 ? colors.orangeAccent[500] : colors.redAccent[500] }}>
                    {row.taux_qualite}%
                  </Typography>
                )
              },
              {
                field: "actions",
                headerName: "Actions",
                width: 100,
                renderCell: ({ row }) => (
                  <Box>
                    <IconButton size="small" onClick={() => handleOpenModal(row)} sx={{ color: colors.orangeAccent[500] }}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" onClick={() => handleDelete(row.id_fournisseur)} sx={{ color: colors.redAccent[500] }}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                ),
              },
            ]} 
            pageSizeOptions={[10, 25, 50]} 
            initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
            sx={{ 
              border: 'none',
              '& .MuiDataGrid-cell': { color: colors.grey[100], borderBottom: `1px solid ${colors.primary[500]}` }, 
              '& .MuiDataGrid-columnHeaders': { backgroundColor: colors.blueAccent[700], color: '#ffffff' },
              '& .MuiDataGrid-footerContainer': { backgroundColor: colors.blueAccent[700], color: '#ffffff' },
              '& .MuiDataGrid-virtualScroller': { backgroundColor: colors.primary[400] },
            }} 
          />
        </Paper>
      )}

      {tabValue === 1 && (
        <Grid container spacing={3}>
          {performanceData.sort((a, b) => b.performanceScore - a.performanceScore).map((supplier, index) => (
            <Grid item xs={12} md={6} lg={4} key={supplier.id_fournisseur}>
              <Card sx={{ bgcolor: colors.primary[400], borderRadius: 3, transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-5px)' } }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                    <Typography variant="h6" sx={{ color: colors.grey[100], fontWeight: 'bold' }}>{supplier.nom}</Typography>
                    <Chip label={`#${index + 1}`} size="small" sx={{ bgcolor: index === 0 ? '#ffc107' : index === 1 ? '#c0c0c0' : index === 2 ? '#cd7f32' : colors.grey[500], color: '#ffffff' }} />
                  </Box>
                  <Divider sx={{ my: 2, bgcolor: colors.primary[500] }} />
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="body2" sx={{ color: colors.grey[200] }}>Score Performance</Typography>
                    <Typography variant="body2" sx={{ color: colors.grey[100], fontWeight: 'bold' }}>{Math.round(supplier.performanceScore)}%</Typography>
                  </Box>
                  <LinearProgress variant="determinate" value={supplier.performanceScore} sx={{ height: 8, borderRadius: 4, mb: 2 }} />
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="caption" sx={{ color: colors.grey[200] }}>Total Dépensé</Typography>
                      <Typography variant="body1" sx={{ color: colors.blueAccent[500], fontWeight: 'bold' }}>{supplier.totalSpent.toLocaleString()} DH</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" sx={{ color: colors.grey[200] }}>Commandes</Typography>
                      <Typography variant="body1" sx={{ color: colors.grey[100], fontWeight: 'bold' }}>{supplier.commandsCount}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" sx={{ color: colors.grey[200] }}>Qualité</Typography>
                      <Typography variant="body1" sx={{ color: supplier.taux_qualite >= 95 ? colors.greenAccent[500] : colors.orangeAccent[500] }}>{supplier.taux_qualite}%</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" sx={{ color: colors.grey[200] }}>Délai</Typography>
                      <Typography variant="body1" sx={{ color: colors.orangeAccent[500] }}>{supplier.delai_livraison_moyen} jours</Typography>
                    </Grid>
                  </Grid>
                  <Box display="flex" justifyContent="space-between" mt={2}>
                    <Chip label={supplier.performanceScore >= 80 ? 'Excellent' : supplier.performanceScore >= 60 ? 'Bon' : 'À améliorer'} size="small" sx={{ bgcolor: supplier.performanceScore >= 80 ? colors.greenAccent[500] : supplier.performanceScore >= 60 ? colors.orangeAccent[500] : colors.redAccent[500], color: '#ffffff' }} />
                    <Rating value={supplier.note} readOnly size="small" />
                  </Box>
                  <Box display="flex" justifyContent="flex-end" gap={1} mt={2}>
                    <IconButton size="small" onClick={() => handleOpenModal(supplier)} sx={{ color: colors.orangeAccent[500] }}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" onClick={() => handleDelete(supplier.id_fournisseur)} sx={{ color: colors.redAccent[500] }}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Add/Edit Modal */}
      <Dialog open={modalOpen} onClose={handleCloseModal} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: colors.primary[400], color: colors.grey[100] }}>
          {editingSupplier ? '✏️ Modifier Fournisseur' : '➕ Ajouter Fournisseur'}
        </DialogTitle>
        <DialogContent sx={{ bgcolor: colors.primary[400] }}>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={6}>
              <TextField fullWidth label="Nom" name="nom" value={formData.nom} onChange={handleInputChange} required 
                sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100], '& fieldset': { borderColor: colors.grey[400] } } }} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="Code" name="code" value={formData.code} onChange={handleInputChange} required 
                sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100], '& fieldset': { borderColor: colors.grey[400] } } }} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="Email" name="email" type="email" value={formData.email} onChange={handleInputChange} required 
                sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100], '& fieldset': { borderColor: colors.grey[400] } } }} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="Téléphone" name="telephone" value={formData.telephone} onChange={handleInputChange} required 
                sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100], '& fieldset': { borderColor: colors.grey[400] } } }} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Adresse" name="adresse" value={formData.adresse} onChange={handleInputChange} multiline rows={2} 
                sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100], '& fieldset': { borderColor: colors.grey[400] } } }} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="Ville" name="ville" value={formData.ville} onChange={handleInputChange} 
                sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100], '& fieldset': { borderColor: colors.grey[400] } } }} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="Pays" name="pays" value={formData.pays} onChange={handleInputChange} 
                sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100], '& fieldset': { borderColor: colors.grey[400] } } }} />
            </Grid>
            <Grid item xs={6}>
              <TextField select fullWidth label="Catégorie" name="categorie" value={formData.categorie} onChange={handleInputChange}
                sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100], '& fieldset': { borderColor: colors.grey[400] } } }}>
                <MenuItem value="matieres_premieres">Matières Premières</MenuItem>
                <MenuItem value="emballages">Emballages</MenuItem>
                <MenuItem value="equipements">Équipements</MenuItem>
                <MenuItem value="services">Services</MenuItem>
                <MenuItem value="autres">Autres</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="Délai Livraison (jours)" name="delai_livraison_moyen" type="number" value={formData.delai_livraison_moyen} onChange={handleInputChange}
                sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100], '& fieldset': { borderColor: colors.grey[400] } } }} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="Taux Qualité (%)" name="taux_qualite" type="number" value={formData.taux_qualite} onChange={handleInputChange} inputProps={{ min: 0, max: 100 }}
                sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100], '& fieldset': { borderColor: colors.grey[400] } } }} />
            </Grid>
            <Grid item xs={6}>
              <Typography component="legend" sx={{ color: colors.grey[200] }}>Note</Typography>
              <Rating name="note" value={formData.note} onChange={(e, v) => setFormData({ ...formData, note: v || 3 })} />
            </Grid>
            <Grid item xs={12}>
              <TextField select fullWidth label="Statut" name="est_actif" value={formData.est_actif} onChange={(e) => setFormData({ ...formData, est_actif: e.target.value === 'true' })}
                sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100], '& fieldset': { borderColor: colors.grey[400] } } }}>
                <MenuItem value={true}>✅ Actif</MenuItem>
                <MenuItem value={false}>❌ Inactif</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ bgcolor: colors.primary[400] }}>
          <Button onClick={handleCloseModal} sx={{ color: colors.grey[100] }}>Annuler</Button>
          <Button variant="contained" onClick={handleSubmit} sx={{ backgroundColor: colors.greenAccent[500], '&:hover': { backgroundColor: colors.greenAccent[600] } }}>Enregistrer</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Suppliers;