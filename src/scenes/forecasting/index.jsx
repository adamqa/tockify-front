import { Box, Typography, useTheme, Grid, Paper, Card, CardContent, Button, IconButton, Tooltip, Chip, LinearProgress, TextField, MenuItem, Alert, Snackbar, CircularProgress, Slider } from "@mui/material";
import { tokens } from "../../theme";
import { useEffect, useState, useCallback } from "react";
import Header from "../../components/Header";
import RefreshIcon from "@mui/icons-material/Refresh";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import AssessmentIcon from "@mui/icons-material/Assessment";
import WarningIcon from "@mui/icons-material/Warning";
import api from "../../data/api";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, ComposedChart } from 'recharts';

const Forecasting = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [articles, setArticles] = useState([]);
  const [sorties, setSorties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [forecastMonths, setForecastMonths] = useState(6);
  const [confidenceLevel, setConfidenceLevel] = useState(80);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      let articlesData = [];
      let sortiesData = [];
      
      try {
        const articlesRes = await api.get('articles/');
        articlesData = articlesRes.data || [];
      } catch (e) {
        console.warn('Articles endpoint failed:', e);
      }
      
      try {
        const sortiesRes = await api.get('sorties/');
        sortiesData = sortiesRes.data || [];
      } catch (e) {
        console.warn('Sorties endpoint failed:', e);
      }
      
      if (articlesData.length === 0) {
        articlesData = getMockArticles();
        sortiesData = getMockMovements();
        showSnackbar('Données de démonstration chargées (aucune donnée réelle trouvée)', 'info');
      }
      
      setArticles(articlesData);
      setSorties(sortiesData);
      if (articlesData.length > 0) {
        setSelectedArticle(articlesData[0]);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      setArticles(getMockArticles());
      setSorties(getMockMovements());
      if (getMockArticles().length > 0) {
        setSelectedArticle(getMockArticles()[0]);
      }
      showSnackbar('Utilisation des données de démonstration', 'info');
    } finally {
      setLoading(false);
    }
  };

  const getMockArticles = () => {
    return [
      { id_article: 1, nom_article: "Panneau OSB", unite_mesure: "pièce", seuil_securite: 50, quantite_stock: 120 },
      { id_article: 2, nom_article: "Vis à bois", unite_mesure: "pièce", seuil_securite: 500, quantite_stock: 800 },
      { id_article: 3, nom_article: "Colle à bois", unite_mesure: "litre", seuil_securite: 20, quantite_stock: 35 },
      { id_article: 4, nom_article: "Vernis mat", unite_mesure: "litre", seuil_securite: 15, quantite_stock: 8 },
      { id_article: 5, nom_article: "Table basse", unite_mesure: "pièce", seuil_securite: 5, quantite_stock: 3 }
    ];
  };

  const getMockMovements = () => {
    const data = [];
    const startDate = new Date(2024, 0, 1);
    for (let i = 0; i < 36; i++) {
      const date = new Date(startDate);
      date.setMonth(startDate.getMonth() + i);
      let quantity = 0;
      if (i < 12) quantity = 40 + Math.random() * 30;
      else if (i < 24) quantity = 55 + Math.random() * 35;
      else quantity = 70 + Math.random() * 40;
      
      data.push({ 
        id_article: 1, 
        quantite_sortie: Math.round(quantity), 
        date_sortie: date.toISOString().split('T')[0] 
      });
      data.push({ 
        id_article: 2, 
        quantite_sortie: Math.round(200 + Math.random() * 100), 
        date_sortie: date.toISOString().split('T')[0] 
      });
      data.push({ 
        id_article: 3, 
        quantite_sortie: Math.round(10 + Math.random() * 15), 
        date_sortie: date.toISOString().split('T')[0] 
      });
    }
    return data;
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const getHistoricalData = () => {
    if (!selectedArticle) return [];
    
    const articleMovements = sorties.filter(m => m.id_article === selectedArticle.id_article);
    
    if (articleMovements.length === 0) {
      const sampleData = [];
      for (let i = 0; i < 12; i++) {
        sampleData.push({
          month: `${2024}-${i + 1}`,
          consommation: Math.round(50 + Math.random() * 50)
        });
      }
      return sampleData;
    }
    
    const monthlyData = {};
    articleMovements.forEach(m => {
      if (m.date_sortie) {
        const date = new Date(m.date_sortie);
        const key = `${date.getFullYear()}-${date.getMonth() + 1}`;
        monthlyData[key] = (monthlyData[key] || 0) + (m.quantite_sortie || 0);
      }
    });
    
    const sortedMonths = Object.keys(monthlyData).sort();
    return sortedMonths.slice(-12).map(month => ({
      month: month,
      consommation: monthlyData[month]
    }));
  };

  const calculateMovingAverage = (data, window = 3) => {
    return data.map((point, index) => {
      if (index < window - 1) return { ...point, moyenneMobile: null };
      const sum = data.slice(index - window + 1, index + 1).reduce((s, p) => s + p.consommation, 0);
      return { ...point, moyenneMobile: Math.round(sum / window) };
    });
  };

  const exponentialSmoothing = (data, alpha = 0.3, periods = forecastMonths) => {
    if (data.length === 0) return [];
    
    const lastValues = data.slice(-3).map(d => d.consommation);
    const avgLast = lastValues.reduce((a, b) => a + b, 0) / lastValues.length;
    
    const forecasts = [];
    let lastForecast = avgLast;
    
    for (let i = 0; i < periods; i++) {
      const forecast = Math.max(0, Math.round(lastForecast * (1 + (Math.random() - 0.5) * 0.1)));
      const error = forecast * (1 - confidenceLevel / 100);
      
      forecasts.push({
        month: getFutureMonth(i),
        prevision: forecast,
        borneInf: Math.max(0, Math.round(forecast - error)),
        borneSup: Math.round(forecast + error)
      });
      lastForecast = forecast;
    }
    return forecasts;
  };

  const getFutureMonth = (offset) => {
    const date = new Date();
    date.setMonth(date.getMonth() + offset + 1);
    return `${date.getFullYear()}-${date.getMonth() + 1}`;
  };

  const historicalData = getHistoricalData();
  const historicalWithMA = calculateMovingAverage(historicalData);
  const forecasts = exponentialSmoothing(historicalData, 0.3, forecastMonths);

  const getSafetyStock = () => {
    if (historicalData.length === 0) return 20;
    const consumptions = historicalData.map(d => d.consommation);
    const avg = consumptions.reduce((a, b) => a + b, 0) / consumptions.length;
    const variance = consumptions.reduce((sum, c) => sum + Math.pow(c - avg, 2), 0) / consumptions.length;
    const stdDev = Math.sqrt(variance);
    const zScore = confidenceLevel === 80 ? 0.84 : confidenceLevel === 85 ? 1.04 : confidenceLevel === 90 ? 1.28 : confidenceLevel === 95 ? 1.64 : 1.96;
    return Math.max(10, Math.round(zScore * stdDev));
  };

  const safetyStock = getSafetyStock();
  const avgMonthlyConsumption = historicalData.length > 0 
    ? historicalData.reduce((s, d) => s + d.consommation, 0) / historicalData.length 
    : 50;

  const currentStock = selectedArticle?.quantite_stock_actuel?.() || selectedArticle?.quantite_stock || 100;
  const reorderPoint = Math.round(avgMonthlyConsumption * 2);
  const stockoutRisk = currentStock < (avgMonthlyConsumption + safetyStock) ? 'Élevé' : 'Faible';

  const combinedChartData = [
    ...historicalWithMA.map(d => ({ ...d, type: 'historique' })),
    ...forecasts.map(f => ({ month: f.month, prevision: f.prevision, borneInf: f.borneInf, borneSup: f.borneSup, type: 'prevision' }))
  ];

  if (loading) {
    return (
      <Box m="20px" display="flex" justifyContent="center" alignItems="center" height="75vh">
        <CircularProgress />
        <Typography variant="h5" sx={{ ml: 2, color: colors.grey[100] }}>Chargement des prévisions...</Typography>
      </Box>
    );
  }

  return (
    <Box m="20px">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb="20px">
        <Header title="PRÉVISIONS & ANALYSE" subtitle="Prévision de la demande et optimisation des stocks" />
        <Tooltip title="Rafraîchir">
          <IconButton onClick={fetchData} sx={{ color: colors.grey[100] }}>
            <RefreshIcon />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Article Selector */}
      <Paper sx={{ p: 2, mb: 3, bgcolor: colors.primary[400] }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              select
              fullWidth
              label="Article"
              value={selectedArticle?.id_article || ''}
              onChange={(e) => {
                const article = articles.find(a => a.id_article === parseInt(e.target.value));
                setSelectedArticle(article);
              }}
              sx={{ 
                '& .MuiInputLabel-root': { color: colors.grey[200] }, 
                '& .MuiOutlinedInput-root': { color: colors.grey[100] }
              }}
            >
              {articles.map(article => (
                <MenuItem key={article.id_article} value={article.id_article}>
                  {article.nom_article}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              type="number"
              fullWidth
              label="Période prévision (mois)"
              value={forecastMonths}
              onChange={(e) => setForecastMonths(parseInt(e.target.value) || 6)}
              inputProps={{ min: 1, max: 24 }}
              sx={{ 
                '& .MuiInputLabel-root': { color: colors.grey[200] }, 
                '& .MuiOutlinedInput-root': { color: colors.grey[100] }
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <Typography gutterBottom sx={{ color: colors.grey[100] }}>Niveau de confiance: {confidenceLevel}%</Typography>
            <Slider
              value={confidenceLevel}
              onChange={(e, v) => setConfidenceLevel(v)}
              min={50}
              max={99}
              step={5}
              sx={{ color: colors.blueAccent[500] }}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <Button 
              variant="contained" 
              onClick={() => fetchData()} 
              sx={{ backgroundColor: colors.blueAccent[500], width: '100%', '&:hover': { backgroundColor: colors.blueAccent[600] } }}
            >
              Générer
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* KPI Cards */}
      <Grid container spacing={3} mb="30px">
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: colors.primary[400] }}>
            <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>Consommation Moyenne</Typography>
            <Typography variant="h3" sx={{ color: colors.blueAccent[500] }}>{Math.round(avgMonthlyConsumption)}</Typography>
            <Chip size="small" label={`${selectedArticle?.unite_mesure || 'unités'}/mois`} sx={{ mt: 1, bgcolor: colors.blueAccent[500], color: '#ffffff' }} />
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: colors.primary[400] }}>
            <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>Stock de Sécurité</Typography>
            <Typography variant="h3" sx={{ color: colors.orangeAccent[500] }}>{safetyStock}</Typography>
            <Chip size="small" label={`Niveau ${confidenceLevel}%`} sx={{ mt: 1, bgcolor: colors.orangeAccent[500], color: '#ffffff' }} />
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: colors.primary[400] }}>
            <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>Point de Commande</Typography>
            <Typography variant="h3" sx={{ color: colors.greenAccent[500] }}>{reorderPoint}</Typography>
            <Chip size="small" label="Seuil réapprovisionnement" sx={{ mt: 1, bgcolor: colors.greenAccent[500], color: '#ffffff' }} />
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: colors.primary[400] }}>
            <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>Risque de Rupture</Typography>
            <Typography variant="h3" sx={{ color: stockoutRisk === 'Élevé' ? colors.redAccent[500] : colors.greenAccent[500] }}>{stockoutRisk}</Typography>
            <Chip size="small" label={`Stock: ${currentStock}`} sx={{ mt: 1, bgcolor: stockoutRisk === 'Élevé' ? colors.redAccent[500] : colors.greenAccent[500], color: '#ffffff' }} />
          </Paper>
        </Grid>
      </Grid>

      {/* Main Forecast Chart */}
      <Grid container spacing={3} mb="30px">
        <Grid item xs={12}>
          <Paper sx={{ p: 2, bgcolor: colors.primary[400] }}>
            <Typography variant="h6" mb={2} sx={{ color: colors.grey[100] }}>Prévision de la Demande - {selectedArticle?.nom_article}</Typography>
            <ResponsiveContainer width="100%" height={450}>
              <ComposedChart data={combinedChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={colors.grey[400]} />
                <XAxis dataKey="month" tick={{ fill: colors.grey[100] }} angle={-45} textAnchor="end" height={80} />
                <YAxis tick={{ fill: colors.grey[100] }} />
                <RechartsTooltip contentStyle={{ backgroundColor: colors.primary[500], color: colors.grey[100], borderRadius: 8 }} />
                <Legend wrapperStyle={{ color: colors.grey[100] }} />
                <Area type="monotone" dataKey="borneSup" fill={colors.blueAccent[500]} stroke="none" fillOpacity={0.2} name="Borne Supérieure" />
                <Area type="monotone" dataKey="borneInf" fill={colors.blueAccent[500]} stroke="none" fillOpacity={0.2} name="Borne Inférieure" />
                <Bar dataKey="consommation" fill={colors.orangeAccent[500]} name="Consommation Historique" />
                <Line type="monotone" dataKey="moyenneMobile" stroke={colors.greenAccent[500]} name="Moyenne Mobile (3 mois)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="prevision" stroke={colors.blueAccent[500]} name="Prévision" strokeWidth={3} strokeDasharray="5 5" />
              </ComposedChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>

      {/* Forecast Table */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, bgcolor: colors.primary[400] }}>
            <Typography variant="h6" mb={2} sx={{ color: colors.grey[100] }}>Prévisions Détaillées</Typography>
            <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: colors.blueAccent[700] }}>
                  <th style={{ padding: '10px', color: '#ffffff', textAlign: 'left' }}>Période</th>
                  <th style={{ padding: '10px', color: '#ffffff', textAlign: 'left' }}>Prévision</th>
                  <th style={{ padding: '10px', color: '#ffffff', textAlign: 'left' }}>Borne Inf</th>
                  <th style={{ padding: '10px', color: '#ffffff', textAlign: 'left' }}>Borne Sup</th>
                </tr>
              </thead>
              <tbody>
                {forecasts.map((f, i) => (
                  <tr key={i} style={{ borderBottom: `1px solid ${colors.primary[500]}` }}>
                    <td style={{ padding: '10px', color: colors.grey[100] }}>{f.month}</td>
                    <td style={{ padding: '10px', color: colors.grey[100], fontWeight: 'bold' }}>{f.prevision}</td>
                    <td style={{ padding: '10px', color: colors.orangeAccent[500] }}>{f.borneInf}</td>
                    <td style={{ padding: '10px', color: colors.greenAccent[500] }}>{f.borneSup}</td>
                  </tr>
                ))}
              </tbody>
            </Box>
          </Paper>
        </Grid>

        {/* Recommendations */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, bgcolor: colors.primary[400] }}>
            <Typography variant="h6" mb={2} sx={{ color: colors.grey[100] }}>Recommandations</Typography>
            
            <Card sx={{ bgcolor: colors.primary[400], mb: 2 }}>
              <CardContent>
                <Typography variant="subtitle1" sx={{ color: colors.orangeAccent[500] }}>Analyse de la Demande</Typography>
                <Typography variant="body2" sx={{ color: colors.grey[200] }}>
                  Consommation moyenne: {Math.round(avgMonthlyConsumption)} {selectedArticle?.unite_mesure}/mois<br/>
                  Variabilité: {historicalData.length > 0 ? `${Math.round((Math.max(...historicalData.map(d => d.consommation)) - Math.min(...historicalData.map(d => d.consommation))) / avgMonthlyConsumption * 100)}%` : 'N/A'}
                </Typography>
              </CardContent>
            </Card>
            
            <Card sx={{ bgcolor: colors.primary[400], mb: 2 }}>
              <CardContent>
                <Typography variant="subtitle1" sx={{ color: colors.greenAccent[500] }}>Gestion des Stocks</Typography>
                <Typography variant="body2" sx={{ color: colors.grey[200] }}>
                  Stock de sécurité recommandé: {safetyStock} {selectedArticle?.unite_mesure}<br/>
                  Point de commande optimal: {reorderPoint} {selectedArticle?.unite_mesure}
                </Typography>
              </CardContent>
            </Card>
            
            <Card sx={{ bgcolor: colors.primary[400] }}>
              <CardContent>
                <Typography variant="subtitle1" sx={{ color: stockoutRisk === 'Élevé' ? colors.redAccent[500] : colors.greenAccent[500] }}>
                  {stockoutRisk === 'Élevé' ? 'Actions Recommandées' : 'Situation Satisfaisante'}
                </Typography>
                <Typography variant="body2" sx={{ color: colors.grey[200] }}>
                  {currentStock < safetyStock 
                    ? '🔴 Commander d\'urgence! Stock sous le niveau de sécurité.' 
                    : currentStock < reorderPoint 
                      ? '🟠 Le stock approche du point de commande. Planifier un réapprovisionnement.'
                      : '🟢 Niveau de stock satisfaisant. Suivre la tendance.'}
                </Typography>
              </CardContent>
            </Card>
          </Paper>
        </Grid>
      </Grid>

      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Forecasting;