import { Box, Typography, useTheme, Grid, Paper, Chip, LinearProgress, Card, CardContent, CircularProgress, IconButton, Drawer, Divider, Button, Modal, TextField, MenuItem, Snackbar, Alert, Tooltip } from "@mui/material";
import { tokens } from "../../theme";
import { useEffect, useState } from "react";
import Header from "../../components/Header";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import StorageIcon from "@mui/icons-material/Storage";
import InventoryIcon from "@mui/icons-material/Inventory";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WarningIcon from "@mui/icons-material/Warning";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import api from "../../data/api";
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, Tooltip as MapTooltip, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Modal style
const modalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 500,
  maxWidth: '90%',
  maxHeight: '90vh',
  overflow: 'auto',
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
  borderRadius: 2,
};

// Component to handle map clicks for coordinate picking
function LocationPicker({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      onLocationSelect({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

// Custom marker icons for different zones
const createZoneIcon = (zone, isOccupied, colors) => {
  const zoneColors = {
    préparation: { bg: colors.blueAccent[500], border: colors.blueAccent[700] },
    stockage: { bg: colors.greenAccent[500], border: colors.greenAccent[700] },
    retours: { bg: colors.orangeAccent[500], border: colors.orangeAccent[700] }
  };
  
  const zoneColor = zoneColors[zone] || zoneColors.stockage;
  const markerColor = isOccupied ? zoneColor.bg : colors.grey[400];
  
  return L.divIcon({
    className: 'custom-div-icon',
    html: `<div style="background-color: ${markerColor}; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid ${zoneColor.border}; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">
            <span style="color: white; font-size: 12px;">📍</span>
           </div>`,
    iconSize: [24, 24],
    popupAnchor: [0, -12],
  });
};

const Emplacement = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [emplacements, setEmplacements] = useState([]);
  const [articles, setArticles] = useState([]);
  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedZone, setSelectedZone] = useState('all');
  const [selectedEmplacement, setSelectedEmplacement] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmplacement, setEditingEmplacement] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [mapCenter, setMapCenter] = useState([33.574, -7.588]);
  
  const [formData, setFormData] = useState({
    zone_physique: 'stockage',
    rack: '',
    etagere: '',
    capacite_max: '',
    capacite_actuelle: '0',
    id_article: '',
    latitude: '',
    longitude: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [emplacementsRes, articlesRes, lotsRes] = await Promise.all([
        api.get('emplacements/'),
        api.get('articles/'),
        api.get('lots/')
      ]);

      const emplacementsData = Array.isArray(emplacementsRes.data) ? emplacementsRes.data : (emplacementsRes.data.results || []);
      const articlesData = Array.isArray(articlesRes.data) ? articlesRes.data : (articlesRes.data.results || []);
      const lotsData = Array.isArray(lotsRes.data) ? lotsRes.data : (lotsRes.data.results || []);

      setEmplacements(emplacementsData);
      setArticles(articlesData);
      setLots(lotsData);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load data. Please check your connection.');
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

  const handleOpenModal = (emplacement = null) => {
    if (emplacement) {
      setEditingEmplacement(emplacement);
      setFormData({
        zone_physique: emplacement.zone_physique,
        rack: emplacement.rack,
        etagere: emplacement.etagere,
        capacite_max: emplacement.capacite_max,
        capacite_actuelle: emplacement.capacite_actuelle,
        id_article: emplacement.id_article?.id_article || emplacement.id_article || '',
        latitude: emplacement.latitude || '',
        longitude: emplacement.longitude || ''
      });
      if (emplacement.latitude && emplacement.longitude) {
        setMapCenter([parseFloat(emplacement.latitude), parseFloat(emplacement.longitude)]);
      }
    } else {
      setEditingEmplacement(null);
      setFormData({
        zone_physique: 'stockage',
        rack: '',
        etagere: '',
        capacite_max: '',
        capacite_actuelle: '0',
        id_article: '',
        latitude: '',
        longitude: ''
      });
      setMapCenter([33.574, -7.588]);
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingEmplacement(null);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLocationSelect = (location) => {
    setFormData({
      ...formData,
      latitude: location.lat.toFixed(7),
      longitude: location.lng.toFixed(7)
    });
    setMapCenter([location.lat, location.lng]);
  };

  const handleUseCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData({
            ...formData,
            latitude: position.coords.latitude.toFixed(7),
            longitude: position.coords.longitude.toFixed(7)
          });
          setMapCenter([position.coords.latitude, position.coords.longitude]);
          showSnackbar('Location captured successfully', 'success');
        },
        (error) => {
          console.error('Error getting location:', error);
          showSnackbar('Unable to get your location', 'error');
        }
      );
    } else {
      showSnackbar('Geolocation is not supported by this browser', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const emplacementData = {
        zone_physique: formData.zone_physique,
        rack: parseInt(formData.rack),
        etagere: formData.etagere,
        capacite_max: parseInt(formData.capacite_max),
        capacite_actuelle: parseInt(formData.capacite_actuelle) || 0,
        id_article: formData.id_article || null,
        latitude: formData.latitude || null,
        longitude: formData.longitude || null
      };

      if (editingEmplacement) {
        await api.put(`emplacements/${editingEmplacement.id_emplacement}/`, emplacementData);
        showSnackbar('Emplacement updated successfully');
      } else {
        await api.post('emplacements/', emplacementData);
        showSnackbar('Emplacement created successfully');
      }
      handleCloseModal();
      fetchData();
    } catch (error) {
      console.error('Error saving emplacement:', error);
      showSnackbar(error.response?.data?.message || 'Error saving emplacement', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this emplacement?')) {
      try {
        await api.delete(`emplacements/${id}/`);
        showSnackbar('Emplacement deleted successfully');
        fetchData();
        setDrawerOpen(false);
      } catch (error) {
        console.error('Error deleting emplacement:', error);
        showSnackbar('Error deleting emplacement', 'error');
      }
    }
  };

  const calculateStats = () => {
    const totalEmplacements = emplacements.length;
    const occupiedEmplacements = emplacements.filter(e => e.id_article !== null).length;
    const totalCapacity = emplacements.reduce((sum, e) => sum + (e.capacite_max || 0), 0);
    const usedCapacity = emplacements.reduce((sum, e) => sum + (e.capacite_actuelle || 0), 0);
    
    const byZone = {};
    emplacements.forEach(e => {
      if (!byZone[e.zone_physique]) {
        byZone[e.zone_physique] = { total: 0, occupied: 0, capacity: 0, used: 0 };
      }
      byZone[e.zone_physique].total++;
      if (e.id_article) byZone[e.zone_physique].occupied++;
      byZone[e.zone_physique].capacity += e.capacite_max || 0;
      byZone[e.zone_physique].used += e.capacite_actuelle || 0;
    });
    
    return { totalEmplacements, occupiedEmplacements, totalCapacity, usedCapacity, byZone };
  };

  const stats = calculateStats();
  const zones = ['préparation', 'stockage', 'retours'];
  
  const filteredEmplacements = selectedZone === 'all' 
    ? emplacements 
    : emplacements.filter(e => e.zone_physique === selectedZone);

  const getCoordinates = (emplacement) => {
    if (emplacement.latitude && emplacement.longitude) {
      return [parseFloat(emplacement.latitude), parseFloat(emplacement.longitude)];
    }
    const baseCoords = {
      préparation: [33.5731, -7.5898],
      stockage: [33.5750, -7.5850],
      retours: [33.5770, -7.5900]
    };
    const base = baseCoords[emplacement.zone_physique] || baseCoords.stockage;
    const offsetX = (emplacement.rack * 0.0005) || 0;
    const offsetY = (parseInt(emplacement.etagere) * 0.0003) || 0;
    return [base[0] + offsetX, base[1] + offsetY];
  };

  const getOccupancyColor = (occupied, total) => {
    const rate = total > 0 ? (occupied / total) * 100 : 0;
    if (rate >= 80) return colors.redAccent[500];
    if (rate >= 50) return colors.orangeAccent[500];
    return colors.greenAccent[500];
  };

  const handleMarkerClick = (emplacement) => {
    setSelectedEmplacement(emplacement);
    setDrawerOpen(true);
  };

  const getArticleInfo = (articleId) => {
    const article = articles.find(a => a.id_article === articleId);
    const articleLots = lots.filter(l => l.id_article === articleId);
    const totalQuantity = articleLots.reduce((sum, l) => sum + (l.quantite_restante || 0), 0);
    return { article, totalQuantity, lots: articleLots };
  };

  if (loading) {
    return (
      <Box m="20px" display="flex" justifyContent="center" alignItems="center" height="75vh">
        <CircularProgress />
        <Typography variant="h5" sx={{ ml: 2, color: colors.grey[100] }}>Loading emplacements...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box m="20px" display="flex" justifyContent="center" alignItems="center" height="75vh" flexDirection="column">
        <WarningIcon sx={{ fontSize: 60, color: colors.redAccent[500], mb: 2 }} />
        <Typography variant="h5" color="error">{error}</Typography>
        <Button variant="contained" onClick={fetchData} sx={{ mt: 2 }}>Retry</Button>
      </Box>
    );
  }

  return (
    <Box m="20px">
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Header title="CARTE DES EMPLACEMENTS" subtitle="Visualisation géographique des zones de stockage" />
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenModal()}
          sx={{
            backgroundColor: colors.greenAccent[500],
            '&:hover': { backgroundColor: colors.greenAccent[600] },
            color: "#ffffff"
          }}
        >
          Add Emplacement
        </Button>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} mb="30px">
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, bgcolor: colors.primary[400], textAlign: 'center' }}>
            <LocationOnIcon sx={{ fontSize: 40, color: colors.blueAccent[500] }} />
            <Typography variant="h3" sx={{ color: colors.grey[100] }}>{stats.totalEmplacements}</Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100] }}>Total Emplacements</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, bgcolor: colors.primary[400], textAlign: 'center' }}>
            <StorageIcon sx={{ fontSize: 40, color: colors.greenAccent[500] }} />
            <Typography variant="h3" sx={{ color: colors.grey[100] }}>{stats.occupiedEmplacements}</Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100] }}>Occupied Emplacements</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, bgcolor: colors.primary[400], textAlign: 'center' }}>
            <InventoryIcon sx={{ fontSize: 40, color: colors.orangeAccent[500] }} />
            <Typography variant="h3" sx={{ color: colors.grey[100] }}>
              {stats.totalCapacity > 0 ? Math.round((stats.usedCapacity / stats.totalCapacity) * 100) : 0}%
            </Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100] }}>Capacity Usage</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, bgcolor: colors.primary[400], textAlign: 'center' }}>
            <CheckCircleIcon sx={{ fontSize: 40, color: colors.greenAccent[500] }} />
            <Typography variant="h3" sx={{ color: colors.grey[100] }}>{stats.totalEmplacements - stats.occupiedEmplacements}</Typography>
            <Typography variant="body2" sx={{ color: colors.grey[100] }}>Free Emplacements</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Zone Filter */}
      <Box mb="20px">
        <Typography variant="h6" mb="10px" sx={{ color: colors.grey[100] }}>Filter by Zone:</Typography>
        <Box display="flex" gap="10px" flexWrap="wrap">
          <Chip 
            label="All Zones" 
            onClick={() => setSelectedZone('all')}
            color={selectedZone === 'all' ? 'primary' : 'default'}
            sx={{ cursor: 'pointer' }}
          />
          {zones.map(zone => (
            <Chip 
              key={zone}
              label={zone.charAt(0).toUpperCase() + zone.slice(1)} 
              onClick={() => setSelectedZone(zone)}
              color={selectedZone === zone ? 'primary' : 'default'}
              sx={{ cursor: 'pointer' }}
            />
          ))}
        </Box>
      </Box>

      {/* Map and Details */}
      <Grid container spacing={3}>
        {/* Map Section */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2, bgcolor: colors.primary[400], height: '550px', borderRadius: 2 }}>
            <MapContainer
              center={mapCenter}
              zoom={14}
              style={{ height: '100%', width: '100%', borderRadius: '8px' }}
              zoomControl={true}
            >
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> contributors'
              />
              
              {/* Zone Circle Markers (Heat map style) */}
              {zones.map(zone => {
                const zoneEmplacements = emplacements.filter(e => e.zone_physique === zone);
                const occupied = zoneEmplacements.filter(e => e.id_article !== null).length;
                const total = zoneEmplacements.length;
                const occupancyRate = total > 0 ? (occupied / total) * 100 : 0;
                const color = getOccupancyColor(occupied, total);
                const radius = 30 + (occupancyRate / 100) * 50;
                
                const baseCoords = {
                  préparation: [33.5731, -7.5898],
                  stockage: [33.5750, -7.5850],
                  retours: [33.5770, -7.5900]
                };
                
                return (
                  <CircleMarker
                    key={zone}
                    center={baseCoords[zone]}
                    radius={radius}
                    fillColor={color}
                    color={color}
                    weight={2}
                    opacity={0.6}
                    fillOpacity={0.3}
                  >
                    <MapTooltip sticky>
                      <Box sx={{ p: 1 }}>
                        <Typography variant="subtitle2" fontWeight="bold" sx={{ color: colors.grey[100] }}>{zone.toUpperCase()}</Typography>
                        <Typography variant="caption" sx={{ color: colors.grey[200] }}>Occupancy: {occupancyRate.toFixed(1)}%</Typography>
                        <Typography variant="caption" sx={{ color: colors.grey[200] }}>({occupied}/{total} emplacements)</Typography>
                      </Box>
                    </MapTooltip>
                  </CircleMarker>
                );
              })}
              
              {/* Individual Emplacement Markers */}
              {filteredEmplacements.map(emplacement => {
                const position = getCoordinates(emplacement);
                const articleInfo = emplacement.id_article ? getArticleInfo(emplacement.id_article) : null;
                const isOccupied = !!emplacement.id_article;
                const usagePercentage = emplacement.capacite_max > 0 ? (emplacement.capacite_actuelle / emplacement.capacite_max) * 100 : 0;
                
                return (
                  <Marker
                    key={emplacement.id_emplacement}
                    position={position}
                    icon={createZoneIcon(emplacement.zone_physique, isOccupied, colors)}
                    eventHandlers={{
                      click: () => handleMarkerClick(emplacement)
                    }}
                  >
                    <Popup>
                      <Box sx={{ minWidth: 220, p: 1 }}>
                        <Typography variant="subtitle1" fontWeight="bold" sx={{ color: colors.grey[100] }}>
                          Emplacement #{emplacement.id_emplacement}
                        </Typography>
                        <Divider sx={{ my: 1, borderColor: colors.primary[500] }} />
                        <Typography variant="body2" sx={{ color: colors.grey[100] }}>Zone: <strong>{emplacement.zone_physique}</strong></Typography>
                        <Typography variant="body2" sx={{ color: colors.grey[100] }}>Rack: {emplacement.rack} | Etagère: {emplacement.etagere}</Typography>
                        <Typography variant="body2" sx={{ color: colors.grey[100] }}>Capacity: {emplacement.capacite_actuelle}/{emplacement.capacite_max}</Typography>
                        
                        <LinearProgress 
                          variant="determinate" 
                          value={usagePercentage}
                          sx={{ my: 1, height: 6, borderRadius: 3 }}
                        />
                        
                        {articleInfo?.article ? (
                          <>
                            <Typography variant="body2" sx={{ color: colors.blueAccent[500], mt: 1 }}>
                              Article: {articleInfo.article.nom_article}
                            </Typography>
                            <Typography variant="body2" sx={{ color: colors.grey[100] }}>
                              Quantity: {articleInfo.totalQuantity} {articleInfo.article.unite_mesure}
                            </Typography>
                            <Chip 
                              size="small" 
                              label="Occupied" 
                              sx={{ bgcolor: colors.orangeAccent[500], color: "#ffffff", mt: 1 }}
                            />
                          </>
                        ) : (
                          <Chip 
                            size="small" 
                            label="Free" 
                            sx={{ bgcolor: colors.greenAccent[500], color: "#ffffff", mt: 1 }}
                          />
                        )}
                        
                        <Button 
                          size="small" 
                          variant="outlined" 
                          sx={{ mt: 1 }}
                          onClick={() => handleMarkerClick(emplacement)}
                        >
                          View Details
                        </Button>
                      </Box>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </Paper>
        </Grid>

        {/* Zone Details Panel */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, bgcolor: colors.primary[400], height: '550px', overflow: 'auto' }}>
            <Typography variant="h6" mb="15px" sx={{ color: colors.grey[100] }}>Zone Summary</Typography>
            {zones.map(zone => {
              const zoneEmplacements = emplacements.filter(e => e.zone_physique === zone);
              const occupied = zoneEmplacements.filter(e => e.id_article !== null).length;
              const total = zoneEmplacements.length;
              const occupancyRate = total > 0 ? (occupied / total) * 100 : 0;
              const color = getOccupancyColor(occupied, total);
              
              return (
                <Card key={zone} sx={{ mb: 2, bgcolor: colors.primary[400] }}>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="subtitle1" fontWeight="bold" sx={{ color: colors.grey[100] }}>
                        {zone.charAt(0).toUpperCase() + zone.slice(1)}
                      </Typography>
                      <Chip 
                        label={`${occupied}/${total}`}
                        size="small"
                        sx={{ bgcolor: color, color: '#ffffff' }}
                      />
                    </Box>
                    
                    <LinearProgress 
                      variant="determinate" 
                      value={occupancyRate} 
                      sx={{ 
                        height: 6, 
                        borderRadius: 3,
                        mb: 2,
                        bgcolor: colors.primary[600],
                        '& .MuiLinearProgress-bar': { bgcolor: color }
                      }}
                    />
                    
                    <Typography variant="caption" display="block" sx={{ color: colors.grey[200] }}>
                      Occupancy Rate: {occupancyRate.toFixed(1)}%
                    </Typography>
                    
                    <Box mt={2}>
                      {zoneEmplacements.slice(0, 4).map(emp => {
                        const article = articles.find(a => a.id_article === emp.id_article);
                        return (
                          <Box 
                            key={emp.id_emplacement} 
                            display="flex" 
                            justifyContent="space-between" 
                            alignItems="center" 
                            mb={1}
                            sx={{ cursor: 'pointer' }}
                            onClick={() => handleMarkerClick(emp)}
                          >
                            <Typography variant="caption" sx={{ color: colors.grey[100] }}>
                              Rack {emp.rack}-{emp.etagere}
                            </Typography>
                            <Chip 
                              size="small" 
                              label={emp.id_article ? article?.nom_article?.substring(0, 10) || 'Occupied' : 'Free'}
                              color={emp.id_article ? 'warning' : 'success'}
                              sx={{ height: 20, fontSize: '10px' }}
                            />
                          </Box>
                        );
                      })}
                      {zoneEmplacements.length > 4 && (
                        <Typography variant="caption" sx={{ color: colors.grey[200] }}>
                          +{zoneEmplacements.length - 4} more...
                        </Typography>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              );
            })}
          </Paper>
        </Grid>
      </Grid>

      {/* Add/Edit Emplacement Modal */}
      <Modal open={modalOpen} onClose={handleCloseModal}>
        <Box sx={{ ...modalStyle, bgcolor: colors.primary[400] }}>
          <Typography variant="h5" mb={2} sx={{ color: colors.grey[100] }}>
            {editingEmplacement ? 'Edit Emplacement' : 'Add New Emplacement'}
          </Typography>
          
          <form onSubmit={handleSubmit}>
            <TextField
              select
              fullWidth
              label="Zone"
              name="zone_physique"
              value={formData.zone_physique}
              onChange={handleInputChange}
              margin="normal"
              required
              sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
            >
              <MenuItem value="préparation">Préparation</MenuItem>
              <MenuItem value="stockage">Stockage</MenuItem>
              <MenuItem value="retours">Retours</MenuItem>
            </TextField>
            
            <TextField
              fullWidth
              label="Rack Number"
              name="rack"
              type="number"
              value={formData.rack}
              onChange={handleInputChange}
              margin="normal"
              required
              sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
            />
            
            <TextField
              fullWidth
              label="Etagère"
              name="etagere"
              value={formData.etagere}
              onChange={handleInputChange}
              margin="normal"
              required
              sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
            />
            
            <TextField
              fullWidth
              label="Max Capacity"
              name="capacite_max"
              type="number"
              value={formData.capacite_max}
              onChange={handleInputChange}
              margin="normal"
              required
              sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
            />
            
            <TextField
              fullWidth
              label="Current Capacity"
              name="capacite_actuelle"
              type="number"
              value={formData.capacite_actuelle}
              onChange={handleInputChange}
              margin="normal"
              sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
            />
            
            <TextField
              select
              fullWidth
              label="Assign Article (Optional)"
              name="id_article"
              value={formData.id_article}
              onChange={handleInputChange}
              margin="normal"
              sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
            >
              <MenuItem value="">None</MenuItem>
              {articles.map(article => (
                <MenuItem key={article.id_article} value={article.id_article}>
                  {article.nom_article}
                </MenuItem>
              ))}
            </TextField>
            
            <Typography variant="subtitle2" mt={2} mb={1} sx={{ color: colors.grey[100] }}>Location Coordinates</Typography>
            
            <Box display="flex" gap={2} mb={2}>
              <Button
                variant="outlined"
                startIcon={<MyLocationIcon />}
                onClick={handleUseCurrentLocation}
                size="small"
              >
                Use My Location
              </Button>
              <Typography variant="caption" sx={{ alignSelf: 'center', color: colors.grey[200] }}>
                Or click on the map below
              </Typography>
            </Box>
            
            <Box sx={{ height: 300, mb: 2, borderRadius: 1, overflow: 'hidden' }}>
              <MapContainer
                center={mapCenter}
                zoom={14}
                style={{ height: '100%', width: '100%' }}
                zoomControl={false}
              >
                <TileLayer
                  url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                />
                <LocationPicker onLocationSelect={handleLocationSelect} />
                {formData.latitude && formData.longitude && (
                  <Marker position={[parseFloat(formData.latitude), parseFloat(formData.longitude)]}>
                    <Popup>Selected Location</Popup>
                  </Marker>
                )}
              </MapContainer>
            </Box>
            
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Latitude"
                  name="latitude"
                  value={formData.latitude}
                  onChange={handleInputChange}
                  margin="dense"
                  size="small"
                  placeholder="Click on map"
                  sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Longitude"
                  name="longitude"
                  value={formData.longitude}
                  onChange={handleInputChange}
                  margin="dense"
                  size="small"
                  placeholder="Click on map"
                  sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                />
              </Grid>
            </Grid>
            
            <Box display="flex" gap={2} mt={3}>
              <Button type="submit" variant="contained" color="primary" fullWidth>
                {editingEmplacement ? 'Update' : 'Create'}
              </Button>
              <Button variant="outlined" onClick={handleCloseModal} fullWidth>
                Cancel
              </Button>
            </Box>
          </form>
        </Box>
      </Modal>

      {/* Details Drawer */}
      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 400, p: 3, bgcolor: colors.primary[400], height: '100%' }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h5" sx={{ color: colors.grey[100] }}>Emplacement Details</Typography>
            <IconButton onClick={() => setDrawerOpen(false)} sx={{ color: colors.grey[100] }}>
              <CloseIcon />
            </IconButton>
          </Box>
          
          {selectedEmplacement && (
            <>
              <Divider sx={{ borderColor: colors.primary[500] }} />
              
              <Box mt={2}>
                <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>ID</Typography>
                <Typography variant="body1" sx={{ color: colors.grey[100] }}>#{selectedEmplacement.id_emplacement}</Typography>
              </Box>
              
              <Box mt={2}>
                <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>Zone</Typography>
                <Typography variant="body1" sx={{ color: colors.grey[100] }}>{selectedEmplacement.zone_physique}</Typography>
              </Box>
              
              <Box mt={2}>
                <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>Location</Typography>
                <Typography variant="body1" sx={{ color: colors.grey[100] }}>Rack {selectedEmplacement.rack} - Etagère {selectedEmplacement.etagere}</Typography>
              </Box>
              
              <Box mt={2}>
                <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>Capacity</Typography>
                <Typography variant="body1" sx={{ color: colors.grey[100] }}>{selectedEmplacement.capacite_actuelle} / {selectedEmplacement.capacite_max} units</Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={selectedEmplacement.capacite_max > 0 ? (selectedEmplacement.capacite_actuelle / selectedEmplacement.capacite_max) * 100 : 0}
                  sx={{ mt: 1, height: 8, borderRadius: 4 }}
                />
              </Box>
              
              {(selectedEmplacement.latitude || selectedEmplacement.longitude) && (
                <Box mt={2}>
                  <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>Coordinates</Typography>
                  <Typography variant="body2" sx={{ color: colors.grey[100] }}>Lat: {selectedEmplacement.latitude}</Typography>
                  <Typography variant="body2" sx={{ color: colors.grey[100] }}>Lng: {selectedEmplacement.longitude}</Typography>
                </Box>
              )}
              
              {selectedEmplacement.id_article ? (
                <>
                  <Box mt={2}>
                    <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>Article</Typography>
                    <Typography variant="body1" sx={{ color: colors.blueAccent[500] }}>
                      {articles.find(a => a.id_article === selectedEmplacement.id_article)?.nom_article || 'Unknown'}
                    </Typography>
                  </Box>
                  
                  <Box mt={2}>
                    <Typography variant="subtitle2" sx={{ color: colors.grey[200] }}>Lots in this Emplacement</Typography>
                    {lots.filter(l => l.id_article === selectedEmplacement.id_article).map(lot => (
                      <Box key={lot.id_lot} sx={{ bgcolor: colors.primary[500], p: 1, borderRadius: 1, mt: 1 }}>
                        <Typography variant="caption" sx={{ color: colors.grey[100] }}>Lot #{lot.id_lot}</Typography>
                        <Typography variant="caption" display="block" sx={{ color: colors.grey[200] }}>
                          Quantity: {lot.quantite_restante} / {lot.quantite_lot}
                        </Typography>
                        <Typography variant="caption" display="block" sx={{ color: colors.grey[200] }}>
                          Expiry: {lot.date_peremption}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </>
              ) : (
                <Box mt={2}>
                  <Chip label="Available - No Article Assigned" sx={{ bgcolor: colors.greenAccent[500], color: "#ffffff" }} />
                </Box>
              )}
              
              <Box mt={3} display="flex" gap={2}>
                <Button 
                  variant="outlined" 
                  color="primary" 
                  startIcon={<EditIcon />}
                  onClick={() => {
                    setDrawerOpen(false);
                    handleOpenModal(selectedEmplacement);
                  }}
                  fullWidth
                >
                  Edit
                </Button>
                <Button 
                  variant="outlined" 
                  color="error" 
                  startIcon={<DeleteIcon />}
                  onClick={() => handleDelete(selectedEmplacement.id_emplacement)}
                  fullWidth
                >
                  Delete
                </Button>
              </Box>
            </>
          )}
        </Box>
      </Drawer>

      {/* Snackbar for notifications */}
      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Emplacement;