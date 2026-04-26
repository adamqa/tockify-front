import { Box, Typography, useTheme, Grid, Paper, Accordion, AccordionSummary, AccordionDetails, Button, Link } from "@mui/material";
import { tokens } from "../../theme";
import Header from "../../components/Header";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import ArticleIcon from '@mui/icons-material/Article';
import VideoLibraryIcon from '@mui/icons-material/VideoLibrary';

const Help = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  const faqs = [
    {
      question: "Comment ajouter un nouvel article ?",
      answer: "Pour ajouter un nouvel article, allez dans la section 'Articles', puis cliquez sur le bouton 'Ajouter Article'. Remplissez le formulaire avec les informations de l'article (nom, famille, prix, seuil de sécurité, etc.) et cliquez sur 'Enregistrer'."
    },
    {
      question: "Comment enregistrer une entrée de stock ?",
      answer: "Pour enregistrer une entrée de stock, allez dans la section 'Entrées Stock', puis cliquez sur 'Ajouter Entrée'. Sélectionnez l'article, le lot, la quantité et la date d'entrée."
    },
    {
      question: "Comment gérer les alertes de stock ?",
      answer: "Les alertes de stock sont automatiquement générées lorsque le stock d'un article descend en dessous du seuil de sécurité défini. Vous pouvez consulter toutes les alertes dans la section 'Alertes'."
    },
    {
      question: "Comment créer un inventaire ?",
      answer: "Pour créer un inventaire, allez dans la section 'Planification', cliquez sur 'Planifier Inventaire'. Sélectionnez les articles à inventorier, la date et le responsable."
    },
    {
      question: "Comment exporter des rapports ?",
      answer: "Dans la section 'Rapports', vous pouvez consulter différentes analyses. Utilisez le bouton 'Exporter' pour télécharger les données au format CSV ou PDF."
    },
    {
      question: "Comment modifier mon profil ?",
      answer: "Cliquez sur votre avatar en haut à droite, puis sélectionnez 'Mon profil'. Vous pourrez modifier vos informations personnelles."
    },
    {
      question: "Comment fonctionne l'analyse ABC ?",
      answer: "L'analyse ABC classe vos articles en trois catégories : A (20% des articles représentent 80% de la valeur), B (30% des articles représentent 15% de la valeur), C (50% des articles représentent 5% de la valeur)."
    },
    {
      question: "Comment interpréter les alertes de péremption ?",
      answer: "Les alertes de péremption vous informent des produits qui expirent bientôt. Une alerte rouge signifie une expiration imminente (moins de 7 jours), orange pour moins de 30 jours."
    }
  ];

  const supportContacts = [
    { icon: <EmailIcon />, label: "Email", value: "support@stockify.com", action: "mailto:support@stockify.com" },
    { icon: <PhoneIcon />, label: "Téléphone", value: "+212 5 22 12 34 56", action: "tel:+212522123456" },
    { icon: <ArticleIcon />, label: "Documentation", value: "Guide d'utilisation", action: "#" },
    { icon: <VideoLibraryIcon />, label: "Tutoriels vidéo", value: "Voir les vidéos", action: "#" },
  ];

  return (
    <Box m="20px">
      <Header title="AIDE & SUPPORT" subtitle="Questions fréquentes et assistance" />
      
      <Grid container spacing={3}>
        {/* FAQ Section */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, bgcolor: colors.primary[400], borderRadius: 3 }}>
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <HelpOutlineIcon sx={{ color: colors.blueAccent[500] }} />
              <Typography variant="h6" sx={{ color: colors.grey[100] }}>Questions fréquentes</Typography>
            </Box>
            
            {faqs.map((faq, index) => (
              <Accordion
                key={index}
                sx={{
                  bgcolor: colors.primary[500],
                  mb: 1,
                  '&:before': { display: 'none' },
                  borderRadius: 2,
                }}
              >
                <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: colors.grey[100] }} />}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: colors.grey[100] }}>{faq.question}</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography variant="body2" sx={{ color: colors.grey[200] }}>
                    {faq.answer}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Paper>
        </Grid>

        {/* Support Section */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, bgcolor: colors.primary[400], borderRadius: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ color: colors.grey[100], mb: 2 }}>Centre d'assistance</Typography>
            {supportContacts.map((contact, index) => (
              <Box
                key={index}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  p: 1.5,
                  mb: 1,
                  bgcolor: colors.primary[500],
                  borderRadius: 2,
                }}
              >
                <Box sx={{ color: colors.blueAccent[500] }}>{contact.icon}</Box>
                <Box flex={1}>
                  <Typography variant="caption" sx={{ color: colors.grey[200] }}>{contact.label}</Typography>
                  <Typography variant="body2" sx={{ color: colors.grey[100] }}>{contact.value}</Typography>
                </Box>
                <Link href={contact.action} sx={{ color: colors.greenAccent[500], textDecoration: 'none' }}>Contacter</Link>
              </Box>
            ))}
          </Paper>

          <Paper sx={{ p: 3, bgcolor: colors.primary[400], borderRadius: 3 }}>
            <Typography variant="h6" sx={{ color: colors.grey[100], mb: 2 }}>Version</Typography>
            <Typography variant="body2" sx={{ color: colors.grey[200] }}>
              Stockify - Version 1.0.0
            </Typography>
            <Typography variant="caption" sx={{ color: colors.grey[300] }}>
              Dernière mise à jour: Avril 2026
            </Typography>
            <Button
              fullWidth
              variant="outlined"
              sx={{ mt: 2, color: colors.grey[100], borderColor: colors.grey[400] }}
              onClick={() => window.open('https://stockify.com/changelog', '_blank')}
            >
              Voir les nouveautés
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Help;