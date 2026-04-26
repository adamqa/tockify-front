import { Box, Typography, useTheme, Grid, Paper, Chip, Card, CardContent, LinearProgress, IconButton, Tooltip, Button, CircularProgress, Tabs, Tab, Badge, Avatar, Divider, Fade, Zoom } from "@mui/material";
import { tokens } from "../../theme";
import { useEffect, useState } from "react";
import Header from "../../components/Header";
import WarningIcon from "@mui/icons-material/Warning";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RefreshIcon from "@mui/icons-material/Refresh";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import EventBusyIcon from "@mui/icons-material/EventBusy";
import InventoryIcon from "@mui/icons-material/Inventory";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import api from "../../data/api";
import { PieChart, Pie as PieComponent, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend } from 'recharts';

const Alerts = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [tabValue, setTabValue] = useState(0);
  const [stats, setStats] = useState({
    critical: 0,
    warning: 0,
    normal: 0,
    expired: 0,
    expiringSoon: 0,
    lowStock: 0,
    outOfStock: 0,
    totalValue: 0
  });
  const [alertList, setAlertList] = useState([]);
  const [trendData, setTrendData] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const articlesRes = await api.get('articles/');
      const articlesData = articlesRes.data || [];
      
      setArticles(articlesData);
      calculateAlerts(articlesData);
      generateTrendData(articlesData);
    } catch (error) {
      console.error('Error fetching articles:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateAlerts = (articlesData) => {
    const today = new Date();
    let critical = 0;
    let warning = 0;
    let normal = 0;
    let expired = 0;
    let expiringSoon = 0;
    let lowStock = 0;
    let outOfStock = 0;
    let totalValue = 0;
    const alerts = [];

    articlesData.forEach(article => {
      const quantity = article.quantite_stock || article.quantite_stock_actuel || 0;
      const seuil = article.seuil_securite || 0;
      const value = (article.valeur_stock || article.valeur_stock_actuel || 0);
      totalValue += value;
      
      // Stock alerts
      if (quantity <= 0) {
        outOfStock++;
        critical++;
        alerts.push({
          ...article,
          priority: 1,
          priorityLabel: 'CRITIQUE',
          alertType: 'rupture',
          message: `Rupture de stock`,
          details: `Stock: 0 ${article.unite_mesure}`,
          icon: '🚨'
        });
      } else if (quantity < seuil) {
        lowStock++;
        const percentage = ((seuil - quantity) / seuil) * 100;
        if (percentage > 50) {
          critical++;
          alerts.push({
            ...article,
            priority: 1,
            priorityLabel: 'CRITIQUE',
            alertType: 'stock_critique',
            message: `Stock très critique`,
            details: `Stock: ${quantity}/${seuil} ${article.unite_mesure}`,
            icon: '⚠️'
          });
        } else {
          warning++;
          alerts.push({
            ...article,
            priority: 2,
            priorityLabel: 'MOYEN',
            alertType: 'stock_faible',
            message: `Stock faible`,
            details: `Stock: ${quantity}/${seuil} ${article.unite_mesure}`,
            icon: '📉'
          });
        }
      } else {
        normal++;
      }
      
      // Expiration alerts
      if (article.date_peremption) {
        const expiryDate = new Date(article.date_peremption);
        const daysLeft = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
        
        if (daysLeft < 0) {
          expired++;
          alerts.push({
            ...article,
            priority: 1,
            priorityLabel: 'CRITIQUE',
            alertType: 'expired',
            message: `Produit périmé`,
            details: `Périmé depuis ${Math.abs(daysLeft)} jours`,
            icon: '❌'
          });
        } else if (daysLeft <= 30) {
          expiringSoon++;
          if (daysLeft <= 7) {
            critical++;
            alerts.push({
              ...article,
              priority: 1,
              priorityLabel: 'CRITIQUE',
              alertType: 'expiring_soon',
              message: `Expire dans ${daysLeft} jours`,
              details: `Date: ${article.date_peremption}`,
              icon: '⏰'
            });
          } else {
            warning++;
            alerts.push({
              ...article,
              priority: 2,
              priorityLabel: 'MOYEN',
              alertType: 'expiring_soon',
              message: `Expire dans ${daysLeft} jours`,
              details: `Date: ${article.date_peremption}`,
              icon: '📅'
            });
          }
        }
      }
    });

    setStats({
      critical,
      warning,
      normal,
      expired,
      expiringSoon,
      lowStock,
      outOfStock,
      totalValue: Math.round(totalValue)
    });
    setAlertList(alerts.sort((a, b) => a.priority - b.priority));
  };

  const generateTrendData = (articlesData) => {
    const categories = ['MP', 'PF', 'SPF', 'P.RECH', 'consommable'];
    const trendData = categories.map(cat => {
      const catArticles = articlesData.filter(a => a.famille === cat);
      const totalStock = catArticles.reduce((sum, a) => sum + (a.quantite_stock || a.quantite_stock_actuel || 0), 0);
      const criticalCount = catArticles.filter(a => {
        const qty = a.quantite_stock || a.quantite_stock_actuel || 0;
        const seuil = a.seuil_securite || 0;
        return qty < seuil;
      }).length;
      
      return {
        category: cat,
        stock: totalStock,
        critical: criticalCount,
        percentage: catArticles.length > 0 ? (criticalCount / catArticles.length) * 100 : 0
      };
    });
    setTrendData(trendData);
  };

  // Filtrage corrigé - utilise directement les onglets Tabs
  const getFilteredAlerts = () => {
    // Utiliser tabValue pour le filtrage (0=Toutes, 1=Stock, 2=Péremption, 3=Critiques)
    if (tabValue === 0) return alertList;
    if (tabValue === 1) return alertList.filter(a => a.alertType.includes('stock') || a.alertType === 'rupture');
    if (tabValue === 2) return alertList.filter(a => a.alertType.includes('expir'));
    if (tabValue === 3) return alertList.filter(a => a.priority === 1);
    return alertList;
  };

  const pieData = [
    { name: 'Critique', value: stats.critical, color: colors.redAccent[500] },
    { name: 'Alerte', value: stats.warning, color: colors.orangeAccent[500] },
    { name: 'Normal', value: stats.normal, color: colors.greenAccent[500] }
  ].filter(item => item.value > 0);

  const expirationData = [
    { name: 'Périmés', value: stats.expired, color: colors.redAccent[500] },
    { name: 'Expire bientôt', value: stats.expiringSoon, color: colors.orangeAccent[500] },
    { name: 'Valides', value: articles.length - stats.expired - stats.expiringSoon, color: colors.greenAccent[500] }
  ].filter(item => item.value > 0);

  const getAlertIcon = (alertType) => {
    const icons = {
      rupture: '🚨',
      stock_critique: '⚠️',
      stock_faible: '📉',
      expired: '❌',
      expiring_soon: '⏰'
    };
    return icons[alertType] || '📌';
  };

  const getBorderColor = (priority, alertType) => {
    if (priority === 1) return colors.redAccent[500];
    if (alertType === 'expired') return colors.secondary[500];
    return colors.orangeAccent[500];
  };

  if (loading) {
    return (
      <Box m="20px" display="flex" justifyContent="center" alignItems="center" height="75vh">
        <CircularProgress />
        <Typography variant="h5" sx={{ ml: 2, color: colors.grey[100] }}>Chargement des alertes...</Typography>
      </Box>
    );
  }

  const filteredAlerts = getFilteredAlerts();

  return (
    <Box m="20px">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb="20px" flexWrap="wrap">
        <Header title="ALERTES STOCK" subtitle="Surveillance intelligente des stocks et péremptions" />
        <Box display="flex" gap={1}>
          <Tooltip title="Rafraîchir">
            <IconButton onClick={fetchData} sx={{ color: colors.grey[100] }}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} mb="30px">
        <Grid item xs={12} sm={6} md={3}>
          <Zoom in={true} style={{ transitionDelay: '0ms' }}>
            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: colors.primary[400], borderLeft: `4px solid ${colors.redAccent[500]}`, position: 'relative', overflow: 'hidden' }}>
              <Box sx={{ position: 'absolute', top: 10, right: 10, opacity: 0.1 }}>
                <WarningIcon sx={{ fontSize: 60 }} />
              </Box>
              <Badge badgeContent={stats.critical} color="error" sx={{ '& .MuiBadge-badge': { fontSize: 12, height: 20, minWidth: 20 } }}>
                <WarningIcon sx={{ fontSize: 40, color: colors.redAccent[500] }} />
              </Badge>
              <Typography variant="h3" sx={{ color: colors.redAccent[500], fontWeight: "bold" }}>{stats.critical}</Typography>
              <Typography variant="body2" sx={{ color: colors.grey[100] }}>Alertes Critiques</Typography>
              {stats.critical > 0 && (
                <Chip size="small" label="Action requise" sx={{ mt: 1, bgcolor: colors.redAccent[500], color: "#ffffff", height: 20, fontSize: '10px' }} />
              )}
            </Paper>
          </Zoom>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Zoom in={true} style={{ transitionDelay: '100ms' }}>
            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: colors.primary[400], borderLeft: `4px solid ${colors.orangeAccent[500]}`, position: 'relative', overflow: 'hidden' }}>
              <Box sx={{ position: 'absolute', top: 10, right: 10, opacity: 0.1 }}>
                <NotificationsActiveIcon sx={{ fontSize: 60 }} />
              </Box>
              <Badge badgeContent={stats.warning} color="warning" sx={{ '& .MuiBadge-badge': { fontSize: 12, height: 20, minWidth: 20 } }}>
                <NotificationsActiveIcon sx={{ fontSize: 40, color: colors.orangeAccent[500] }} />
              </Badge>
              <Typography variant="h3" sx={{ color: colors.orangeAccent[500], fontWeight: "bold" }}>{stats.warning}</Typography>
              <Typography variant="body2" sx={{ color: colors.grey[100] }}>Alertes Moyennes</Typography>
            </Paper>
          </Zoom>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Zoom in={true} style={{ transitionDelay: '200ms' }}>
            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: colors.primary[400], borderLeft: `4px solid ${colors.greenAccent[500]}`, position: 'relative', overflow: 'hidden' }}>
              <Box sx={{ position: 'absolute', top: 10, right: 10, opacity: 0.1 }}>
                <CheckCircleIcon sx={{ fontSize: 60 }} />
              </Box>
              <CheckCircleIcon sx={{ fontSize: 40, color: colors.greenAccent[500] }} />
              <Typography variant="h3" sx={{ color: colors.greenAccent[500], fontWeight: "bold" }}>{stats.normal}</Typography>
              <Typography variant="body2" sx={{ color: colors.grey[100] }}>Stock Normal</Typography>
            </Paper>
          </Zoom>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Zoom in={true} style={{ transitionDelay: '300ms' }}>
            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: colors.primary[400], borderLeft: `4px solid ${colors.secondary[500]}`, position: 'relative', overflow: 'hidden' }}>
              <Box sx={{ position: 'absolute', top: 10, right: 10, opacity: 0.1 }}>
                <EventBusyIcon sx={{ fontSize: 60 }} />
              </Box>
              <EventBusyIcon sx={{ fontSize: 40, color: colors.secondary[500] }} />
              <Typography variant="h3" sx={{ color: colors.secondary[500], fontWeight: "bold" }}>{stats.expired + stats.expiringSoon}</Typography>
              <Typography variant="body2" sx={{ color: colors.grey[100] }}>Problèmes Péremption</Typography>
              {stats.expiringSoon > 0 && (
                <Chip size="small" label={`${stats.expiringSoon} à expirer`} sx={{ mt: 1, bgcolor: colors.orangeAccent[500], color: "#ffffff", height: 20, fontSize: '10px' }} />
              )}
            </Paper>
          </Zoom>
        </Grid>
      </Grid>

      {/* Value Card */}
      <Paper sx={{ p: 2, mb: 3, bgcolor: colors.primary[400], textAlign: 'center' }}>
        <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>Valeur totale du stock</Typography>
        <Typography variant="h3" sx={{ color: colors.greenAccent[500], fontWeight: "bold" }}>
          {stats.totalValue.toLocaleString()} DH
        </Typography>
        <LinearProgress variant="determinate" value={100} sx={{ mt: 1, height: 4, borderRadius: 2, bgcolor: colors.primary[500] }} />
      </Paper>

      {/* Charts Section */}
      <Grid container spacing={3} mb="30px">
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, bgcolor: colors.primary[400], height: '100%' }}>
            <Typography variant="h6" mb={2} textAlign="center" sx={{ color: colors.grey[100] }}>Distribution des Alertes</Typography>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <PieComponent
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </PieComponent>
                  <RechartsTooltip contentStyle={{ backgroundColor: colors.primary[500], color: colors.grey[100] }} />
                  <Legend wrapperStyle={{ color: colors.grey[100] }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <Box height={250} display="flex" alignItems="center" justifyContent="center">
                <Typography sx={{ color: colors.grey[200] }}>Aucune alerte</Typography>
              </Box>
            )}
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, bgcolor: colors.primary[400], height: '100%' }}>
            <Typography variant="h6" mb={2} textAlign="center" sx={{ color: colors.grey[100] }}>État des Péremptions</Typography>
            {expirationData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <PieComponent
                    data={expirationData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {expirationData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </PieComponent>
                  <RechartsTooltip contentStyle={{ backgroundColor: colors.primary[500], color: colors.grey[100] }} />
                  <Legend wrapperStyle={{ color: colors.grey[100] }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <Box height={250} display="flex" alignItems="center" justifyContent="center">
                <Typography sx={{ color: colors.grey[200] }}>Aucune donnée</Typography>
              </Box>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, bgcolor: colors.primary[400], height: '100%' }}>
            <Typography variant="h6" mb={2} textAlign="center" sx={{ color: colors.grey[100] }}>Stock par Catégorie</Typography>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={trendData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={colors.grey[400]} />
                <XAxis type="number" tick={{ fill: colors.grey[100] }} />
                <YAxis type="category" dataKey="category" tick={{ fill: colors.grey[100] }} />
                <RechartsTooltip contentStyle={{ backgroundColor: colors.primary[500], color: colors.grey[100] }} />
                <Bar dataKey="critical" fill={colors.redAccent[500]} name="Alertes" />
                <Bar dataKey="stock" fill={colors.greenAccent[500]} name="Stock total" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>

      {/* Filter Tabs - CORRIGÉS (supprimé le filtre en double) */}
      <Box sx={{ borderBottom: 1, borderColor: colors.primary[500], mb: 3 }}>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          <Tab label="Toutes les alertes" sx={{ color: colors.grey[100] }} />
          <Tab label="Alertes stock" sx={{ color: colors.grey[100] }} />
          <Tab label="Alertes péremption" sx={{ color: colors.grey[100] }} />
          <Tab label="Critiques" sx={{ color: colors.grey[100] }} />
        </Tabs>
      </Box>

      {/* Alert Cards - Sans fond coloré, juste une bordure */}
      {filteredAlerts.length > 0 ? (
        <Grid container spacing={2}>
          {filteredAlerts.map((alert, index) => (
            <Grid item xs={12} md={6} lg={4} key={index}>
              <Fade in={true} style={{ transitionDelay: `${index * 50}ms` }}>
                <Card sx={{ 
                  bgcolor: colors.primary[400],
                  border: `2px solid ${getBorderColor(alert.priority, alert.alertType)}`,
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 6
                  }
                }}>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                      <Box display="flex" alignItems="center" gap={1}>
                        <Typography variant="h2" sx={{ fontSize: '2rem' }}>
                          {getAlertIcon(alert.alertType)}
                        </Typography>
                        <Box>
                          <Typography variant="h6" fontWeight="bold" sx={{ color: colors.grey[100] }}>
                            {alert.nom_article}
                          </Typography>
                          <Typography variant="caption" sx={{ color: colors.grey[200] }}>
                            {alert.famille} • {alert.unite_mesure}
                          </Typography>
                        </Box>
                      </Box>
                      <Chip 
                        label={alert.priorityLabel} 
                        size="small" 
                        sx={{ bgcolor: alert.priority === 1 ? colors.redAccent[500] : colors.orangeAccent[500], color: '#ffffff', fontWeight: 'bold' }} 
                      />
                    </Box>
                    
                    <Divider sx={{ my: 1.5, borderColor: colors.primary[500] }} />
                    
                    <Typography variant="body2" sx={{ color: colors.grey[100], fontWeight: "500" }}>
                      {alert.message}
                    </Typography>
                    <Typography variant="caption" sx={{ color: colors.grey[200] }}>
                      {alert.details}
                    </Typography>
                    
                    <Box mt={2}>
                      <Chip 
                        size="small" 
                        label={alert.alertType === 'rupture' ? 'Rupture' : alert.alertType === 'stock_critique' ? 'Stock Critique' : alert.alertType === 'stock_faible' ? 'Stock Faible' : alert.alertType === 'expired' ? 'Périmé' : 'Expire bientôt'}
                        sx={{ bgcolor: getBorderColor(alert.priority, alert.alertType), color: '#ffffff' }}
                      />
                    </Box>
                    
                    {alert.alertType !== 'expired' && alert.quantite_stock && alert.seuil_securite && (
                      <Box mt={2}>
                        <LinearProgress 
                          variant="determinate" 
                          value={Math.min((alert.quantite_stock / alert.seuil_securite) * 100, 100)}
                          sx={{ height: 4, borderRadius: 2, bgcolor: colors.primary[500] }}
                        />
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Fade>
            </Grid>
          ))}
        </Grid>
      ) : (
        <Paper sx={{ p: 6, textAlign: 'center', bgcolor: colors.primary[400] }}>
          <CheckCircleIcon sx={{ fontSize: 80, color: colors.greenAccent[500], mb: 2, opacity: 0.8 }} />
          <Typography variant="h4" sx={{ color: colors.greenAccent[500] }} gutterBottom>✅ Tout est sous contrôle !</Typography>
          <Typography variant="body1" sx={{ color: colors.grey[200] }}>
            Aucune alerte active. Votre stock est bien géré.
          </Typography>
          <Button 
            variant="contained" 
            onClick={fetchData}
            sx={{ mt: 3, bgcolor: colors.greenAccent[500] }}
          >
            Rafraîchir
          </Button>
        </Paper>
      )}
    </Box>
  );
};

export default Alerts;