import React, { useEffect, useState } from "react";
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
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import InventoryIcon from "@mui/icons-material/Inventory";
import SpeedIcon from "@mui/icons-material/Speed";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import WarningIcon from "@mui/icons-material/Warning";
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
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 40px 20px;
        }
        
        .container {
          max-width: 1200px;
          margin: 0 auto;
          background: white;
          border-radius: 20px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.3);
          overflow: hidden;
        }
        
        .header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 40px;
          text-align: center;
        }
        
        .header h1 {
          font-size: 32px;
          margin-bottom: 10px;
        }
        
        .header p {
          font-size: 14px;
          opacity: 0.9;
        }
        
        .content {
          padding: 40px;
        }
        
        .section {
          margin-bottom: 40px;
        }
        
        .section-title {
          font-size: 24px;
          color: #333;
          margin-bottom: 20px;
          padding-bottom: 10px;
          border-bottom: 3px solid #667eea;
        }
        
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }
        
        .stat-card {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 25px;
          border-radius: 15px;
          text-align: center;
          box-shadow: 0 5px 15px rgba(0,0,0,0.1);
          transition: transform 0.3s;
        }
        
        .stat-card:hover {
          transform: translateY(-5px);
        }
        
        .stat-value {
          font-size: 36px;
          font-weight: bold;
          margin-bottom: 10px;
        }
        
        .stat-label {
          font-size: 14px;
          opacity: 0.9;
        }
        
        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
          margin-bottom: 30px;
        }
        
        .kpi-card {
          background: #f8f9fa;
          padding: 20px;
          border-radius: 10px;
          text-align: center;
          border-left: 4px solid #667eea;
        }
        
        .kpi-value {
          font-size: 28px;
          font-weight: bold;
          color: #667eea;
          margin-bottom: 5px;
        }
        
        .kpi-label {
          font-size: 12px;
          color: #666;
        }
        
        .indicators-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
          margin-bottom: 30px;
        }
        
        .indicator-card {
          padding: 20px;
          border-radius: 10px;
          text-align: center;
        }
        
        .indicator-critical {
          background: #fee;
          border: 1px solid #fcc;
        }
        
        .indicator-warning {
          background: #fff3e0;
          border: 1px solid #ffe0b3;
        }
        
        .indicator-value {
          font-size: 32px;
          font-weight: bold;
          margin-bottom: 5px;
        }
        
        .chart-container {
          background: #f8f9fa;
          padding: 20px;
          border-radius: 10px;
          margin-bottom: 20px;
        }
        
        .chart-title {
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 15px;
          color: #333;
        }
        
        .activity-list {
          background: #f8f9fa;
          border-radius: 10px;
          padding: 20px;
        }
        
        .activity-item {
          padding: 15px;
          border-bottom: 1px solid #e0e0e0;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .activity-item:last-child {
          border-bottom: none;
        }
        
        .activity-name {
          font-weight: 500;
          color: #333;
        }
        
        .activity-type {
          font-size: 12px;
          color: #667eea;
        }
        
        .activity-date {
          font-size: 12px;
          color: #999;
        }
        
        .table-container {
          overflow-x: auto;
        }
        
        table {
          width: 100%;
          border-collapse: collapse;
          background: #f8f9fa;
          border-radius: 10px;
          overflow: hidden;
        }
        
        th {
          background: #667eea;
          color: white;
          padding: 12px;
          text-align: left;
          font-weight: 600;
        }
        
        td {
          padding: 12px;
          border-bottom: 1px solid #e0e0e0;
        }
        
        .footer {
          background: #f8f9fa;
          padding: 20px;
          text-align: center;
          color: #666;
          font-size: 12px;
        }
        
        .badge {
          display: inline-block;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: bold;
        }
        
        .badge-positive {
          background: #d4edda;
          color: #155724;
        }
        
        .badge-negative {
          background: #f8d7da;
          color: #721c24;
        }
        
        .badge-neutral {
          background: #e2e3e5;
          color: #383d41;
        }
        
        @media print {
          body {
            background: white;
            padding: 0;
          }
          .container {
            box-shadow: none;
          }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Rapport Analytique du Stock</h1>
          <p>Généré le ${currentDate}</p>
        </div>
        
        <div class="content">
          <!-- Section 1: Vue d'ensemble -->
          <div class="section">
            <h2 class="section-title">Vue d'ensemble</h2>
            <div class="stats-grid">
              <div class="stat-card">
                <div class="stat-value">${stats.totalArticles.toLocaleString()}</div>
                <div class="stat-label">Articles en Stock</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">${stats.totalEntrees.toLocaleString()}</div>
                <div class="stat-label">Réceptions (Mois)</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">${stats.totalSorties.toLocaleString()}</div>
                <div class="stat-label">Sorties (Mois)</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">${stats.activeAlerts}</div>
                <div class="stat-label">Alertes Actives</div>
              </div>
            </div>
          </div>
          
          <!-- Section 2: Indicateurs clés de performance -->
          <div class="section">
            <h2 class="section-title">Indicateurs clés de performance</h2>
            <div class="kpi-grid">
              <div class="kpi-card">
                <div class="kpi-value">${kpis.stockTurnoverRate}x</div>
                <div class="kpi-label">Rotation du Stock</div>
              </div>
              <div class="kpi-card">
                <div class="kpi-value">${kpis.averageStockValue.toLocaleString()} DH</div>
                <div class="kpi-label">Valeur moyenne par article</div>
              </div>
              <div class="kpi-card">
                <div class="kpi-value">${kpis.monthsOfStock} mois</div>
                <div class="kpi-label">Autonomie du stock</div>
              </div>
              <div class="kpi-card">
                <div class="kpi-value">${kpis.efficiency}%</div>
                <div class="kpi-label">Efficacité du stock</div>
              </div>
              <div class="kpi-card">
                <div class="kpi-value">${kpis.monthlyGrowth >= 0 ? `+${kpis.monthlyGrowth}` : kpis.monthlyGrowth}%</div>
                <div class="kpi-label">Croissance mensuelle</div>
              </div>
              <div class="kpi-card">
                <div class="kpi-value">${stats.totalStockValue.toLocaleString()} DH</div>
                <div class="kpi-label">Valeur totale du stock</div>
              </div>
            </div>
          </div>
          
          <!-- Section 3: Indicateurs critiques -->
          <div class="section">
            <h2 class="section-title">Indicateurs critiques</h2>
            <div class="indicators-grid">
              <div class="indicator-card indicator-critical">
                <div class="indicator-value" style="color: #dc3545;">${kpis.outOfStockArticles}</div>
                <div style="color: #666;">Articles en rupture</div>
              </div>
              <div class="indicator-card indicator-warning">
                <div class="indicator-value" style="color: #ff9800;">${kpis.criticalArticles}</div>
                <div style="color: #666;">Stock critique</div>
              </div>
              <div class="indicator-card indicator-warning">
                <div class="indicator-value" style="color: #ffc107;">${kpis.expiringArticles}</div>
                <div style="color: #666;">Expire bientôt</div>
              </div>
            </div>
          </div>
          
          <!-- Section 4: Mouvements mensuels -->
          <div class="section">
            <h2 class="section-title">Mouvements mensuels</h2>
            <div class="chart-container">
              <div class="chart-title">Évolution des entrées et sorties</div>
              <table>
                <thead>
                  <tr><th>Mois</th><th>Entrées</th><th>Sorties</th></tr>
                </thead>
                <tbody>
                  ${lineData.months.map((month, idx) => `
                    <tr>
                      <td>${month}</td>
                      <td>${lineData.entrees[idx]}</td>
                      <td>${lineData.sorties[idx]}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
          
          <!-- Section 5: Stockage par zone -->
          <div class="section">
            <h2 class="section-title">Capacités de stockage par zone</h2>
            <div class="chart-container">
              <div class="chart-title">Utilisation des zones de stockage</div>
              <table>
                <thead>
                  <tr><th>Zone</th><th>Utilisé</th><th>Disponible</th><th>Taux d'utilisation</th></tr>
                </thead>
                <tbody>
                  ${barData.zones.map((zone, idx) => {
                    const total = barData.used[idx] + barData.available[idx];
                    const percent = total > 0 ? Math.round((barData.used[idx] / total) * 100) : 0;
                    return `
                      <tr>
                        <td>${zone}</td>
                        <td>${barData.used[idx]}</td>
                        <td>${barData.available[idx]}</td>
                        <td>
                          <div style="background: #e0e0e0; border-radius: 10px; overflow: hidden;">
                            <div style="background: #667eea; width: ${percent}%; height: 20px; border-radius: 10px; text-align: center; color: white; font-size: 11px; line-height: 20px;">${percent}%</div>
                          </div>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
          
          <!-- Section 6: Top articles -->
          <div class="section">
            <h2 class="section-title">Top articles</h2>
            <div class="activity-list">
              ${chartData.topArticles.length === 0 ? '<p>Aucune donnée disponible</p>' : `
                <table>
                  <thead>
                    <tr><th>Article</th><th>Famille</th><th>Mouvements</th></tr>
                  </thead>
                  <tbody>
                    ${chartData.topArticles.slice(0, 10).map(article => `
                      <tr>
                        <td><strong>${article.name || 'N/A'}</strong></td>
                        <td>${article.famille || 'N/A'}</td>
                        <td><span class="badge badge-positive">${article.count || 0} mouvements</span></td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              `}
            </div>
          </div>
          
          <!-- Section 7: Activités récentes -->
          <div class="section">
            <h2 class="section-title">Activités récentes</h2>
            <div class="activity-list">
              <h3 style="margin-bottom: 15px; color: #28a745;"> Entrées récentes</h3>
              ${chartData.recentActivity?.entrees?.length === 0 ? '<p>Aucune entrée récente</p>' : `
                ${chartData.recentActivity?.entrees?.slice(0, 5).map(activity => `
                  <div class="activity-item">
                    <div>
                      <div class="activity-name">${activity.article || 'Article inconnu'}</div>
                      <div class="activity-type">${activity.type || 'N/A'}</div>
                    </div>
                    <div class="activity-date">${activity.date || 'N/A'}</div>
                  </div>
                `).join('')}
              `}
              
              <h3 style="margin: 20px 0 15px; color: #dc3545;"> Sorties récentes</h3>
              ${chartData.recentActivity?.sorties?.length === 0 ? '<p>Aucune sortie récente</p>' : `
                ${chartData.recentActivity?.sorties?.slice(0, 5).map(activity => `
                  <div class="activity-item">
                    <div>
                      <div class="activity-name">${activity.article || 'Article inconnu'}</div>
                      <div class="activity-type">${activity.type || 'N/A'}</div>
                    </div>
                    <div class="activity-date">${activity.date || 'N/A'}</div>
                  </div>
                `).join('')}
              `}
            </div>
          </div>
          
          <!-- Section 8: Résumé exécutif -->
          <div class="section">
            <h2 class="section-title"> Résumé exécutif</h2>
            <div class="chart-container">
              <div style="line-height: 1.8;">
                <p><strong> Points positifs :</strong></p>
                <ul style="margin-left: 20px; margin-bottom: 15px;">
                  <li>Valeur totale du stock : ${stats.totalStockValue.toLocaleString()} DH</li>
                  <li>Rotation du stock : ${kpis.stockTurnoverRate}x par an</li>
                  <li>Efficacité globale : ${kpis.efficiency}%</li>
                </ul>
                
                <p><strong> Points d'attention :</strong></p>
                <ul style="margin-left: 20px; margin-bottom: 15px;">
                  <li>${kpis.outOfStockArticles} articles en rupture de stock</li>
                  <li>${kpis.criticalArticles} articles avec stock critique</li>
                  <li>${kpis.expiringArticles} articles proches de la date de péremption</li>
                  <li>${stats.activeAlerts} alertes actives nécessitant une attention immédiate</li>
                </ul>
                
                <p><strong> Recommandations :</strong></p>
                <ul style="margin-left: 20px;">
                  <li>Priorité sur le réapprovisionnement des ${kpis.outOfStockArticles} articles en rupture</li>
                  <li>Revue des seuils de sécurité pour les articles critiques</li>
                  <li>Plan de gestion pour les articles expirant dans les 30 jours</li>
                  <li>Optimisation des zones de stockage pour améliorer l'efficacité</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        
        <div class="footer">
          <p>Rapport généré automatiquement depuis le système de gestion de stock</p>
          <p>© ${new Date().getFullYear()} - Dashboard Analytique</p>
        </div>
      </div>
    </body>
    </html>
  `;
  
  // Create blob and download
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

  const handleArticleFound = (articleId) => {
    navigate(`/articles/${articleId}`);
  };

  const [activityTab, setActivityTab] = useState("entrees");
  const [loading, setLoading] = useState(true);

  const handleActivityTabChange = (event, newTab) => {
    if (newTab !== null) setActivityTab(newTab);
  };

  const fetchAllData = async () => {
    try {
      setLoading(true);
      setStats((prev) => ({ ...prev, error: null }));

      let statsData = {};
      let articlesData = [];
      let alertsData = [];
      let monthlyMovementsData = [];
      let storageCapacityData = [];
      let topArticlesData = [];
      let recentActivityData = { entrees: [], sorties: [] };

      try {
        const res = await api.get("dashboard/stats/");
        statsData = res.data || {};
      } catch (e) {
        console.warn("Stats endpoint failed:", e);
      }

      try {
        const res = await api.get("articles/");
        articlesData = safeArray(res.data);
      } catch (e) {
        console.warn("Articles endpoint failed:", e);
      }

      try {
        const res = await api.get("articles/alerts/");
        alertsData = safeArray(res.data);
      } catch (e) {
        console.warn("Alerts endpoint failed:", e);
      }

      try {
        const res = await api.get("charts/monthly-movements/");
        monthlyMovementsData = safeArray(res.data);
      } catch (e) {
        console.warn("Monthly movements endpoint failed:", e);
      }

      try {
        const res = await api.get("charts/storage-capacity/");
        storageCapacityData = safeArray(res.data);
      } catch (e) {
        console.warn("Storage capacity endpoint failed:", e);
      }

      try {
        const res = await api.get("charts/top-articles/");
        topArticlesData = safeArray(res.data);
      } catch (e) {
        console.warn("Top articles endpoint failed:", e);
      }

      try {
        const res = await api.get("charts/recent-activity/");
        recentActivityData = res.data || { entrees: [], sorties: [] };
      } catch (e) {
        console.warn("Recent activity endpoint failed:", e);
      }

      const activeAlerts = alertsData.filter((alert) => alert.priorite_alerte === 1).length;

      const criticalArticles = articlesData.filter((a) => {
        const qty = a.quantite_stock || a.quantite_stock_actuel || 0;
        const seuil = a.seuil_securite || 0;
        return qty < seuil && qty > 0;
      }).length;

      const outOfStockArticles = articlesData.filter((a) => {
        const qty = a.quantite_stock || a.quantite_stock_actuel || 0;
        return qty <= 0;
      }).length;

      const expiringArticles = articlesData.filter((a) => {
        if (!a.date_peremption) return false;
        const daysLeft = Math.ceil((new Date(a.date_peremption) - new Date()) / (1000 * 60 * 60 * 24));
        return daysLeft <= 30 && daysLeft > 0;
      }).length;

      const totalStockValue = statsData.total_stock_value || 0;
      const totalArticles = statsData.total_articles || articlesData.length;
      const monthlyInternal = statsData.monthly_internal || 0;
      const monthlyExternal = statsData.monthly_external || 0;

      const avgMonthlyMovements = (monthlyInternal + monthlyExternal) / 2 || 1;
      const stockTurnoverRate = totalStockValue > 0 ? (avgMonthlyMovements * 12) / totalStockValue : 0;
      const averageStockValue = totalArticles > 0 ? totalStockValue / totalArticles : 0;
      const monthsOfStock = avgMonthlyMovements > 0 ? totalStockValue / avgMonthlyMovements : 0;
      const monthlyGrowth = monthlyInternal > 0 ? ((monthlyInternal - monthlyExternal) / monthlyInternal) * 100 : 0;
      const efficiency = totalArticles > 0 ? ((totalArticles - criticalArticles - outOfStockArticles) / totalArticles) * 100 : 0;

      setKpis({
        stockTurnoverRate: stockTurnoverRate.toFixed(2),
        averageStockValue: Math.round(averageStockValue),
        monthsOfStock: monthsOfStock.toFixed(1),
        criticalArticles,
        outOfStockArticles,
        expiringArticles,
        monthlyGrowth: monthlyGrowth.toFixed(1),
        efficiency: Math.round(efficiency),
      });

      setStats({
        totalArticles: totalArticles,
        totalEntrees: monthlyInternal,
        totalSorties: monthlyExternal,
        activeAlerts: activeAlerts,
        totalStockValue: totalStockValue,
        loading: false,
        error: null,
      });

      setChartData({
        monthlyMovements: monthlyMovementsData,
        storageCapacity: storageCapacityData,
        topArticles: topArticlesData,
        recentActivity: recentActivityData,
      });
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setStats((prev) => ({
        ...prev,
        loading: false,
        error: "Failed to load dashboard data. Please refresh the page.",
      }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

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

  const currentActivities =
    activityTab === "entrees" ? chartData.recentActivity?.entrees || [] : chartData.recentActivity?.sorties || [];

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
        <Typography variant="h5" sx={{ mt: 2 }}>
          Chargement du dashboard...
        </Typography>
      </Box>
    );
  }

  if (stats.error) {
    return (
      <Box
        m="20px"
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="80vh"
        flexDirection="column"
      >
        <WarningIcon sx={{ fontSize: 60, color: colors.redAccent[500], mb: 2 }} />
        <Typography variant="h5" color="error">
          {stats.error}
        </Typography>
        <Button variant="contained" onClick={fetchAllData} startIcon={<RefreshIcon />} sx={{ mt: 3 }}>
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
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
              '&:hover': { boxShadow: '0 6px 10px rgba(0, 0, 0, 0.15)' }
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
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
              "&:hover": { boxShadow: "0 6px 10px rgba(0, 0, 0, 0.15)" },
            }}
          >
            <DownloadOutlinedIcon sx={{ mr: "10px" }} />
            Exporter Rapport
          </Button>
          <IconButton onClick={fetchAllData}>
            <RefreshIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Main Stats Cards - Clean design without circles */}
      <Grid container spacing={3} mb="30px">
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 3,
              bgcolor: colors.primary[400],
              borderRadius: 2,
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
              transition: "transform 0.2s",
              "&:hover": { transform: "translateY(-4px)" },
            }}
          >
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
              <Typography variant="subtitle2" sx={{ color: colors.grey[200], fontWeight: 500 }}>
                ARTICLES EN STOCK
              </Typography>
              <InboxOutlinedIcon sx={{ color: colors.greenAccent[500], fontSize: 32 }} />
            </Box>
            <Typography variant="h2" sx={{ color: colors.grey[100], fontWeight: "bold", mb: 1 }}>
              {stats.totalArticles.toLocaleString()}
            </Typography>
            <Box display="flex" alignItems="center" gap={1}>
              <Chip label="+Actif" size="small" sx={{ bgcolor: colors.greenAccent[500], color: "#fff" }} />
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 3,
              bgcolor: colors.primary[400],
              borderRadius: 2,
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
              transition: "transform 0.2s",
              "&:hover": { transform: "translateY(-4px)" },
            }}
          >
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
              <Typography variant="subtitle2" sx={{ color: colors.grey[200], fontWeight: 500 }}>
                RÉCEPTIONS (MOIS)
              </Typography>
              <ArrowCircleDownOutlinedIcon sx={{ color: colors.greenAccent[500], fontSize: 32 }} />
            </Box>
            <Typography variant="h2" sx={{ color: colors.grey[100], fontWeight: "bold", mb: 1 }}>
              {stats.totalEntrees.toLocaleString()}
            </Typography>
            <Box display="flex" alignItems="center" gap={1}>
              <Chip label="+Ce mois" size="small" sx={{ bgcolor: colors.greenAccent[500], color: "#fff" }} />
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 3,
              bgcolor: colors.primary[400],
              borderRadius: 2,
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
              transition: "transform 0.2s",
              "&:hover": { transform: "translateY(-4px)" },
            }}
          >
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
              <Typography variant="subtitle2" sx={{ color: colors.grey[200], fontWeight: 500 }}>
                SORTIES (MOIS)
              </Typography>
              <ArrowCircleUpOutlinedIcon sx={{ color: colors.greenAccent[500], fontSize: 32 }} />
            </Box>
            <Typography variant="h2" sx={{ color: colors.grey[100], fontWeight: "bold", mb: 1 }}>
              {stats.totalSorties.toLocaleString()}
            </Typography>
            <Box display="flex" alignItems="center" gap={1}>
              <Chip label="+Ce mois" size="small" sx={{ bgcolor: colors.greenAccent[500], color: "#fff" }} />
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 3,
              bgcolor: colors.primary[400],
              borderRadius: 2,
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
              transition: "transform 0.2s",
              "&:hover": { transform: "translateY(-4px)" },
            }}
          >
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
              <Typography variant="subtitle2" sx={{ color: colors.grey[200], fontWeight: 500 }}>
                ALERTES ACTIVES
              </Typography>
              <GppMaybeOutlinedIcon
                sx={{
                  color: stats.activeAlerts > 0 ? colors.redAccent[500] : colors.greenAccent[500],
                  fontSize: 32,
                }}
              />
            </Box>
            <Typography variant="h2" sx={{ color: colors.grey[100], fontWeight: "bold", mb: 1 }}>
              {stats.activeAlerts.toLocaleString()}
            </Typography>
            <Box display="flex" alignItems="center" gap={1}>
              <Chip
                label={stats.activeAlerts > 0 ? "Critique" : "OK"}
                size="small"
                sx={{
                  bgcolor: stats.activeAlerts > 0 ? colors.redAccent[500] : colors.greenAccent[500],
                  color: "#fff",
                }}
              />
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* KPI Cards - Only show for Responsable and Audit */}
      {(isResponsable || isAudit) && (
        <Grid container spacing={3} mb="30px">
          <Grid item xs={12} sm={6} md={3}>
            <Card
              sx={{
                bgcolor: colors.primary[400],
                boxShadow: "0 8px 16px rgba(0, 0, 0, 0.1)",
                transition: "transform 0.2s",
                "&:hover": { transform: "translateY(-4px)" },
              }}
            >
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>
                      Rotation Stock
                    </Typography>
                    <Typography variant="h4" fontWeight="bold" sx={{ color: colors.greenAccent[500] }}>
                      {kpis.stockTurnoverRate}x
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
            <Card
              sx={{
                bgcolor: colors.primary[400],
                boxShadow: "0 8px 16px rgba(0, 0, 0, 0.1)",
                transition: "transform 0.2s",
                "&:hover": { transform: "translateY(-4px)" },
              }}
            >
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>
                      Valeur Moyenne/Article
                    </Typography>
                    <Typography variant="h4" fontWeight="bold" sx={{ color: colors.blueAccent[500] }}>
                      {kpis.averageStockValue.toLocaleString()} DH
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
            <Card
              sx={{
                bgcolor: colors.primary[400],
                boxShadow: "0 8px 16px rgba(0, 0, 0, 0.1)",
                transition: "transform 0.2s",
                "&:hover": { transform: "translateY(-4px)" },
              }}
            >
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>
                      Autonomie Stock
                    </Typography>
                    <Typography variant="h4" fontWeight="bold" sx={{ color: colors.orangeAccent[500] }}>
                      {kpis.monthsOfStock} mois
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
            <Card
              sx={{
                bgcolor: colors.primary[400],
                boxShadow: "0 8px 16px rgba(0, 0, 0, 0.1)",
                transition: "transform 0.2s",
                "&:hover": { transform: "translateY(-4px)" },
              }}
            >
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>
                      Efficacité Stock
                    </Typography>
                    <Typography
                      variant="h4"
                      fontWeight="bold"
                      sx={{
                        color: kpis.efficiency > 70 ? colors.greenAccent[500] : colors.orangeAccent[500],
                      }}
                    >
                      {kpis.efficiency}%
                    </Typography>
                    <Typography variant="caption" sx={{ color: colors.grey[200] }}>
                      Taux de disponibilité
                    </Typography>
                  </Box>
                  <Avatar
                    sx={{
                      bgcolor: kpis.efficiency > 70 ? colors.greenAccent[500] : colors.orangeAccent[500],
                    }}
                  >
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
          <Paper
            sx={{
              p: 3,
              textAlign: "center",
              bgcolor: colors.primary[400],
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
            }}
          >
            <Typography variant="h3" sx={{ color: colors.redAccent[500], fontWeight: "bold" }}>
              {kpis.outOfStockArticles}
            </Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100], fontWeight: "500" }}>
              Articles en rupture
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 3,
              textAlign: "center",
              bgcolor: colors.primary[400],
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
            }}
          >
            <Typography variant="h3" sx={{ color: colors.orangeAccent[500], fontWeight: "bold" }}>
              {kpis.criticalArticles}
            </Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100], fontWeight: "500" }}>
              Stock critique
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 3,
              textAlign: "center",
              bgcolor: colors.primary[400],
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
            }}
          >
            <Typography variant="h3" sx={{ color: colors.secondary[500], fontWeight: "bold" }}>
              {kpis.expiringArticles}
            </Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100], fontWeight: "500" }}>
              Expire bientôt
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 3,
              textAlign: "center",
              bgcolor: colors.primary[400],
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
            }}
          >
            <Typography
              variant="h3"
              sx={{
                color: kpis.monthlyGrowth >= 0 ? colors.greenAccent[500] : colors.redAccent[500],
                fontWeight: "bold",
              }}
            >
              {kpis.monthlyGrowth >= 0 ? `+${kpis.monthlyGrowth}` : kpis.monthlyGrowth}%
            </Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100], fontWeight: "500" }}>
              Croissance mensuelle
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Charts and Activity Section */}
      <Grid container spacing={3}>
        {/* Line Chart */}
        <Grid item xs={12} md={8}>
          <Paper
            sx={{
              p: 2,
              bgcolor: colors.primary[400],
              borderRadius: 2,
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
            }}
          >
            <Typography variant="h5" fontWeight="600" sx={{ color: colors.grey[100], mb: 2 }}>
              Mouvements Mensuels
            </Typography>
            <Typography variant="h3" fontWeight="bold" sx={{ color: colors.greenAccent[500], mb: 2 }}>
              {stats.totalStockValue.toLocaleString()} DH
            </Typography>
            <Box height="300px">
              <LineChart isDashboard={true} data={lineData} />
            </Box>
          </Paper>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12} md={4}>
          <Paper
            sx={{
              p: 2,
              bgcolor: colors.primary[400],
              borderRadius: 2,
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
              height: "100%",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Typography variant="h5" fontWeight="600" sx={{ color: colors.grey[100], mb: 2 }}>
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

        {/* Bar Chart */}
        <Grid item xs={12} md={8}>
          <Paper
            sx={{
              p: 2,
              bgcolor: colors.primary[400],
              borderRadius: 2,
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
            }}
          >
            <Typography variant="h5" fontWeight="600" sx={{ color: colors.grey[100], mb: 2 }}>
              Capacités de Stockage par Zone
            </Typography>
            <Box height="300px">
              <BarChart isDashboard={true} data={barData} />
            </Box>
          </Paper>
        </Grid>

        {/* Top Articles */}
        {(isResponsable || isMagasinier) && (
          <Grid item xs={12} md={4}>
            <Paper
              sx={{
                p: 2,
                bgcolor: colors.primary[400],
                borderRadius: 2,
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
              }}
            >
              <Typography variant="h5" fontWeight="600" sx={{ color: colors.grey[100], mb: 2 }}>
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
                      sx={{ bgcolor: colors.blueAccent[500], color: "#fff", fontWeight: "bold" }}
                    />
                  </Box>
                ))
              )}
            </Paper>
          </Grid>
        )}

        {/* Audit Section */}
        {isAudit && (
          <Grid item xs={12} md={4}>
            <Paper
              sx={{
                p: 2,
                bgcolor: colors.primary[400],
                borderRadius: 2,
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
              }}
            >
              <Typography variant="h5" fontWeight="600" sx={{ color: colors.grey[100], mb: 2 }}>
                Audit - Derniers comptages
              </Typography>
              <Box p="20px" textAlign="center">
                <Typography sx={{ color: colors.grey[300] }}>Section réservée à l'audit</Typography>
                <Typography variant="caption" sx={{ color: colors.grey[400] }}>
                  Historique des inventaires et écarts
                </Typography>
              </Box>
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