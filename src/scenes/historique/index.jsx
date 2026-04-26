import { Box, Typography, useTheme, Grid, Paper, Card, CardContent, Button, IconButton, Tooltip, Chip, LinearProgress, Tabs, Tab, Menu, MenuItem, FormControl, InputLabel, Select, TextField, Dialog, DialogTitle, DialogContent, DialogActions, Alert, Snackbar, CircularProgress } from "@mui/material";
import { tokens } from "../../theme";
import { useEffect, useState, useCallback, useRef } from "react";
import Header from "../../components/Header";
import { DataGrid } from "@mui/x-data-grid";
import DownloadIcon from "@mui/icons-material/Download";
import PrintIcon from "@mui/icons-material/Print";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import TableChartIcon from "@mui/icons-material/TableChart";
import RefreshIcon from "@mui/icons-material/Refresh";
import QrCodeScannerIcon from "@mui/icons-material/QrCodeScanner";
import api from "../../data/api";

const Mouvements = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  
  const [mouvements, setMouvements] = useState([]);
  const [filteredMouvements, setFilteredMouvements] = useState([]);
  const [articles, setArticles] = useState([]);
  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalEntrees: 0,
    totalSorties: 0,
    totalTransferts: 0,
    valeurTotaleEntrees: 0,
    valeurTotaleSorties: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      const [entreesRes, sortiesRes, sortiesExternesRes, lotsRes, articlesRes] = await Promise.all([
        api.get('entrees/'),
        api.get('sorties/'),
        api.get('sorties-externes/'),
        api.get('lots/'),
        api.get('articles/')
      ]);

      const articlesData = articlesRes.data || [];
      const entreesData = entreesRes.data || [];
      const sortiesInternesData = sortiesRes.data || [];
      const sortiesExternesData = sortiesExternesRes.data || [];
      const lotsData = lotsRes.data || [];

      setArticles(articlesData);
      setLots(lotsData);
      
      const mouvementsList = [];
      
      // Entrées
      entreesData.forEach(entry => {
        // Récupérer l'article
        const article = articlesData.find(a => a.id_article === (entry.id_article?.id_article || entry.id_article));
        
        // Récupérer l'ID du lot
        let lotId = entry.lot_info || entry.id_lot;
        if (lotId && typeof lotId === 'object') {
          lotId = lotId.id_lot || lotId;
        }
        
        // Chercher le lot
        const lot = lotsData.find(l => {
          const idLot = l.id_lot || l.id;
          return String(idLot) === String(lotId);
        });
        
        let quantite = 0;
        let coutUnitaire = 0;
        let valeur = 0;
        
        if (lot) {
          quantite = parseInt(lot.quantite_lot) || parseInt(lot.quantite) || 0;
          coutUnitaire = parseFloat(lot.cout_unitaire) || 0;
          valeur = quantite * coutUnitaire;
        }
        
        mouvementsList.push({
          id: `entree_${entry.id_entree}`,
          date: entry.date_entree,
          type: 'ENTREE',
          typeLabel: 'Entrée',
          typeColor: colors.greenAccent[500],
          articleId: article?.id_article,
          articleNom: article?.nom_article || entry.article_nom || 'N/A',
          articleFamille: article?.famille || 'N/A',
          quantite: quantite,
          valeur: valeur,
          document: `Facture: ${entry.reference_facture || 'N/A'}`,
        });
      });
      
      // Sorties Externes
      sortiesExternesData.forEach(sortie => {
        const article = articlesData.find(a => a.id_article === (sortie.id_article?.id_article || sortie.id_article));
        
        mouvementsList.push({
          id: `sortie_externe_${sortie.id_sortie_externe}`,
          date: sortie.date_sortie,
          type: 'SORTIE',
          typeLabel: 'Sortie Externe',
          typeColor: colors.redAccent[500],
          articleId: article?.id_article,
          articleNom: article?.nom_article || 'N/A',
          articleFamille: article?.famille || 'N/A',
          quantite: parseInt(sortie.quantite_sortie) || 0,
          valeur: parseFloat(sortie.valeur_sortie) || 0,
          document: sortie.type_sortie === 'vente' ? 'Vente' : 'Transfert Externe',
        });
      });
      
      // Transferts Internes et Externes
      sortiesInternesData.forEach(transfert => {
        const article = articlesData.find(a => a.id_article === (transfert.id_article?.id_article || transfert.id_article));
        
        let typeLabel = '';
        switch(transfert.type_sortie) {
          case 'transfert_interne':
            typeLabel = 'Transfert Interne';
            break;
          case 'transfert_externe':
            typeLabel = 'Transfert Externe';
            break;
          case 'consommation_interne':
            typeLabel = 'Consommation Interne';
            break;
          case 'ajustement':
            typeLabel = 'Ajustement';
            break;
          case 'destruction':
            typeLabel = 'Destruction';
            break;
          case 'échantillon':
            typeLabel = 'Échantillon';
            break;
          default:
            typeLabel = transfert.type_sortie;
        }
        
        mouvementsList.push({
          id: `transfert_${transfert.id_sortie}`,
          date: transfert.date_sortie,
          type: 'TRANSFERT',  // Garder 'TRANSFERT' pour tous les transferts
          typeLabel: typeLabel,
          typeColor: transfert.type_sortie === 'transfert_externe' ? colors.secondary[500] : colors.blueAccent[500],
          articleId: article?.id_article,
          articleNom: article?.nom_article || 'N/A',
          articleFamille: article?.famille || 'N/A',
          quantite: parseInt(transfert.quantite_sortie) || 0,
          valeur: parseFloat(transfert.valeur_sortie) || 0,
          document: typeLabel,
        });
      });
      
      // Trier par date décroissante
      mouvementsList.sort((a, b) => new Date(b.date) - new Date(a.date));
      
      setMouvements(mouvementsList);
      setFilteredMouvements(mouvementsList);
      calculateStats(mouvementsList);
      
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (mouvementsList) => {
    const entreesList = mouvementsList.filter(m => m.type === 'ENTREE');
    const sortiesList = mouvementsList.filter(m => m.type === 'SORTIE');
    const transfertsList = mouvementsList.filter(m => m.type === 'TRANSFERT');
    
    const totalEntrees = entreesList.reduce((sum, m) => sum + (m.quantite || 0), 0);
    const totalSorties = sortiesList.reduce((sum, m) => sum + (m.quantite || 0), 0);
    const totalTransferts = transfertsList.reduce((sum, m) => sum + (m.quantite || 0), 0);
    
    const valeurTotaleEntrees = entreesList.reduce((sum, m) => sum + (m.valeur || 0), 0);
    const valeurTotaleSorties = sortiesList.reduce((sum, m) => sum + (m.valeur || 0), 0);

    setStats({
      totalEntrees,
      totalSorties,
      totalTransferts,
      valeurTotaleEntrees: Math.round(valeurTotaleEntrees),
      valeurTotaleSorties: Math.round(valeurTotaleSorties)
    });
  };

  const columns = [
    { field: "date", headerName: "Date", width: 110, renderCell: ({ value }) => new Date(value).toLocaleDateString('fr-FR') },
    { field: "typeLabel", headerName: "Type", width: 130, renderCell: ({ row }) => (
      <Chip label={row.typeLabel} size="small" sx={{ bgcolor: row.typeColor, color: '#ffffff' }} />
    )},
    { field: "articleNom", headerName: "Article", flex: 1 },
    { field: "articleFamille", headerName: "Famille", width: 120 },
    { field: "quantite", headerName: "Quantité", width: 100, type: "number" },
    { field: "valeur", headerName: "Valeur (DH)", width: 120, type: "number", renderCell: ({ value }) => Math.round(value).toLocaleString() },
    { field: "document", headerName: "Document", width: 150 },
  ];

  if (loading) {
    return (
      <Box m="20px" display="flex" justifyContent="center" alignItems="center" height="75vh">
        <CircularProgress />
        <Typography variant="h5" sx={{ ml: 2, color: colors.grey[100] }}>Chargement des mouvements...</Typography>
      </Box>
    );
  }

  return (
    <Box m="20px">
      <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" mb="20px">
        <Header title="HISTORIQUE DES MOUVEMENTS" subtitle="Entrées, sorties et transferts" />
        <Box display="flex" gap={2}>
          <Tooltip title="Rafraîchir">
            <IconButton onClick={fetchData} sx={{ color: colors.grey[100] }}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Statistiques */}
      <Grid container spacing={3} mb="30px">
        <Grid item xs={12} sm={4}>
          <Card sx={{ bgcolor: colors.primary[400], textAlign: 'center' }}>
            <CardContent>
              <Typography variant="h2" sx={{ fontSize: '2rem', color: colors.greenAccent[500] }}>
                {stats.totalEntrees.toLocaleString()}
              </Typography>
              <Typography variant="body2" sx={{ color: colors.grey[100] }}>Entrées</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card sx={{ bgcolor: colors.primary[400], textAlign: 'center' }}>
            <CardContent>
              <Typography variant="h2" sx={{ fontSize: '2rem', color: colors.redAccent[500] }}>
                {stats.totalSorties.toLocaleString()}
              </Typography>
              <Typography variant="body2" sx={{ color: colors.grey[100] }}>Sorties</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card sx={{ bgcolor: colors.primary[400], textAlign: 'center' }}>
            <CardContent>
              <Typography variant="h2" sx={{ fontSize: '2rem', color: colors.blueAccent[500] }}>
                {stats.totalTransferts.toLocaleString()}
              </Typography>
              <Typography variant="body2" sx={{ color: colors.grey[100] }}>Transferts Internes</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tableau */}
      <Paper sx={{ height: '65vh', width: '100%', bgcolor: colors.primary[400] }}>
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
            '& .MuiDataGrid-cell': { borderBottom: `1px solid ${colors.primary[500]}`, color: colors.grey[100] },
            '& .MuiDataGrid-columnHeaders': { backgroundColor: colors.blueAccent[700], color: '#ffffff' },
            '& .MuiDataGrid-virtualScroller': { backgroundColor: colors.primary[400] },
            '& .MuiDataGrid-footerContainer': { backgroundColor: colors.blueAccent[700], color: '#ffffff' },
          }}
        />
      </Paper>
    </Box>
  );
};

export default Mouvements;