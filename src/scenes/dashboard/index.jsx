import React, { useEffect, useState, useCallback } from "react";
import {
  Box,
  Button,
  IconButton,
  Typography,
  useTheme,
  ToggleButton,
  ToggleButtonGroup,
  Grid,
  Paper,
  Card,
  CardContent,
  Avatar,
  Chip,
  CircularProgress,
} from "@mui/material";
import { tokens } from "../../theme";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import ArrowCircleDownOutlinedIcon from "@mui/icons-material/ArrowCircleDownOutlined";
import ArrowCircleUpOutlinedIcon from "@mui/icons-material/ArrowCircleUpOutlined";
import GppMaybeOutlinedIcon from "@mui/icons-material/GppMaybeOutlined";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import SpeedIcon from "@mui/icons-material/Speed";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import InventoryIcon from "@mui/icons-material/Inventory";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RefreshIcon from "@mui/icons-material/Refresh";
import Header from "../../components/Header";
import LineChart from "../../components/LineChart";
import BarChart from "../../components/BarChart";
import api from "../../data/api";
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import QRScanner from '../../components/QRScanner';
import { useNavigate } from 'react-router-dom';

// Helper function to safely get array
const safeArray = (data) => {
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object" && data.results && Array.isArray(data.results))
    return data.results;
  return [];
};

// Function to generate and download beautiful HTML report
const generateReport = (stats, kpis, chartData, lineData, barData) => {
  const currentDate = new Date().toLocaleString('fr-FR');
  
  const reportHTML = `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Rapport Analytique du Stock - ${currentDate}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 20px; }
        .container { max-width: 1200px; margin: 0 auto; background: white; border-radius: 20px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); overflow: hidden; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px; text-align: center; }
        .header h1 { font-size: 32px; margin-bottom: 10px; }
        .content { padding: 40px; }
        .section { margin-bottom: 40px; }
        .section-title { font-size: 24px; color: #333; margin-bottom: 20px; padding-bottom: 10px; border-bottom: 3px solid #667eea; }
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .stat-card { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 25px; border-radius: 15px; text-align: center; }
        .stat-value { font-size: 36px; font-weight: bold; margin-bottom: 10px; }
        .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-bottom: 30px; }
        .kpi-card { background: #f8f9fa; padding: 20px; border-radius: 10px; text-align: center; border-left: 4px solid #667eea; }
        .kpi-value { font-size: 28px; font-weight: bold; color: #667eea; }
        table { width: 100%; border-collapse: collapse; background: #f8f9fa; border-radius: 10px; overflow: hidden; }
        th { background: #667eea; color: white; padding: 12px; text-align: left; }
        td { padding: 12px; border-bottom: 1px solid #e0e0e0; }
        .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Rapport Analytique du Stock</h1>
          <p>Généré le ${currentDate}</p>
        </div>
        <div class="content">
          <div class="section">
            <h2 class="section-title">Vue d'ensemble</h2>
            <div class="stats-grid">
              <div class="stat-card"><div class="stat-value">${stats.totalArticles?.toLocaleString() || 0}</div><div>Articles en Stock</div></div>
              <div class="stat-card"><div class="stat-value">${stats.totalEntrees?.toLocaleString() || 0}</div><div>Réceptions (Mois)</div></div>
              <div class="stat-card"><div class="stat-value">${stats.totalSorties?.toLocaleString() || 0}</div><div>Sorties (Mois)</div></div>
              <div class="stat-card"><div class="stat-value">${stats.activeAlerts || 0}</div><div>Alertes Actives</div></div>
            </div>
          </div>
          <div class="section">
            <h2 class="section-title">Indicateurs clés</h2>
            <div class="kpi-grid">
              <div class="kpi-card"><div class="kpi-value">${kpis.stockTurnoverRate || 0}x</div><div>Rotation Stock</div></div>
              <div class="kpi-card"><div class="kpi-value">${(kpis.averageStockValue || 0).toLocaleString()} DH</div><div>Valeur moyenne/article</div></div>
              <div class="kpi-card"><div class="kpi-value">${kpis.monthsOfStock || 0} mois</div><div>Autonomie stock</div></div>
              <div class="kpi-card"><div class="kpi-value">${kpis.efficiency || 0}%</div><div>Efficacité stock</div></div>
            </div>
          </div>
        </div>
        <div class="footer"><p>Rapport généré automatiquement - ${new Date().getFullYear()}</p></div>
      </div>
    </body>
    </html>
  `;
  
  const blob = new Blob([reportHTML], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `rapport_stock_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

const Dashboard = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  const userRole = localStorage.getItem("user_role") || "magasinier";
  const isResponsable = userRole === "Responsable_magasin";
  const isMagasinier = userRole === "magasinier";
  const isAudit = userRole === "Responsable_Audit";

  const [stats, setStats] = useState({
    totalArticles: 0,
    totalEntrees: 0,
    totalSorties: 0,
    activeAlerts: 0,
    totalStockValue: 0,
    loading: true,
    error: null,
  });

  const [kpis, setKpis] = useState({
    stockTurnoverRate: 0,
    averageStockValue: 0,
    monthsOfStock: 0,
    criticalArticles: 0,
    outOfStockArticles: 0,
    expiringArticles: 0,
    monthlyGrowth: 0,
    efficiency: 0,
  });

  const [chartData, setChartData] = useState({
    monthlyMovements: [],
    storageCapacity: [],
    topArticles: [],
    recentActivity: { entrees: [], sorties: [] },
  });

  const navigate = useNavigate();
  const [scannerOpen, setScannerOpen] = useState(false);
  const [activityTab, setActivityTab] = useState("entrees");
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleArticleFound = (articleId) => {
    navigate(`/articles/${articleId}`);
  };

  const handleActivityTabChange = (event, newTab) => {
    if (newTab !== null) setActivityTab(newTab);
  };

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  const calculateKPIs = (articlesData, statsData, monthlyInternal, monthlyExternal) => {
    const totalStockValue = statsData?.total_stock_value || 0;
    const totalArticles = statsData?.total_articles || articlesData?.length || 1;
    
    const totalMouvements = (monthlyInternal || 0) + (monthlyExternal || 0);
    const avgMonthlyMovements = totalMouvements / 2 || 1;
    
    // Rotation du stock = (Mouvements annuels) / Nombre d'articles
    const annualMovements = avgMonthlyMovements * 12;
    const stockTurnoverRate = totalArticles > 0 ? (annualMovements / totalArticles) : 0;
    
    // Valeur moyenne par article
    const averageStockValue = totalArticles > 0 ? totalStockValue / totalArticles : 0;
    
    // Autonomie du stock (mois)
    const monthsOfStock = avgMonthlyMovements > 0 ? totalStockValue / avgMonthlyMovements : 0;
    
    // Croissance mensuelle
    const monthlyGrowth = monthlyInternal > 0 ? ((monthlyInternal - monthlyExternal) / monthlyInternal * 100) : 0;
    
    // Efficacité du stock
    const criticalArticles = articlesData?.filter(a => {
      const qty = a.quantite_stock || a.quantite_stock_actuel || 0;
      const seuil = a.seuil_securite || 0;
      return qty < seuil && qty > 0;
    }).length || 0;
    
    const outOfStockArticles = articlesData?.filter(a => {
      const qty = a.quantite_stock || a.quantite_stock_actuel || 0;
      return qty <= 0;
    }).length || 0;
    
    const efficiency = totalArticles > 0 ? ((totalArticles - criticalArticles - outOfStockArticles) / totalArticles * 100) : 0;
    
    // Articles proches de la date de péremption
    const expiringArticles = articlesData?.filter(a => {
      if (!a.date_peremption) return false;
      const daysLeft = Math.ceil((new Date(a.date_peremption) - new Date()) / (1000 * 60 * 60 * 24));
      return daysLeft <= 30 && daysLeft > 0;
    }).length || 0;
    
    return {
      totalArticles,
      totalStockValue,
      stockTurnoverRate: stockTurnoverRate.toFixed(2),
      averageStockValue: Math.round(averageStockValue),
      monthsOfStock: monthsOfStock.toFixed(1),
      monthlyGrowth: monthlyGrowth.toFixed(1),
      efficiency: Math.round(efficiency),
      criticalArticles,
      outOfStockArticles,
      expiringArticles,
    };
  };

  const fetchAllData = useCallback(async () => {
    try {
      setLoading(true);
      setStats(prev => ({ ...prev, error: null }));

      let statsData = {};
      let articlesData = [];
      let alertsData = [];
      let monthlyMovementsData = [];
      let storageCapacityData = [];
      let topArticlesData = [];
      let recentActivityData = { entrees: [], sorties: [] };
      let monthlyInternal = 0;
      let monthlyExternal = 0;

      // Récupérer les statistiques
      try {
        const res = await api.get("dashboard/stats/");
        statsData = res.data || {};
        monthlyInternal = statsData.monthly_internal || 0;
        monthlyExternal = statsData.monthly_external || 0;
      } catch (e) {
        console.warn("Stats endpoint failed:", e);
      }

      // Récupérer les articles
      try {
        const res = await api.get("articles/");
        articlesData = safeArray(res.data);
      } catch (e) {
        console.warn("Articles endpoint failed:", e);
      }

      // Récupérer les alertes
      try {
        const res = await api.get("articles/alerts/");
        alertsData = safeArray(res.data);
      } catch (e) {
        console.warn("Alerts endpoint failed:", e);
      }

      // Récupérer les mouvements mensuels
      try {
        const res = await api.get("charts/monthly-movements/");
        monthlyMovementsData = safeArray(res.data);
      } catch (e) {
        console.warn("Monthly movements endpoint failed:", e);
      }

      // Récupérer les capacités de stockage
      try {
        const res = await api.get("charts/storage-capacity/");
        storageCapacityData = safeArray(res.data);
      } catch (e) {
        console.warn("Storage capacity endpoint failed:", e);
      }

      // Récupérer les top articles
      try {
        const res = await api.get("charts/top-articles/");
        topArticlesData = safeArray(res.data);
      } catch (e) {
        console.warn("Top articles endpoint failed:", e);
      }

      // Récupérer les activités récentes
      try {
        const res = await api.get("charts/recent-activity/");
        recentActivityData = res.data || { entrees: [], sorties: [] };
      } catch (e) {
        console.warn("Recent activity endpoint failed:", e);
      }

      // Calculer les alertes actives
      const activeAlerts = alertsData.filter(alert => alert.priorite_alerte === 1).length;

      // Calculer les KPIs
      const calculatedKPIs = calculateKPIs(articlesData, statsData, monthlyInternal, monthlyExternal);

      // Mettre à jour les KPIs
      setKpis({
        stockTurnoverRate: calculatedKPIs.stockTurnoverRate,
        averageStockValue: calculatedKPIs.averageStockValue,
        monthsOfStock: calculatedKPIs.monthsOfStock,
        criticalArticles: calculatedKPIs.criticalArticles,
        outOfStockArticles: calculatedKPIs.outOfStockArticles,
        expiringArticles: calculatedKPIs.expiringArticles,
        monthlyGrowth: calculatedKPIs.monthlyGrowth,
        efficiency: calculatedKPIs.efficiency,
      });

      // Mettre à jour les stats
      setStats({
        totalArticles: calculatedKPIs.totalArticles,
        totalEntrees: monthlyInternal,
        totalSorties: monthlyExternal,
        activeAlerts: activeAlerts,
        totalStockValue: calculatedKPIs.totalStockValue,
        loading: false,
        error: null,
      });

      // Mettre à jour les données des graphiques
      setChartData({
        monthlyMovements: monthlyMovementsData,
        storageCapacity: storageCapacityData,
        topArticles: topArticlesData,
        recentActivity: recentActivityData,
      });
      
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setStats(prev => ({
        ...prev,
        loading: false,
        error: "Impossible de charger les données. Veuillez rafraîchir la page.",
      }));
    } finally {
      setLoading(false);
    }
  }, []);

  // Effet pour charger les données au montage et quand refreshKey change
  useEffect(() => {
    fetchAllData();
  }, [fetchAllData, refreshKey]);

  // Effet pour rafraîchir automatiquement toutes les 30 secondes
  useEffect(() => {
    const interval = setInterval(() => {
      fetchAllData();
    }, 30000); // Rafraîchit toutes les 30 secondes
    
    return () => clearInterval(interval);
  }, [fetchAllData]);

  const getLineChartData = () => {
    const movements = chartData.monthlyMovements || [];
    if (!movements.length) {
      return {
        months: ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun"],
        entrees: [0, 0, 0, 0, 0, 0],
        sorties: [0, 0, 0, 0, 0, 0],
      };
    }
    return {
      months: movements.map((item) => item.month || ""),
      entrees: movements.map((item) => item.entrees || 0),
      sorties: movements.map((item) => item.sorties || 0),
    };
  };

  const getBarChartData = () => {
    const capacity = chartData.storageCapacity || [];
    if (!capacity.length) {
      return {
        zones: ["Préparation", "Stockage", "Retours"],
        used: [0, 0, 0],
        available: [0, 0, 0],
      };
    }
    return {
      zones: capacity.map((item) => item.zone || ""),
      used: capacity.map((item) => item.used || 0),
      available: capacity.map((item) => item.available || 0),
    };
  };

  const lineData = getLineChartData();
  const barData = getBarChartData();

  const currentActivities = activityTab === "entrees" 
    ? (chartData.recentActivity?.entrees || []) 
    : (chartData.recentActivity?.sorties || []);

  const getActivityIcon = (type) => {
    if (activityTab === "entrees") {
      return type === "transfert" ? "🔄" : type === "retour" ? "↩️" : "📦";
    } else {
      return type === "vente" ? "💰" : type === "transfert" ? "🔄" : "📤";
    }
  };

  const getActivityColor = () => {
    return activityTab === "entrees" ? colors.greenAccent[500] : colors.redAccent[500];
  };

  const handleExport = () => {
    generateReport(stats, kpis, chartData, lineData, barData);
  };

  if (loading) {
    return (
      <Box m="20px" display="flex" justifyContent="center" alignItems="center" height="80vh">
        <CircularProgress />
        <Typography variant="h5" sx={{ ml: 2 }}>
          Chargement du dashboard...
        </Typography>
      </Box>
    );
  }

  if (stats.error) {
    return (
      <Box m="20px" display="flex" justifyContent="center" alignItems="center" height="80vh" flexDirection="column">
        <Typography variant="h5" color="error" sx={{ mb: 2 }}>
          {stats.error}
        </Typography>
        <Button variant="contained" onClick={handleRefresh} startIcon={<RefreshIcon />}>
          Réessayer
        </Button>
      </Box>
    );
  }

  return (
    <Box m="20px">
      {/* HEADER */}
      <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" mb="20px">
        <Header title="DASHBOARD ANALYTIQUE" subtitle="Performance et indicateurs clés" />
        <Box display="flex" gap={2}>
          <Button
            sx={{
              backgroundColor: colors.secondary[500],
              color: "#ffffff",
              fontSize: "14px",
              fontWeight: "bold",
              padding: "10px 20px",
            }}
            startIcon={<QrCodeScannerIcon />}
            onClick={() => setScannerOpen(true)}
          >
            Scanner QR
          </Button>
          <Button
            onClick={handleExport}
            sx={{
              backgroundColor: colors.blueAccent[500],
              color: "#ffffff",
              fontSize: "14px",
              fontWeight: "bold",
              padding: "10px 20px",
            }}
          >
            <DownloadOutlinedIcon sx={{ mr: "10px" }} />
            Exporter Rapport
          </Button>
          <IconButton onClick={handleRefresh}>
            <RefreshIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Main Stats Cards */}
      <Grid container spacing={3} mb="30px">
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, bgcolor: colors.primary[400], borderRadius: 2 }}>
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
              <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>
                ARTICLES EN STOCK
              </Typography>
              <InboxOutlinedIcon sx={{ color: colors.greenAccent[500], fontSize: 32 }} />
            </Box>
            <Typography variant="h2" sx={{ color: colors.grey[100], fontWeight: "bold", mb: 1 }}>
              {stats.totalArticles?.toLocaleString() || '0'}
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, bgcolor: colors.primary[400], borderRadius: 2 }}>
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
              <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>
                RÉCEPTIONS (MOIS)
              </Typography>
              <ArrowCircleDownOutlinedIcon sx={{ color: colors.greenAccent[500], fontSize: 32 }} />
            </Box>
            <Typography variant="h2" sx={{ color: colors.grey[100], fontWeight: "bold", mb: 1 }}>
              {stats.totalEntrees?.toLocaleString() || '0'}
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, bgcolor: colors.primary[400], borderRadius: 2 }}>
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
              <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>
                SORTIES (MOIS)
              </Typography>
              <ArrowCircleUpOutlinedIcon sx={{ color: colors.greenAccent[500], fontSize: 32 }} />
            </Box>
            <Typography variant="h2" sx={{ color: colors.grey[100], fontWeight: "bold", mb: 1 }}>
              {stats.totalSorties?.toLocaleString() || '0'}
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, bgcolor: colors.primary[400], borderRadius: 2 }}>
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
              <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>
                ALERTES ACTIVES
              </Typography>
              <GppMaybeOutlinedIcon sx={{ 
                color: (stats.activeAlerts || 0) > 0 ? colors.redAccent[500] : colors.greenAccent[500], 
                fontSize: 32 
              }} />
            </Box>
            <Typography variant="h2" sx={{ 
              color: (stats.activeAlerts || 0) > 0 ? colors.redAccent[500] : colors.greenAccent[500], 
              fontWeight: "bold", 
              mb: 1 
            }}>
              {stats.activeAlerts?.toLocaleString() || '0'}
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* KPI Cards */}
      {(isResponsable || isAudit) && (
        <Grid container spacing={3} mb="30px">
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ bgcolor: colors.primary[400] }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>
                      Rotation Stock
                    </Typography>
                    <Typography variant="h4" fontWeight="bold" sx={{ color: colors.greenAccent[500] }}>
                      {kpis.stockTurnoverRate || '0.00'}x
                    </Typography>
                    <Typography variant="caption" sx={{ color: colors.grey[200] }}>
                      Taux de rotation annuel
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: colors.greenAccent[500] }}>
                    <SpeedIcon />
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ bgcolor: colors.primary[400] }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>
                      Valeur Moyenne/Article
                    </Typography>
                    <Typography variant="h4" fontWeight="bold" sx={{ color: colors.blueAccent[500] }}>
                      {(kpis.averageStockValue || 0).toLocaleString()} DH
                    </Typography>
                    <Typography variant="caption" sx={{ color: colors.grey[200] }}>
                      Par article en stock
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: colors.blueAccent[500] }}>
                    <AttachMoneyIcon />
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ bgcolor: colors.primary[400] }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>
                      Autonomie Stock
                    </Typography>
                    <Typography variant="h4" fontWeight="bold" sx={{ color: colors.orangeAccent[500] }}>
                      {kpis.monthsOfStock || '0'} mois
                    </Typography>
                    <Typography variant="caption" sx={{ color: colors.grey[200] }}>
                      Couverture estimée
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: colors.orangeAccent[500] }}>
                    <InventoryIcon />
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ bgcolor: colors.primary[400] }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>
                      Efficacité Stock
                    </Typography>
                    <Typography variant="h4" fontWeight="bold" sx={{ color: kpis.efficiency > 70 ? colors.greenAccent[500] : colors.orangeAccent[500] }}>
                      {kpis.efficiency || 0}%
                    </Typography>
                    <Typography variant="caption" sx={{ color: colors.grey[200] }}>
                      Taux de disponibilité
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: kpis.efficiency > 70 ? colors.greenAccent[500] : colors.orangeAccent[500] }}>
                    <CheckCircleIcon />
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Critical Indicators */}
      <Grid container spacing={3} mb="30px">
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, textAlign: "center", bgcolor: colors.primary[400] }}>
            <Typography variant="h3" sx={{ color: colors.redAccent[500], fontWeight: "bold" }}>
              {kpis.outOfStockArticles || 0}
            </Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100] }}>
              Articles en rupture
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, textAlign: "center", bgcolor: colors.primary[400] }}>
            <Typography variant="h3" sx={{ color: colors.orangeAccent[500], fontWeight: "bold" }}>
              {kpis.criticalArticles || 0}
            </Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100] }}>
              Stock critique
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, textAlign: "center", bgcolor: colors.primary[400] }}>
            <Typography variant="h3" sx={{ color: colors.secondary[500], fontWeight: "bold" }}>
              {kpis.expiringArticles || 0}
            </Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100] }}>
              Expire bientôt
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, textAlign: "center", bgcolor: colors.primary[400] }}>
            <Typography variant="h3" sx={{ color: kpis.monthlyGrowth >= 0 ? colors.greenAccent[500] : colors.redAccent[500], fontWeight: "bold" }}>
              {kpis.monthlyGrowth >= 0 ? `+${kpis.monthlyGrowth}` : kpis.monthlyGrowth}%
            </Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100] }}>
              Croissance mensuelle
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2, bgcolor: colors.primary[400] }}>
            <Typography variant="h5" sx={{ color: colors.grey[100], mb: 2 }}>
              Mouvements Mensuels
            </Typography>
            <Typography variant="h3" fontWeight="bold" sx={{ color: colors.greenAccent[500], mb: 2 }}>
              {(stats.totalStockValue || 0).toLocaleString()} DH
            </Typography>
            <Box height="300px">
              <LineChart isDashboard={true} data={lineData} />
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, bgcolor: colors.primary[400], height: "100%", display: "flex", flexDirection: "column" }}>
            <Typography variant="h5" sx={{ color: colors.grey[100], mb: 2 }}>
              Activités Récentes
            </Typography>
            <Box display="flex" justifyContent="center" mb={2}>
              <ToggleButtonGroup value={activityTab} exclusive onChange={handleActivityTabChange}>
                <ToggleButton value="entrees" sx={{ color: colors.grey[100] }}>
                  <ArrowCircleDownOutlinedIcon sx={{ mr: 1 }} />
                  Entrées
                </ToggleButton>
                <ToggleButton value="sorties" sx={{ color: colors.grey[100] }}>
                  <ArrowCircleUpOutlinedIcon sx={{ mr: 1 }} />
                  Sorties
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>
            <Box sx={{ flex: 1, overflow: "auto" }}>
              {currentActivities.length === 0 ? (
                <Box p="20px" textAlign="center">
                  <Typography sx={{ color: colors.grey[300] }}>Aucune activité récente</Typography>
                </Box>
              ) : (
                currentActivities.slice(0, 5).map((activity, i) => (
                  <Box
                    key={i}
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    borderBottom={`1px solid ${colors.primary[500]}`}
                    p="12px 0"
                  >
                    <Box display="flex" alignItems="center" gap="10px">
                      <Typography fontSize="24px">{getActivityIcon(activity.type)}</Typography>
                      <Box>
                        <Typography sx={{ color: colors.grey[100] }} variant="body2" fontWeight="500">
                          {activity.article || "Article inconnu"}
                        </Typography>
                        <Typography variant="caption" sx={{ color: getActivityColor() }}>
                          {activity.type || "N/A"}
                        </Typography>
                      </Box>
                    </Box>
                    <Typography variant="caption" sx={{ color: colors.grey[300] }}>
                      {activity.date || "N/A"}
                    </Typography>
                  </Box>
                ))
              )}
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2, bgcolor: colors.primary[400] }}>
            <Typography variant="h5" sx={{ color: colors.grey[100], mb: 2 }}>
              Capacités de Stockage par Zone
            </Typography>
            <Box height="300px">
              <BarChart isDashboard={true} data={barData} />
            </Box>
          </Paper>
        </Grid>

        {(isResponsable || isMagasinier) && (
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2, bgcolor: colors.primary[400] }}>
              <Typography variant="h5" sx={{ color: colors.grey[100], mb: 2 }}>
                Top Articles
              </Typography>
              {chartData.topArticles.length === 0 ? (
                <Box p="20px" textAlign="center">
                  <Typography sx={{ color: colors.grey[300] }}>Aucune donnée disponible</Typography>
                </Box>
              ) : (
                chartData.topArticles.slice(0, 5).map((article, i) => (
                  <Box
                    key={i}
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    borderBottom={`1px solid ${colors.primary[500]}`}
                    p="12px 0"
                  >
                    <Box>
                      <Typography sx={{ color: colors.greenAccent[500] }} variant="subtitle1" fontWeight="600">
                        {article.name || "N/A"}
                      </Typography>
                      <Typography sx={{ color: colors.grey[100] }} variant="body2">
                        {article.famille || "N/A"}
                      </Typography>
                    </Box>
                    <Chip
                      label={`${article.count || 0} mouvements`}
                      size="small"
                      sx={{ bgcolor: colors.blueAccent[500], color: "#fff" }}
                    />
                  </Box>
                ))
              )}
            </Paper>
          </Grid>
        )}
      </Grid>
      
      <QRScanner 
        open={scannerOpen} 
        onClose={() => setScannerOpen(false)} 
        onArticleFound={handleArticleFound}
      />
    </Box>
  );
};

export default Dashboard;