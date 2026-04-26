import { useState, useRef, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Box, Typography, Alert, CircularProgress, IconButton } from '@mui/material';
import { tokens } from "../theme";
import { useTheme } from "@mui/material";
import CloseIcon from '@mui/icons-material/Close';
import PhoneIphoneIcon from '@mui/icons-material/PhoneIphone';
import ComputerIcon from '@mui/icons-material/Computer';
import WarningIcon from '@mui/icons-material/Warning';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import { Html5Qrcode } from 'html5-qrcode';
import api from '../data/api';

const QRScanner = ({ open, onClose, onArticleFound }) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [isMobile, setIsMobile] = useState(false);
  const [hasCamera, setHasCamera] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [cameraPermission, setCameraPermission] = useState(null);
  const [requestingCamera, setRequestingCamera] = useState(false);
  const html5QrCodeRef = useRef(null);
  const scannerContainerId = "qr-reader-container";

  // Détecter si l'appareil est un mobile
  useEffect(() => {
    const checkDevice = () => {
      const userAgent = navigator.userAgent || navigator.vendor || window.opera;
      const mobileRegex = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|mobile/i;
      const isMobileDevice = mobileRegex.test(userAgent);
      setIsMobile(isMobileDevice);
    };
    
    checkDevice();
    
    return () => {
      stopScanner();
    };
  }, []);

  // Nettoyer le scanner quand le modal se ferme
  useEffect(() => {
    if (!open) {
      stopScanner();
      setCameraPermission(null);
      setScanning(false);
      setError(null);
      setRequestingCamera(false);
    }
  }, [open]);

  const requestCameraAccess = async () => {
    setRequestingCamera(true);
    setError(null);
    
    try {
      // Demander explicitement l'accès à la caméra
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" } 
      });
      
      // Arrêter le stream temporairement
      stream.getTracks().forEach(track => track.stop());
      
      setCameraPermission(true);
      setHasCamera(true);
      
      // Démarrer le scanner après avoir obtenu la permission
      setTimeout(() => {
        startScanner();
      }, 500);
      
    } catch (err) {
      console.error('Camera permission error:', err);
      
      if (err.name === 'NotAllowedError') {
        setError('Accès à la caméra refusé. Veuillez autoriser l\'accès à la caméra dans les paramètres de votre navigateur.');
      } else if (err.name === 'NotFoundError') {
        setError('Aucune caméra détectée sur cet appareil.');
      } else if (err.name === 'NotReadableError') {
        setError('La caméra est déjà utilisée par une autre application.');
      } else {
        setError('Impossible d\'accéder à la caméra. Vérifiez vos permissions.');
      }
      
      setCameraPermission(false);
      setHasCamera(false);
    } finally {
      setRequestingCamera(false);
    }
  };

  const startScanner = async () => {
    if (scanning) return;
    
    try {
      setError(null);
      setScanning(true);
      
      // Nettoyer l'ancien scanner
      if (html5QrCodeRef.current) {
        try {
          await html5QrCodeRef.current.stop();
        } catch (e) {
          console.log('Stop error:', e);
        }
        html5QrCodeRef.current = null;
      }
      
      // Nettoyer le conteneur
      const container = document.getElementById(scannerContainerId);
      if (container) {
        container.innerHTML = '';
      }
      
      // Créer un nouveau scanner
      html5QrCodeRef.current = new Html5Qrcode(scannerContainerId);
      
      const config = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
        showTorchButtonIfSupported: true,
      };
      
      await html5QrCodeRef.current.start(
        { facingMode: "environment" },
        config,
        onScanSuccess,
        onScanError
      );
      
    } catch (err) {
      console.error('Error starting scanner:', err);
      setError('Impossible de démarrer la caméra. Vérifiez les permissions.');
      setScanning(false);
    }
  };

  const stopScanner = async () => {
    if (html5QrCodeRef.current && scanning) {
      try {
        await html5QrCodeRef.current.stop();
        html5QrCodeRef.current = null;
      } catch (err) {
        console.log('Stop scanner error:', err);
      }
    }
    setScanning(false);
  };

  const onScanSuccess = async (decodedText) => {
    if (loading) return;
    
    await stopScanner();
    setLoading(true);
    
    try {
      let articleId = decodedText;
      
      // Chercher l'article par code-barres ou ID
      let response;
      try {
        response = await api.get(`articles/?code_barre=${decodedText}`);
      } catch (e) {
        response = { data: [] };
      }
      
      if (response.data && response.data.length > 0) {
        articleId = response.data[0].id_article;
      } else if (!isNaN(parseInt(decodedText))) {
        articleId = parseInt(decodedText);
        try {
          await api.get(`articles/${articleId}/`);
        } catch (e) {
          articleId = null;
        }
      } else {
        articleId = null;
      }
      
      if (articleId) {
        onArticleFound(articleId);
        onClose();
      } else {
        setError('Article non trouvé');
        setTimeout(() => {
          setError(null);
          setScanning(false);
        }, 2000);
      }
    } catch (err) {
      console.error('Error finding article:', err);
      setError('Erreur: Article non trouvé');
      setTimeout(() => {
        setError(null);
        setScanning(false);
      }, 2000);
    } finally {
      setLoading(false);
    }
  };

  const onScanError = (error) => {
    console.warn('Scan error:', error);
    // Ne pas afficher d'erreur pour les erreurs normales de scan
  };

  const handleManualSearch = async () => {
    if (!manualCode) return;
    
    setLoading(true);
    try {
      let articleId = manualCode;
      
      let response;
      try {
        response = await api.get(`articles/?code_barre=${manualCode}`);
      } catch (e) {
        response = { data: [] };
      }
      
      if (response.data && response.data.length > 0) {
        articleId = response.data[0].id_article;
      } else if (!isNaN(parseInt(manualCode))) {
        articleId = parseInt(manualCode);
        try {
          await api.get(`articles/${articleId}/`);
        } catch (e) {
          articleId = null;
        }
      } else {
        articleId = null;
      }
      
      if (articleId) {
        onArticleFound(articleId);
        onClose();
      } else {
        setError('Article non trouvé');
        setTimeout(() => setError(null), 2000);
      }
    } catch (err) {
      console.error('Manual search error:', err);
      setError('Erreur lors de la recherche');
      setTimeout(() => setError(null), 2000);
    } finally {
      setLoading(false);
    }
  };

  // Message pour appareil non mobile
  const renderNoCameraMessage = () => (
    <Box textAlign="center" py={4}>
      <WarningIcon sx={{ fontSize: 80, color: colors.orangeAccent[500], mb: 2 }} />
      <Typography variant="h6" sx={{ color: colors.grey[100], mb: 2 }}>
        📱 Appareil mobile requis
      </Typography>
      <Typography variant="body2" sx={{ color: colors.grey[200], mb: 3 }}>
        La fonctionnalité de scan QR code nécessite une caméra.
        <br />
        Veuillez utiliser un <strong>téléphone portable ou une tablette</strong> pour scanner les QR codes.
      </Typography>
      <Box display="flex" justifyContent="center" gap={2} flexWrap="wrap">
        <Box display="flex" alignItems="center" gap={1}>
          <PhoneIphoneIcon sx={{ color: colors.greenAccent[500] }} />
          <Typography variant="caption" sx={{ color: colors.grey[300] }}>Smartphone</Typography>
        </Box>
        <Box display="flex" alignItems="center" gap={1}>
          <ComputerIcon sx={{ color: colors.grey[400] }} />
          <Typography variant="caption" sx={{ color: colors.grey[400] }}>Ordinateur (non compatible)</Typography>
        </Box>
      </Box>
    </Box>
  );

  // Message pour demander l'accès à la caméra (état initial)
  const renderRequestCamera = () => (
    <Box textAlign="center" py={4}>
      <CameraAltIcon sx={{ fontSize: 80, color: colors.blueAccent[500], mb: 2 }} />
      <Typography variant="h6" sx={{ color: colors.grey[100], mb: 2 }}>
        📷 Accès à la caméra requis
      </Typography>
      <Typography variant="body2" sx={{ color: colors.grey[200], mb: 3 }}>
        Pour scanner un QR code, l'application a besoin d'accéder à votre caméra.
      </Typography>
      <Button 
        variant="contained" 
        onClick={requestCameraAccess}
        disabled={requestingCamera}
        startIcon={requestingCamera ? <CircularProgress size={20} color="inherit" /> : <QrCodeScannerIcon />}
        sx={{ 
          bgcolor: colors.greenAccent[500], 
          '&:hover': { bgcolor: colors.greenAccent[600] },
          py: 1.5,
          px: 4,
          fontSize: '16px'
        }}
      >
        {requestingCamera ? 'Demande d\'accès...' : '🔓 Autoriser l\'accès à la caméra'}
      </Button>
    </Box>
  );

  // Message pour permission refusée
  const renderPermissionDenied = () => (
    <Box textAlign="center" py={4}>
      <WarningIcon sx={{ fontSize: 80, color: colors.redAccent[500], mb: 2 }} />
      <Typography variant="h6" sx={{ color: colors.grey[100], mb: 2 }}>
        ⚠️ Accès à la caméra refusé
      </Typography>
      <Typography variant="body2" sx={{ color: colors.grey[200], mb: 3 }}>
        Vous avez refusé l'accès à la caméra.
        <br />
        Pour scanner les QR codes, veuillez :
      </Typography>
      <Box textAlign="left" sx={{ mb: 3, pl: 2 }}>
        <Typography variant="body2" sx={{ color: colors.grey[300], mb: 1 }}>
          1. Cliquez sur l'icône 🔒 dans la barre d'adresse
        </Typography>
        <Typography variant="body2" sx={{ color: colors.grey[300], mb: 1 }}>
          2. Autorisez l'accès à la caméra
        </Typography>
        <Typography variant="body2" sx={{ color: colors.grey[300], mb: 1 }}>
          3. Rafraîchissez la page
        </Typography>
      </Box>
      <Button 
        variant="outlined" 
        onClick={requestCameraAccess}
        sx={{ color: colors.grey[100], borderColor: colors.grey[400] }}
      >
        Réessayer
      </Button>
    </Box>
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ bgcolor: colors.primary[400], display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" sx={{ color: colors.grey[100] }}>
          <QrCodeScannerIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
          Scanner un QR Code
        </Typography>
        <IconButton onClick={onClose} sx={{ color: colors.grey[100] }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ bgcolor: colors.primary[400], p: 3 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
        
        {loading ? (
          <Box display="flex" flexDirection="column" alignItems="center" py={4}>
            <CircularProgress />
            <Typography sx={{ mt: 2, color: colors.grey[100] }}>Recherche de l'article...</Typography>
          </Box>
        ) : (
          <>
            {/* Vérification du matériel */}
            {!isMobile && renderNoCameraMessage()}
            
            {/* Si mobile - demande d'abord la permission */}
            {isMobile && cameraPermission === null && renderRequestCamera()}
            
            {/* Si permission refusée */}
            {isMobile && cameraPermission === false && renderPermissionDenied()}
            
            {/* Scanner actif (permission accordée) */}
            {isMobile && cameraPermission === true && (
              <>
                <Box 
                  id={scannerContainerId} 
                  sx={{ 
                    width: '100%', 
                    minHeight: 300,
                    '& video': { width: '100%', borderRadius: '8px' }
                  }} 
                />
                
                {scanning ? (
                  <Typography variant="body2" sx={{ mt: 2, textAlign: 'center', color: colors.greenAccent[500] }}>
                    ✅ Caméra active - Placez le QR code dans le cadre
                  </Typography>
                ) : (
                  <Button 
                    fullWidth
                    variant="contained"
                    onClick={startScanner}
                    sx={{ mt: 2, bgcolor: colors.blueAccent[500] }}
                  >
                    ▶️ Démarrer le scanner
                  </Button>
                )}
              </>
            )}
            
            {/* Recherche manuelle (toujours disponible) */}
            <Box sx={{ mt: 3, pt: 2, borderTop: `1px solid ${colors.primary[500]}` }}>
              <Typography variant="caption" sx={{ color: colors.grey[300], display: 'block', mb: 1 }}>
                Ou saisissez manuellement le code :
              </Typography>
              <Box display="flex" gap={1}>
                <input
                  type="text"
                  placeholder="Code-barres ou ID article"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleManualSearch()}
                  style={{
                    flex: 1,
                    padding: '10px',
                    borderRadius: '8px',
                    border: `1px solid ${colors.grey[400]}`,
                    backgroundColor: colors.primary[500],
                    color: colors.grey[100],
                    outline: 'none'
                  }}
                />
                <Button 
                  onClick={handleManualSearch} 
                  variant="contained" 
                  sx={{ bgcolor: colors.blueAccent[500] }}
                  disabled={loading}
                >
                  Rechercher
                </Button>
              </Box>
            </Box>
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ bgcolor: colors.primary[400] }}>
        <Button onClick={onClose} variant="outlined" sx={{ color: colors.grey[100], borderColor: colors.grey[400] }}>
          Annuler
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default QRScanner;