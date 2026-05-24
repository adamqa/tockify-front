import { Box, Typography, useTheme, Paper, IconButton, Tooltip, Chip, Dialog, DialogTitle, DialogContent, DialogActions, Button, Snackbar, Alert, CircularProgress } from "@mui/material";
import { tokens } from "../../theme";
import { useEffect, useState } from "react";
import Header from "../../components/Header";
import { DataGrid } from "@mui/x-data-grid";
import RefreshIcon from "@mui/icons-material/Refresh";
import VisibilityIcon from "@mui/icons-material/Visibility";
import api from "../../data/api";

const Mouvements = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  
  const [mouvements, setMouvements] = useState([]);
  const [filteredMouvements, setFilteredMouvements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedMovement, setSelectedMovement] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      const [entreesRes, sortiesRes, sortiesExternesRes, lotsRes, articlesRes, emplacementsRes] = await Promise.all([
        api.get('entrees/'),
        api.get('sorties/'),
        api.get('sorties-externes/'),
        api.get('lots/'),
        api.get('articles/'),
        api.get('emplacements/')
      ]);

      const articlesData = articlesRes.data || [];
      const entreesData = entreesRes.data || [];
      const sortiesInternesData = sortiesRes.data || [];
      const sortiesExternesData = sortiesExternesRes.data || [];
      const lotsData = lotsRes.data || [];
      const emplacementsData = emplacementsRes.data || [];
      
      const mouvementsList = [];
      
      // 1. Entrées de stock
      entreesData.forEach(entry => {
        const article = articlesData.find(a => a.id_article === (entry.id_article?.id_article || entry.id_article));
        const lot = lotsData.find(l => l.id_lot === (entry.id_lot?.id_lot || entry.id_lot));
        const emplacement = emplacementsData.find(e => e.id_article === article?.id_article);
        
        mouvementsList.push({
          id: `entree_${entry.id_entree}`,
          date: entry.date_entree,
          type: 'ENTREE',
          typeLabel: 'Entrée',
          typeColor: colors.greenAccent[500],
          articleNom: article?.nom_article || 'N/A',
          quantite: lot?.quantite_lot || 0,
          from: 'Fournisseur',
          to: emplacement ? `Rack ${emplacement.rack} - Étagère ${emplacement.etagere}` : 'Stock',
          responsable: entry.id_responsable?.username || 'Système',
          reference: entry.reference_facture || entry.documents_reglementaires || '-'
        });
      });
      
      // 2. Sorties Externes (Ventes)
      sortiesExternesData.forEach(sortie => {
        const article = articlesData.find(a => a.id_article === (sortie.id_article?.id_article || sortie.id_article));
        const lot = lotsData.find(l => l.id_lot === (sortie.id_lot?.id_lot || sortie.id_lot));
        const emplacement = emplacementsData.find(e => e.id_article === article?.id_article);
        
        mouvementsList.push({
          id: `sortie_externe_${sortie.id_sortie_externe}`,
          date: sortie.date_sortie,
          type: 'SORTIE',
          typeLabel: sortie.type_sortie === 'vente' ? 'Vente' : 'Sortie Externe',
          typeColor: colors.redAccent[500],
          articleNom: article?.nom_article || 'N/A',
          quantite: sortie.quantite_sortie || 0,
          from: emplacement ? `Rack ${emplacement.rack} - Étagère ${emplacement.etagere}` : 'Stock',
          to: sortie.type_sortie === 'vente' ? `Client: ${sortie.client_nom || 'Externe'}` : 'Externe',
          responsable: sortie.id_responsable?.username || 'Système',
          reference: sortie.documents_reglementaires || sortie.reference_facture || '-'
        });
      });
      
      // 3. Mouvements Internes
      sortiesInternesData.forEach(mvt => {
        const article = articlesData.find(a => a.id_article === (mvt.id_article?.id_article || mvt.id_article));
        const lot = lotsData.find(l => l.id_lot === (mvt.id_lot?.id_lot || mvt.id_lot));
        const emplacementOrigine = emplacementsData.find(e => e.id_article === article?.id_article);
        
        let to = '';
        switch(mvt.type_sortie) {
          case 'transfert_interne': to = 'Autre Emplacement'; break;
          case 'consommation_interne': to = 'Production'; break;
          case 'ajustement': to = 'Ajustement'; break;
          case 'destruction': to = 'Déchet'; break;
          case 'échantillon': to = 'Laboratoire'; break;
          default: to = 'Inconnu';
        }
        
        mouvementsList.push({
          id: `interne_${mvt.id_sortie}`,
          date: mvt.date_sortie,
          type: 'INTERNE',
          typeLabel: mvt.type_sortie.replace('_', ' ').toUpperCase(),
          typeColor: colors.blueAccent[500],
          articleNom: article?.nom_article || 'N/A',
          quantite: mvt.quantite_sortie || 0,
          from: emplacementOrigine ? `Rack ${emplacementOrigine.rack} - Étagère ${emplacementOrigine.etagere}` : 'Stock',
          to: to,
          responsable: mvt.id_responsable?.username || 'Système',
          reference: mvt.motif || mvt.type_sortie || '-'
        });
      });
      
      // Trier par date décroissante
      mouvementsList.sort((a, b) => new Date(b.date) - new Date(a.date));
      
      setMouvements(mouvementsList);
      setFilteredMouvements(mouvementsList);
      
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

  const handleViewDetails = (row) => {
    setSelectedMovement(row);
    setDetailsModalOpen(true);
  };

  const getTypeIcon = (typeLabel) => {
    if (typeLabel === 'Entrée') return '';
    if (typeLabel === 'Vente') return '';
    if (typeLabel.includes('consommation')) return '';
    if (typeLabel.includes('transfert')) return '';
    if (typeLabel.includes('ajustement')) return '';
    return '';
  };

  const columns = [
    { 
      field: "date", 
      headerName: "DATE", 
      width: 110, 
      renderCell: ({ value }) => new Date(value).toLocaleDateString('fr-FR') 
    },
    { 
      field: "typeLabel", 
      headerName: "TYPE", 
      width: 130, 
      renderCell: ({ row }) => (
        <Chip 
          icon={<span>{getTypeIcon(row.typeLabel)}</span>}
          label={row.typeLabel} 
          size="small" 
          sx={{ bgcolor: row.typeColor, color: '#ffffff', fontWeight: 'bold' }} 
        />
      )
    },
    { 
      field: "articleNom", 
      headerName: "ARTICLE", 
      flex: 1, 
      renderCell: ({ value }) => (
        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>{value}</Typography>
      )
    },
    { 
      field: "quantite", 
      headerName: "QUANTITÉ", 
      width: 100, 
      type: "number",
      renderCell: ({ value }) => (
        <Typography fontWeight="bold" sx={{ color: colors.blueAccent[500] }}>{value}</Typography>
      )
    },
    { 
      field: "from", 
      headerName: "DEPUIS", 
      width: 180,
      renderCell: ({ value }) => (
        <Typography variant="body2">{value}</Typography>
      )
    },
    { 
      field: "to", 
      headerName: "VERS", 
      width: 180,
      renderCell: ({ value }) => (
        <Typography variant="body2">{value}</Typography>
      )
    },
    { 
      field: "responsable", 
      headerName: "PAR", 
      width: 140,
      renderCell: ({ value }) => (
        <Typography variant="body2">{value}</Typography>
      )
    },
    { 
      field: "reference", 
      headerName: "RÉFÉRENCE", 
      width: 150,
      renderCell: ({ value }) => (
        <Typography variant="body2" sx={{ fontStyle: 'italic' }}>{value}</Typography>
      )
    },
    {
      field: "actions",
      headerName: "",
      width: 60,
      sortable: false,
      renderCell: ({ row }) => (
        <Tooltip title="Détails">
          <IconButton size="small" onClick={() => handleViewDetails(row)} sx={{ color: colors.blueAccent[500] }}>
            <VisibilityIcon />
          </IconButton>
        </Tooltip>
      ),
    },
  ];

  if (loading) {
    return (
      <Box m="20px" display="flex" justifyContent="center" alignItems="center" height="75vh">
        <CircularProgress />
        <Typography variant="h5" sx={{ ml: 2, color: colors.grey[100] }}>Chargement...</Typography>
      </Box>
    );
  }

  return (
    <Box m="20px">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb="20px">
        <Header title="MOUVEMENTS DE STOCK" subtitle="Traçabilité des entrées et sorties" />
        <Tooltip title="Rafraîchir">
          <IconButton onClick={fetchData} sx={{ color: colors.grey[100] }}>
            <RefreshIcon />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Tableau des mouvements */}
      <Paper sx={{ height: '70vh', width: '100%', bgcolor: colors.primary[400] }}>
        <DataGrid
          rows={filteredMouvements}
          getRowId={(row) => row.id}
          columns={columns}
          pageSizeOptions={[10, 25, 50, 100]}
          initialState={{
            pagination: { paginationModel: { pageSize: 25 } },
            sorting: { sortModel: [{ field: 'date', sort: 'desc' }] },
          }}
          sx={{
            border: 'none',
            '& .MuiDataGrid-cell': { 
              borderBottom: `1px solid ${colors.primary[500]}`, 
              color: colors.grey[100],
              fontSize: '0.9rem'
            },
            '& .MuiDataGrid-columnHeaders': { 
              backgroundColor: colors.blueAccent[700], 
              color: '#ffffff',
              fontSize: '0.85rem',
              fontWeight: 'bold'
            },
            '& .MuiDataGrid-virtualScroller': { backgroundColor: colors.primary[400] },
            '& .MuiDataGrid-footerContainer': { backgroundColor: colors.blueAccent[700] },
          }}
        />
      </Paper>

      {/* Modal des détails */}
      <Dialog open={detailsModalOpen} onClose={() => setDetailsModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: colors.primary[400], color: colors.grey[100], borderBottom: `1px solid ${colors.primary[500]}` }}>
          Détails du mouvement
        </DialogTitle>
        <DialogContent sx={{ bgcolor: colors.primary[400], pt: 2 }}>
          {selectedMovement && (
            <Box>
              <Box display="flex" justifyContent="space-between" mb={2}>
                <Box>
                  <Typography variant="caption" sx={{ color: colors.grey[200] }}>Date</Typography>
                  <Typography variant="body1" sx={{ color: colors.grey[100] }}>{new Date(selectedMovement.date).toLocaleString('fr-FR')}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ color: colors.grey[200] }}>Type</Typography>
                  <Chip label={selectedMovement.typeLabel} size="small" sx={{ bgcolor: selectedMovement.typeColor, color: '#fff', mt: 0.5 }} />
                </Box>
              </Box>
              
              <Box mb={2}>
                <Typography variant="caption" sx={{ color: colors.grey[200] }}>Article</Typography>
                <Typography variant="h6" sx={{ color: colors.grey[100], fontWeight: 'bold' }}>{selectedMovement.articleNom}</Typography>
              </Box>
              
              <Box mb={2}>
                <Typography variant="caption" sx={{ color: colors.grey[200] }}>Quantité</Typography>
                <Typography variant="h5" sx={{ color: colors.blueAccent[500], fontWeight: 'bold' }}>{selectedMovement.quantite}</Typography>
              </Box>
              
              <Box display="flex" justifyContent="space-between" mb={2}>
                <Box flex={1}>
                  <Typography variant="caption" sx={{ color: colors.grey[200] }}>Depuis</Typography>
                  <Typography variant="body2" sx={{ color: colors.grey[100] }}>{selectedMovement.from}</Typography>
                </Box>
                <Box flex={1}>
                  <Typography variant="caption" sx={{ color: colors.grey[200] }}>Vers</Typography>
                  <Typography variant="body2" sx={{ color: colors.grey[100] }}>{selectedMovement.to}</Typography>
                </Box>
              </Box>
              
              <Box mb={2}>
                <Typography variant="caption" sx={{ color: colors.grey[200] }}>Responsable</Typography>
                <Typography variant="body1" sx={{ color: colors.grey[100] }}>{selectedMovement.responsable}</Typography>
              </Box>
              
              <Box>
                <Typography variant="caption" sx={{ color: colors.grey[200] }}>Référence</Typography>
                <Typography variant="body2" sx={{ color: colors.grey[100], fontStyle: 'italic' }}>{selectedMovement.reference}</Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ bgcolor: colors.primary[400], borderTop: `1px solid ${colors.primary[500]}` }}>
          <Button onClick={() => setDetailsModalOpen(false)} variant="contained" sx={{ backgroundColor: colors.blueAccent[500] }}>
            Fermer
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
};

export default Mouvements;