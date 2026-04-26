import { Box, useTheme } from "@mui/material";
import Header from "../../components/Header";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import Typography from "@mui/material/Typography";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { tokens } from "../../theme";

const FAQ = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  
  const faqData = [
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

  return (
    <Box m="20px">
      <Header title="FAQ" subtitle="Questions fréquemment posées" />

      {faqData.map((faq, index) => (
        <Accordion 
          key={index}
          defaultExpanded={index === 0}
          sx={{
            bgcolor: colors.primary[400],
            mb: 2,
            borderRadius: "8px !important",
            '&:before': { display: 'none' },
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}
        >
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: colors.grey[100] }} />}>
            <Typography variant="h5" sx={{ color: colors.grey[100], fontWeight: 500 }}>
              {faq.question}
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography sx={{ color: colors.grey[200], lineHeight: 1.6 }}>
              {faq.answer}
            </Typography>
          </AccordionDetails>
        </Accordion>
      ))}
    </Box>
  );
};

export default FAQ;