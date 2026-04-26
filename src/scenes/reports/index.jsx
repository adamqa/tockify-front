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
import api from "../../data/api";
import { 
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, 
  ResponsiveContainer, ComposedChart
} from 'recharts';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const Reports = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const reportRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [articles, setArticles] = useState([]);
  const [entrees, setEntrees] = useState([]);
  const [sorties, setSorties] = useState([]);
  const [sortiesExternes, setSortiesExternes] = useState([]);
  const [lots, setLots] = useState([]);
  const [emplacements, setEmplacements] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState('6months');
  const [tabValue, setTabValue] = useState(0);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [exportAnchorEl, setExportAnchorEl] = useState(null);
  const [exporting, setExporting] = useState(false);
  
  // Données filtrées
  const [filteredData, setFilteredData] = useState({
    entrees: [],
    sorties: [],
    lots: []
  });
  
  // Statistiques calculées
  const [stockValueData, setStockValueData] = useState([]);
  const [abcAnalysis, setAbcAnalysis] = useState({ counts: { A: 0, B: 0, C: 0 }, paretoData: [], totalArticles: 0 });
  const [supplierData, setSupplierData] = useState([]);
  const [monthlyTrends, setMonthlyTrends] = useState([]);
  const [stockHealth, setStockHealth] = useState({ outOfStock: 0, lowStock: 0, healthy: 0, totalValue: 0, turnoverRate: 0 });
  const [turnoverData, setTurnoverData] = useState([]);
  const [storageData, setStorageData] = useState([]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      
      const [articlesRes, entreesRes, sortiesRes, sortiesExternesRes, lotsRes, emplacementsRes] = await Promise.all([
        api.get('articles/'),
        api.get('entrees/'),
        api.get('sorties/'),
        api.get('sorties-externes/'),
        api.get('lots/'),
        api.get('emplacements/')
      ]);

      setArticles(articlesRes.data || []);
      setEntrees(entreesRes.data || []);
      setSorties(sortiesRes.data || []);
      setSortiesExternes(sortiesExternesRes.data || []);
      setLots(lotsRes.data || []);
      setEmplacements(emplacementsRes.data || []);
      
    } catch (error) {
      console.error('Error fetching data:', error);
      showSnackbar('Erreur lors du chargement des données', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  // Filtrer les données par période
  const filterDataByPeriod = useCallback((data, dateField) => {
    if (!data || !Array.isArray(data)) return [];
    if (!selectedPeriod || selectedPeriod === 'all') return data;
    
    const now = new Date();
    let startDate = new Date();
    
    switch(selectedPeriod) {
      case '1month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case '3months':
        startDate.setMonth(now.getMonth() - 3);
        break;
      case '6months':
        startDate.setMonth(now.getMonth() - 6);
        break;
      case '1year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        return data;
    }
    
    return data.filter(item => {
      if (!item[dateField]) return false;
      const itemDate = new Date(item[dateField]);
      return itemDate >= startDate;
    });
  }, [selectedPeriod]);

  // Recalculer toutes les statistiques quand les données ou la période changent
  useEffect(() => {
    if (articles.length > 0 || entrees.length > 0 || lots.length > 0) {
      // Filtrer les données
      const filteredEntrees = filterDataByPeriod(entrees, 'date_entree');
      const allSorties = [...sorties, ...sortiesExternes];
      const filteredSorties = filterDataByPeriod(allSorties, 'date_sortie');
      const filteredLots = filterDataByPeriod(lots, 'date_entree');
      
      setFilteredData({
        entrees: filteredEntrees,
        sorties: filteredSorties,
        lots: filteredLots
      });
      
      // Recalculer tous les graphiques
      calculateStockValueEvolution(filteredLots);
      calculateABCAnalysis(articles);
      calculateCategoryPerformance(articles, filteredSorties);
      calculateMonthlyTrends(filteredEntrees, filteredSorties, lots);
      calculateStockHealth(articles, filteredSorties);
      calculateTurnoverByCategory(articles, filteredSorties);
      calculateStorageCapacity(emplacements);
    }
  }, [articles, entrees, sorties, sortiesExternes, lots, emplacements, selectedPeriod, filterDataByPeriod]);

  const calculateStockValueEvolution = (filteredLots) => {
    const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
    const monthlyValues = new Array(12).fill(0);
    
    filteredLots.forEach(lot => {
      if (lot.date_entree) {
        const month = new Date(lot.date_entree).getMonth();
        const value = (lot.quantite_restante || 0) * (lot.cout_unitaire || 0);
        monthlyValues[month] += value;
      }
    });
    
    let cumulative = 0;
    const data = months.map((month, index) => {
      cumulative += monthlyValues[index];
      return {
        month,
        valeur: cumulative,
        croissance: index > 0 && monthlyValues[index-1] > 0 
          ? ((monthlyValues[index] - monthlyValues[index-1]) / monthlyValues[index-1]) * 100 
          : 0
      };
    });
    setStockValueData(data);
  };

  const calculateABCAnalysis = (articlesList) => {
    const abcData = { A: 0, B: 0, C: 0 };
    const articlesWithValue = [];
    
    articlesList.forEach(article => {
      const value = article.valeur_stock_actuel?.() || article.valeur_stock || 0;
      articlesWithValue.push({ ...article, value });
      const classe = article.classe_abc || 
        (value > 10000 ? 'A' : value > 2000 ? 'B' : 'C');
      abcData[classe]++;
    });
    
    articlesWithValue.sort((a, b) => b.value - a.value);
    
    let cumulative = 0;
    const totalValue = articlesWithValue.reduce((sum, a) => sum + a.value, 0);
    const paretoData = articlesWithValue.slice(0, 10).map(article => {
      cumulative += article.value;
      return {
        name: article.nom_article?.substring(0, 15) || 'Article',
        value: article.value,
        cumulative: totalValue > 0 ? (cumulative / totalValue) * 100 : 0
      };
    });
    
    setAbcAnalysis({ counts: abcData, paretoData, totalArticles: articlesList.length });
  };

  const calculateCategoryPerformance = (articlesList, filteredSorties) => {
    const families = {};
    articlesList.forEach(article => {
      const famille = article.famille || 'Autre';
      if (!families[famille]) {
        families[famille] = { count: 0, value: 0, movements: 0 };
      }
      families[famille].count++;
      families[famille].value += article.valeur_stock_actuel?.() || article.valeur_stock || 0;
    });
    
    filteredSorties.forEach(mvt => {
      const article = articlesList.find(a => a.id_article === mvt.id_article);
      if (article) {
        const famille = article.famille || 'Autre';
        if (families[famille]) {
          families[famille].movements += mvt.quantite_sortie || 0;
        }
      }
    });
    
    const data = Object.entries(families).map(([name, data]) => ({
      name,
      count: data.count,
      value: data.value,
      movements: data.movements,
      avgValue: data.count > 0 ? data.value / data.count : 0
    }));
    setSupplierData(data);
  };

  const calculateMonthlyTrends = (filteredEntrees, filteredSorties, lotsList) => {
    const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
    const entreesByMonth = new Array(12).fill(0);
    const sortiesByMonth = new Array(12).fill(0);
    
    filteredEntrees.forEach(entry => {
      if (entry.date_entree) {
        const month = new Date(entry.date_entree).getMonth();
        const lot = lotsList.find(l => l.id_lot === entry.id_lot);
        if (lot) {
          entreesByMonth[month] += lot.quantite_lot || 0;
        }
      }
    });
    
    filteredSorties.forEach(sortie => {
      if (sortie.date_sortie) {
        const month = new Date(sortie.date_sortie).getMonth();
        sortiesByMonth[month] += sortie.quantite_sortie || 0;
      }
    });
    
    const data = months.map((month, index) => ({
      month,
      entrées: entreesByMonth[index],
      sorties: sortiesByMonth[index],
      solde: entreesByMonth[index] - sortiesByMonth[index]
    }));
    setMonthlyTrends(data);
  };

  const calculateStockHealth = (articlesList, filteredSorties) => {
    let outOfStock = 0;
    let lowStock = 0;
    let healthy = 0;
    let totalValue = 0;
    
    articlesList.forEach(article => {
      const quantity = article.quantite_stock_actuel?.() || article.quantite_stock || 0;
      const seuil = article.seuil_securite || 0;
      const value = article.valeur_stock_actuel?.() || article.valeur_stock || 0;
      
      totalValue += value;
      
      if (quantity <= 0) outOfStock++;
      else if (quantity < seuil) lowStock++;
      else healthy++;
    });
    
    const totalSorties = filteredSorties.reduce((sum, s) => sum + (s.quantite_sortie || 0), 0);
    const avgStock = articlesList.length > 0 ? totalValue / articlesList.length : 1;
    const turnoverRate = avgStock > 0 ? (totalSorties / avgStock) * 100 : 0;
    
    setStockHealth({
      outOfStock,
      lowStock,
      healthy,
      totalValue,
      turnoverRate: turnoverRate.toFixed(1)
    });
  };

  const calculateTurnoverByCategory = (articlesList, filteredSorties) => {
    const categoryMap = {};
    
    articlesList.forEach(article => {
      const famille = article.famille || 'Autre';
      if (!categoryMap[famille]) {
        categoryMap[famille] = { sorties: 0, stock: 0 };
      }
      categoryMap[famille].stock += article.quantite_stock_actuel?.() || article.quantite_stock || 0;
    });
    
    filteredSorties.forEach(sortie => {
      const article = articlesList.find(a => a.id_article === sortie.id_article);
      if (article) {
        const famille = article.famille || 'Autre';
        if (categoryMap[famille]) {
          categoryMap[famille].sorties += sortie.quantite_sortie || 0;
        }
      }
    });
    
    const data = Object.entries(categoryMap).map(([name, data]) => ({
      name,
      sorties: data.sorties,
      stock: data.stock,
      turnover: data.stock > 0 ? (data.sorties / data.stock) * 100 : 0
    }));
    setTurnoverData(data);
  };

  const calculateStorageCapacity = (emplacementsList) => {
    const zones = ['préparation', 'stockage', 'retours'];
    const data = zones.map(zone => {
      const zoneEmplacements = emplacementsList.filter(e => e.zone_physique === zone);
      const totalCapacity = zoneEmplacements.reduce((sum, e) => sum + (e.capacite_max || 0), 0);
      const usedCapacity = zoneEmplacements.reduce((sum, e) => sum + (e.capacite_actuelle || 0), 0);
      return {
        zone: zone.charAt(0).toUpperCase() + zone.slice(1),
        utilisation: totalCapacity > 0 ? (usedCapacity / totalCapacity) * 100 : 0
      };
    });
    setStorageData(data);
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleExportClick = (event) => {
    setExportAnchorEl(event.currentTarget);
  };

  const handleExportClose = () => {
    setExportAnchorEl(null);
  };

  // Génération du HTML du rapport pour impression/PDF
  const generateReportHTML = () => {
    const currentDate = new Date().toLocaleString('fr-FR');

    return `
      <!DOCTYPE html>
      <html lang="fr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Rapport Analytique du Stock - ${currentDate}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: white; padding: 40px 20px; color: #333; }
          .report-container { max-width: 1200px; margin: 0 auto; }
          .report-header { text-align: center; margin-bottom: 40px; padding-bottom: 20px; border-bottom: 3px solid #667eea; }
          .report-header h1 { font-size: 32px; color: #2c3e50; margin-bottom: 10px; }
          .report-header .subtitle { color: #666; font-size: 14px; }
          .report-date { color: #999; font-size: 12px; margin-top: 10px; }
          .section { margin-bottom: 40px; page-break-inside: avoid; }
          .section-title { font-size: 24px; color: #2c3e50; margin-bottom: 20px; padding-bottom: 10px; border-bottom: 2px solid #667eea; }
          .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; margin-bottom: 30px; }
          .stat-card { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 25px; border-radius: 15px; text-align: center; }
          .stat-value { font-size: 36px; font-weight: bold; margin-bottom: 10px; }
          .stat-label { font-size: 14px; opacity: 0.9; }
          .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-bottom: 30px; }
          .kpi-card { background: #f8f9fa; padding: 20px; border-radius: 10px; text-align: center; border-left: 4px solid #667eea; }
          .kpi-value { font-size: 28px; font-weight: bold; color: #667eea; margin-bottom: 5px; }
          .kpi-label { font-size: 12px; color: #666; }
          .data-table { width: 100%; border-collapse: collapse; background: #f8f9fa; border-radius: 10px; overflow: hidden; }
          .data-table th { background: #667eea; color: white; padding: 12px; text-align: left; }
          .data-table td { padding: 12px; border-bottom: 1px solid #e0e0e0; }
          .badge-positive { background: #d4edda; color: #155724; display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 11px; }
          .badge-negative { background: #f8d7da; color: #721c24; display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 11px; }
          .report-footer { margin-top: 40px; padding-top: 20px; text-align: center; border-top: 1px solid #e0e0e0; color: #999; font-size: 11px; }
        </style>
      </head>
      <body>
        <div class="report-container">
          <div class="report-header">
            <h1> RAPPORT ANALYTIQUE DU STOCK</h1>
            <div class="subtitle">Analyse complète de la performance et des indicateurs clés</div>
            <div class="report-date">Généré le : ${currentDate}</div>
            <div class="report-date">Période: ${selectedPeriod === '1month' ? '1 Mois' : selectedPeriod === '3months' ? '3 Mois' : selectedPeriod === '6months' ? '6 Mois' : selectedPeriod === '1year' ? '1 An' : 'Toute'}</div>
          </div>
          
          <div class="section">
            <h2 class="section-title"> Vue d'ensemble</h2>
            <div class="stats-grid">
              <div class="stat-card"><div class="stat-value">${articles.length.toLocaleString()}</div><div class="stat-label">Articles en Stock</div></div>
              <div class="stat-card"><div class="stat-value">${Math.round(stockHealth.totalValue).toLocaleString()} DH</div><div class="stat-label">Valeur Totale du Stock</div></div>
              <div class="stat-card"><div class="stat-value">${stockHealth.turnoverRate}%</div><div class="stat-label">Taux de Rotation</div></div>
            </div>
          </div>
          
          <div class="section">
            <h2 class="section-title"> Indicateurs de Performance</h2>
            <div class="kpi-grid">
              <div class="kpi-card"><div class="kpi-value">${stockHealth.outOfStock}</div><div class="kpi-label">Articles en Rupture</div></div>
              <div class="kpi-card"><div class="kpi-value">${stockHealth.lowStock}</div><div class="kpi-label">Stock Critique</div></div>
              <div class="kpi-card"><div class="kpi-value">${stockHealth.healthy}</div><div class="kpi-label">Stock Sain</div></div>
            </div>
          </div>
          
          <div class="section">
            <h2 class="section-title"> Tendances Mensuelles</h2>
            <table class="data-table">
              <thead><tr><th>Mois</th><th>Entrées</th><th>Sorties</th><th>Solde</th></tr></thead>
              <tbody>
                ${monthlyTrends.map(trend => `
                  <tr>
                    <td>${trend.month}</td>
                    <td>${trend.entrées.toLocaleString()}</td>
                    <td>${trend.sorties.toLocaleString()}</td>
                    <td class="${trend.solde >= 0 ? 'badge-positive' : 'badge-negative'}">${trend.solde >= 0 ? '+' : ''}${trend.solde.toLocaleString()}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          
          <div class="report-footer">
            <p>Rapport généré automatiquement depuis STOCKIFY</p>
            <p>© ${new Date().getFullYear()} - Dashboard Analytique | Tous droits réservés</p>
          </div>
        </div>
      </body>
      </html>
    `;
  };

  const handlePrint = () => {
    const reportHTML = generateReportHTML();
    const printWindow = window.open('', '_blank', 'width=1200,height=800');
    if (!printWindow) {
      showSnackbar('Veuillez autoriser les popups pour imprimer', 'error');
      return;
    }
    printWindow.document.write(reportHTML);
    printWindow.document.close();
    printWindow.onload = () => {
      printWindow.print();
      showSnackbar('Rapport préparé pour impression', 'success');
    };
  };

  const exportToPDF = async () => {
    setExporting(true);
    try {
      const reportHTML = generateReportHTML();
      const printWindow = window.open('', '_blank', 'width=1200,height=800,hidden=true');
      if (!printWindow) {
        showSnackbar('Veuillez autoriser les popups pour exporter', 'error');
        setExporting(false);
        return;
      }
      printWindow.document.write(reportHTML);
      printWindow.document.close();
      await new Promise(resolve => setTimeout(resolve, 1000));
      const element = printWindow.document.body;
      const canvas = await html2canvas(element, { scale: 2, backgroundColor: '#ffffff', logging: false, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const imgWidth = 210;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      pdf.save(`rapport_stock_${new Date().toISOString().split('T')[0]}.pdf`);
      printWindow.close();
      showSnackbar('Export PDF réussi !', 'success');
    } catch (error) {
      console.error('PDF export error:', error);
      showSnackbar('Erreur lors de l\'export PDF', 'error');
    } finally {
      setExporting(false);
    }
    handleExportClose();
  };

  const exportToCSV = () => {
    try {
      const headers = ['Métrique', 'Valeur'];
      const csvRows = [headers.join(',')];
      csvRows.push(`"Date du Rapport","${new Date().toLocaleDateString('fr-FR')}"`);
      csvRows.push(`"Période","${selectedPeriod === '1month' ? '1 Mois' : selectedPeriod === '3months' ? '3 Mois' : selectedPeriod === '6months' ? '6 Mois' : selectedPeriod === '1year' ? '1 An' : 'Toute'}"`);
      csvRows.push('');
      csvRows.push('INDICATEURS GLOBAUX');
      csvRows.push(`"Valeur Totale du Stock","${Math.round(stockHealth.totalValue).toLocaleString()} DH"`);
      csvRows.push(`"Taux de Rotation","${stockHealth.turnoverRate}%"`);
      csvRows.push(`"Articles en Stock","${articles.length}"`);
      csvRows.push(`"Articles en Rupture","${stockHealth.outOfStock}"`);
      csvRows.push(`"Stock Critique","${stockHealth.lowStock}"`);
      csvRows.push(`"Stock Sain","${stockHealth.healthy}"`);
      csvRows.push('');
      csvRows.push('TENDANCES MENSUELLES');
      csvRows.push('Mois,Entrées,Sorties,Solde');
      monthlyTrends.forEach(trend => {
        csvRows.push(`${trend.month},${trend.entrées},${trend.sorties},${trend.solde}`);
      });
      
      const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `rapport_stock_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showSnackbar('Export CSV réussi !', 'success');
    } catch (error) {
      console.error('Export error:', error);
      showSnackbar('Erreur lors de l\'export CSV', 'error');
    }
    handleExportClose();
  };

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const COLORS = {
    A: colors.redAccent[500],
    B: colors.orangeAccent[500],
    C: colors.greenAccent[500]
  };

  if (loading) {
    return (
      <Box m="20px" display="flex" justifyContent="center" alignItems="center" height="75vh">
        <CircularProgress />
        <Typography variant="h5" sx={{ ml: 2, color: colors.grey[100] }}>Chargement des rapports...</Typography>
      </Box>
    );
  }

  return (
    <Box m="20px">
      <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" mb="20px">
        <Header title="RAPPORTS & STATISTIQUES" subtitle="Analyse avancée de la performance stock" />
        <Box display="flex" gap={2}>
          <Tooltip title="Rafraîchir">
            <IconButton onClick={fetchData} sx={{ color: colors.grey[100] }}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={<PrintIcon />}
            onClick={handlePrint}
            sx={{ backgroundColor: colors.secondary[500], '&:hover': { backgroundColor: colors.secondary[600] }, color: '#ffffff' }}
          >
            Imprimer
          </Button>
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            onClick={handleExportClick}
            sx={{ backgroundColor: colors.greenAccent[500], '&:hover': { backgroundColor: colors.greenAccent[600] }, color: '#ffffff' }}
            disabled={exporting}
          >
            {exporting ? 'Export...' : 'Exporter'}
          </Button>
          <Menu anchorEl={exportAnchorEl} open={Boolean(exportAnchorEl)} onClose={handleExportClose}>
            <MenuItem onClick={exportToCSV}><TableChartIcon sx={{ mr: 1 }} /> Exporter en CSV</MenuItem>
            <MenuItem onClick={exportToPDF}><PictureAsPdfIcon sx={{ mr: 1 }} /> Exporter en PDF</MenuItem>
          </Menu>
        </Box>
      </Box>

      <div ref={reportRef}>
        {/* Period Filter */}
        <Paper sx={{ p: 2, mb: 3, bgcolor: colors.primary[400] }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
            <Typography variant="h6" sx={{ color: colors.grey[100] }}>Filtres</Typography>
            <Box display="flex" gap={2}>
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel sx={{ color: colors.grey[200] }}>Période</InputLabel>
                <Select 
                  value={selectedPeriod} 
                  onChange={(e) => setSelectedPeriod(e.target.value)} 
                  label="Période"
                  sx={{ color: colors.grey[100], '& .MuiOutlinedInput-notchedOutline': { borderColor: colors.grey[400] } }}
                >
                  <MenuItem value="1month">1 Mois</MenuItem>
                  <MenuItem value="3months">3 Mois</MenuItem>
                  <MenuItem value="6months">6 Mois</MenuItem>
                  <MenuItem value="1year">1 An</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>
        </Paper>

        {/* Tabs */}
        <Box sx={{ borderBottom: 1, borderColor: colors.primary[500], mb: 3 }}>
          <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
            <Tab label="Évolution Stock" sx={{ color: colors.grey[100] }} />
            <Tab label="Analyse ABC" sx={{ color: colors.grey[100] }} />
            <Tab label="Performance Catégories" sx={{ color: colors.grey[100] }} />
            <Tab label="Tendances Mensuelles" sx={{ color: colors.grey[100] }} />
          </Tabs>
        </Box>

        {/* Tab 1: Stock Value Evolution */}
        {tabValue === 0 && (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Paper sx={{ p: 2, bgcolor: colors.primary[400] }}>
                <Typography variant="h6" mb={2} sx={{ color: colors.grey[100] }}>Évolution de la Valeur du Stock</Typography>
                <ResponsiveContainer width="100%" height={400}>
                  <ComposedChart data={stockValueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={colors.grey[400]} />
                    <XAxis dataKey="month" tick={{ fill: colors.grey[100] }} />
                    <YAxis yAxisId="left" tick={{ fill: colors.grey[100] }} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fill: colors.grey[100] }} />
                    <RechartsTooltip contentStyle={{ backgroundColor: colors.primary[500], color: colors.grey[100] }} />
                    <Legend wrapperStyle={{ color: colors.grey[100] }} />
                    <Area yAxisId="left" type="monotone" dataKey="valeur" fill={colors.blueAccent[500]} stroke={colors.blueAccent[500]} fillOpacity={0.3} name="Valeur (DH)" />
                    <Line yAxisId="right" type="monotone" dataKey="croissance" stroke={colors.orangeAccent[500]} name="Croissance (%)" strokeWidth={2} />
                  </ComposedChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Card sx={{ bgcolor: colors.primary[400] }}>
                <CardContent>
                  <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>Valeur Totale du Stock</Typography>
                  <Typography variant="h3" sx={{ color: colors.blueAccent[500] }}>{Math.round(stockHealth.totalValue).toLocaleString()} DH</Typography>
                  <Chip size="small" label={`Période: ${selectedPeriod === '1month' ? '1 Mois' : selectedPeriod === '3months' ? '3 Mois' : selectedPeriod === '6months' ? '6 Mois' : '1 An'}`} sx={{ mt: 1, bgcolor: colors.blueAccent[500], color: '#ffffff' }} />
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card sx={{ bgcolor: colors.primary[400] }}>
                <CardContent>
                  <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>Taux de Rotation</Typography>
                  <Typography variant="h3" sx={{ color: colors.orangeAccent[500] }}>{stockHealth.turnoverRate}%</Typography>
                  <Chip size="small" label="Sorties / Stock moyen" sx={{ mt: 1, bgcolor: colors.orangeAccent[500], color: '#ffffff' }} />
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card sx={{ bgcolor: colors.primary[400] }}>
                <CardContent>
                  <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>Santé du Stock</Typography>
                  <Box display="flex" gap={1} mt={4} flexWrap="wrap">
                    <Chip size="small" label={`OK: ${stockHealth.healthy}`} sx={{ bgcolor: colors.greenAccent[500], color: '#ffffff' }} />
                    <Chip size="small" label={`Critique: ${stockHealth.lowStock}`} sx={{ bgcolor: colors.orangeAccent[500], color: '#ffffff' }} />
                    <Chip size="small" label={`Rupture: ${stockHealth.outOfStock}`} sx={{ bgcolor: colors.redAccent[500], color: '#ffffff' }} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        {/* Tab 2: ABC Analysis */}
        {tabValue === 1 && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2, bgcolor: colors.primary[400] }}>
                <Typography variant="h6" mb={2} sx={{ color: colors.grey[100] }}>Distribution par Classe ABC</Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={Object.entries(abcAnalysis.counts).map(([name, value]) => ({ name, value }))}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      dataKey="value"
                      label={({ name, percent }) => `Classe ${name}: ${(percent * 100).toFixed(0)}%`}
                      labelLine={{ stroke: colors.grey[100] }}
                    >
                      {Object.entries(abcAnalysis.counts).map(([name], index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[name] || colors.grey[500]} />
                      ))}
                    </Pie>
                    <RechartsTooltip contentStyle={{ backgroundColor: colors.primary[500], color: colors.grey[100] }} />
                    <Legend wrapperStyle={{ color: colors.grey[100] }} />
                  </PieChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2, bgcolor: colors.primary[400] }}>
                <Typography variant="h6" mb={2} sx={{ color: colors.grey[100] }}>Courbe de Pareto (Top 10 articles)</Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <ComposedChart data={abcAnalysis.paretoData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={colors.grey[400]} />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} tick={{ fill: colors.grey[100], fontSize: 10 }} />
                    <YAxis yAxisId="left" tick={{ fill: colors.grey[100] }} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fill: colors.grey[100] }} />
                    <RechartsTooltip contentStyle={{ backgroundColor: colors.primary[500], color: colors.grey[100] }} />
                    <Bar yAxisId="left" dataKey="value" fill={colors.blueAccent[500]} name="Valeur (DH)" />
                    <Line yAxisId="right" type="monotone" dataKey="cumulative" stroke={colors.orangeAccent[500]} name="Cumul (%)" strokeWidth={2} />
                  </ComposedChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>
            
            <Grid item xs={12}>
              <Paper sx={{ p: 2, bgcolor: colors.primary[400] }}>
                <Typography variant="h6" mb={2} sx={{ color: colors.grey[100] }}>Recommandations ABC</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <Paper sx={{ p: 2, bgcolor: colors.redAccent[500], textAlign: 'center' }}>
                      <Typography variant="h4" sx={{ color: "#ffffff" }}>A</Typography>
                      <Typography variant="body2" sx={{ color: "#ffffff" }}>20% des articles • 80% de la valeur</Typography>
                      <Typography variant="caption" sx={{ color: "#ffffff" }}>Contrôle strict, inventaire fréquent</Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Paper sx={{ p: 2, bgcolor: colors.orangeAccent[500], textAlign: 'center' }}>
                      <Typography variant="h4" sx={{ color: "#ffffff" }}>B</Typography>
                      <Typography variant="body2" sx={{ color: "#ffffff" }}>30% des articles • 15% de la valeur</Typography>
                      <Typography variant="caption" sx={{ color: "#ffffff" }}>Suivi régulier, commandes périodiques</Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Paper sx={{ p: 2, bgcolor: colors.greenAccent[500], textAlign: 'center' }}>
                      <Typography variant="h4" sx={{ color: "#ffffff" }}>C</Typography>
                      <Typography variant="body2" sx={{ color: "#ffffff" }}>50% des articles • 5% de la valeur</Typography>
                      <Typography variant="caption" sx={{ color: "#ffffff" }}>Stock de sécurité, commandes groupées</Typography>
                    </Paper>
                  </Grid>
                </Grid>
              </Paper>
            </Grid>
          </Grid>
        )}

        {/* Tab 3: Category Performance */}
        {tabValue === 2 && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2, bgcolor: colors.primary[400] }}>
                <Typography variant="h6" mb={2} sx={{ color: colors.grey[100] }}>Performance par Catégorie</Typography>
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={supplierData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke={colors.grey[400]} />
                    <XAxis type="number" tick={{ fill: colors.grey[100] }} />
                    <YAxis type="category" dataKey="name" tick={{ fill: colors.grey[100] }} width={100} />
                    <RechartsTooltip contentStyle={{ backgroundColor: colors.primary[500], color: colors.grey[100] }} />
                    <Legend wrapperStyle={{ color: colors.grey[100] }} />
                    <Bar dataKey="value" fill={colors.blueAccent[500]} name="Valeur (DH)" />
                    <Bar dataKey="movements" fill={colors.orangeAccent[500]} name="Mouvements" />
                  </BarChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2, bgcolor: colors.primary[400] }}>
                <Typography variant="h6" mb={2} sx={{ color: colors.grey[100] }}>Taux de Rotation par Catégorie</Typography>
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={turnoverData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={colors.grey[400]} />
                    <XAxis dataKey="name" tick={{ fill: colors.grey[100] }} />
                    <YAxis tick={{ fill: colors.grey[100] }} />
                    <RechartsTooltip contentStyle={{ backgroundColor: colors.primary[500], color: colors.grey[100] }} />
                    <Bar dataKey="turnover" fill={colors.greenAccent[500]} name="Taux de rotation (%)" />
                  </BarChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>
            
            <Grid item xs={12}>
              <Paper sx={{ p: 2, bgcolor: colors.primary[400] }}>
                <Typography variant="h6" mb={2} sx={{ color: colors.grey[100] }}>Détail par Catégorie</Typography>
                <DataGrid
                  rows={supplierData}
                  getRowId={(row) => row.name}
                  columns={[
                    { field: "name", headerName: "Catégorie", flex: 1 },
                    { field: "count", headerName: "Nb Articles", width: 120, type: "number" },
                    { field: "value", headerName: "Valeur (DH)", width: 150, type: "number", renderCell: ({ value }) => Math.round(value).toLocaleString() },
                    { field: "movements", headerName: "Mouvements", width: 120, type: "number" },
                    { field: "avgValue", headerName: "Valeur Moyenne", width: 150, type: "number", renderCell: ({ value }) => Math.round(value).toLocaleString() }
                  ]}
                  autoHeight
                  sx={{ 
                    '& .MuiDataGrid-cell': { color: colors.grey[100] }, 
                    '& .MuiDataGrid-columnHeaders': { backgroundColor: colors.blueAccent[700], color: '#ffffff' },
                    '& .MuiDataGrid-footerContainer': { color: '#ffffff' }
                  }}
                />
              </Paper>
            </Grid>
          </Grid>
        )}

        {/* Tab 4: Monthly Trends */}
        {tabValue === 3 && (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Paper sx={{ p: 2, bgcolor: colors.primary[400] }}>
                <Typography variant="h6" mb={2} sx={{ color: colors.grey[100] }}>Tendances Mensuelles (Entrées vs Sorties)</Typography>
                <ResponsiveContainer width="100%" height={400}>
                  <ComposedChart data={monthlyTrends}>
                    <CartesianGrid strokeDasharray="3 3" stroke={colors.grey[400]} />
                    <XAxis dataKey="month" tick={{ fill: colors.grey[100] }} />
                    <YAxis tick={{ fill: colors.grey[100] }} />
                    <RechartsTooltip contentStyle={{ backgroundColor: colors.primary[500], color: colors.grey[100] }} />
                    <Legend wrapperStyle={{ color: colors.grey[100] }} />
                    <Bar dataKey="entrées" fill={colors.greenAccent[500]} name="Entrées" />
                    <Bar dataKey="sorties" fill={colors.redAccent[500]} name="Sorties" />
                    <Line type="monotone" dataKey="solde" stroke={colors.blueAccent[500]} name="Solde" strokeWidth={3} />
                  </ComposedChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2, bgcolor: colors.primary[400] }}>
                <Typography variant="h6" mb={2} sx={{ color: colors.grey[100] }}>Résumé Annuel</Typography>
                <Box>
                  <Box display="flex" justifyContent="space-between" mb={2}>
                    <Typography sx={{ color: colors.grey[100] }}>Total Entrées</Typography>
                    <Typography variant="h6" sx={{ color: colors.greenAccent[500] }}>{monthlyTrends.reduce((sum, m) => sum + m.entrées, 0).toLocaleString()}</Typography>
                  </Box>
                  <Box display="flex" justifyContent="space-between" mb={2}>
                    <Typography sx={{ color: colors.grey[100] }}>Total Sorties</Typography>
                    <Typography variant="h6" sx={{ color: colors.redAccent[500] }}>{monthlyTrends.reduce((sum, m) => sum + m.sorties, 0).toLocaleString()}</Typography>
                  </Box>
                  <Box display="flex" justifyContent="space-between" mb={2}>
                    <Typography sx={{ color: colors.grey[100] }}>Solde Net</Typography>
                    <Typography variant="h6" sx={{ color: colors.blueAccent[500] }}>{monthlyTrends.reduce((sum, m) => sum + m.solde, 0).toLocaleString()}</Typography>
                  </Box>
                </Box>
              </Paper>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2, bgcolor: colors.primary[400] }}>
                <Typography variant="h6" mb={2} sx={{ color: colors.grey[100] }}>Indicateurs Clés</Typography>
                <Box>
                  <Box mb={3}>
                    <Box display="flex" justifyContent="space-between">
                      <Typography sx={{ color: colors.grey[100] }}>Rotation Stock</Typography>
                      <Typography sx={{ color: colors.grey[100] }}>{stockHealth.turnoverRate}%</Typography>
                    </Box>
                    <LinearProgress variant="determinate" value={Math.min(parseFloat(stockHealth.turnoverRate), 100)} sx={{ mt: 1, height: 8, borderRadius: 4 }} />
                  </Box>
                  <Box mb={3}>
                    <Box display="flex" justifyContent="space-between">
                      <Typography sx={{ color: colors.grey[100] }}>Taux d'occupation moyen</Typography>
                      <Typography sx={{ color: colors.grey[100] }}>{Math.round(storageData.reduce((sum, z) => sum + z.utilisation, 0) / 3)}%</Typography>
                    </Box>
                    <LinearProgress variant="determinate" value={storageData.reduce((sum, z) => sum + z.utilisation, 0) / 3} sx={{ mt: 1, height: 8, borderRadius: 4 }} />
                  </Box>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        )}
      </div>

      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Reports;