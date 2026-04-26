import { Box, Button, TextField, MenuItem, Grid, Paper, Typography, CircularProgress, Alert, Chip } from "@mui/material";
import { useTheme } from "@mui/material";
import { tokens } from "../../theme";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Formik, Form } from "formik";
import * as yup from "yup";
import Header from "../../components/Header";
import api from "../../data/api";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveIcon from "@mui/icons-material/Save";
import DeleteIcon from "@mui/icons-material/Delete";

// Validation schema
const articleSchema = yup.object().shape({
  nom_article: yup.string().required("Le nom de l'article est requis"),
  famille: yup.string().required("La famille est requise"),
  sous_famille: yup.string(),
  categorie: yup.string(),
  unite_mesure: yup.string().required("L'unité de mesure est requise"),
  prix_unitaire: yup.number().positive().required("Le prix unitaire est requis"),
  seuil_securite: yup.number().positive().required("Le seuil de sécurité est requis"),
  date_peremption: yup.date().nullable(),
  statut: yup.string().required("Le statut est requis"),
  description: yup.string(),
  methode_valorisation: yup.string().required("La méthode de valorisation est requise")
});

const ArticleForm = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [initialValues, setInitialValues] = useState({
    nom_article: "",
    description: "",
    famille: "MP",
    sous_famille: "",
    categorie: "",
    unite_mesure: "pièce",
    prix_unitaire: "",
    date_peremption: null,
    statut: "disponible",
    seuil_securite: "",
    classe_abc: "C",
    methode_valorisation: "FIFO"
  });
  const [pageLoading, setPageLoading] = useState(id ? true : false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (id) {
      fetchArticle();
    }
  }, [id]);

  const fetchArticle = async () => {
    try {
      const response = await api.get(`articles/${id}/`);
      const article = response.data;
      setInitialValues({
        nom_article: article.nom_article || "",
        description: article.description || "",
        famille: article.famille || "MP",
        sous_famille: article.sous_famille || "",
        categorie: article.categorie || "",
        unite_mesure: article.unite_mesure || "pièce",
        prix_unitaire: article.prix_unitaire || "",
        date_peremption: article.date_peremption || null,
        statut: article.statut || "disponible",
        seuil_securite: article.seuil_securite || "",
        classe_abc: article.classe_abc || "C",
        methode_valorisation: article.methode_valorisation || "FIFO"
      });
    } catch (error) {
      console.error("Error fetching article:", error);
      setError("Impossible de charger l'article");
    } finally {
      setPageLoading(false);
    }
  };

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      setLoading(true);
      const data = {
        ...values,
        prix_unitaire: parseFloat(values.prix_unitaire),
        seuil_securite: parseInt(values.seuil_securite),
        date_peremption: values.date_peremption || null
      };
      
      if (id) {
        await api.put(`articles/${id}/`, data);
      } else {
        await api.post('articles/', data);
      }
      navigate('/articles');
    } catch (error) {
      console.error("Error saving article:", error);
      setError(error.response?.data?.message || "Erreur lors de l'enregistrement");
    } finally {
      setLoading(false);
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cet article ?")) {
      try {
        await api.delete(`articles/${id}/`);
        navigate('/articles');
      } catch (error) {
        console.error("Error deleting article:", error);
        setError("Erreur lors de la suppression");
      }
    }
  };

  if (pageLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="60vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box m="20px">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb="20px">
        <Box display="flex" alignItems="center" gap={2}>
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/articles')}
            sx={{ color: colors.grey[100], borderColor: colors.grey[400] }}
          >
            Retour
          </Button>
          <Header 
            title={id ? "MODIFIER L'ARTICLE" : "NOUVEL ARTICLE"} 
            subtitle={id ? "Modifier les informations de l'article" : "Ajouter un nouvel article au stock"} 
          />
        </Box>
        {id && (
          <Button
            variant="contained"
            startIcon={<DeleteIcon />}
            onClick={handleDelete}
            sx={{ backgroundColor: colors.redAccent[500], '&:hover': { backgroundColor: colors.redAccent[600] } }}
          >
            Supprimer
          </Button>
        )}
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Formik
        initialValues={initialValues}
        validationSchema={articleSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ values, errors, touched, handleChange, handleBlur, isSubmitting }) => (
          <Form>
            <Grid container spacing={3}>
              {/* Informations de base */}
              <Grid item xs={12}>
                <Paper sx={{ p: 3, bgcolor: colors.primary[400] }}>
                  <Typography variant="h6" sx={{ color: colors.grey[100], mb: 2 }}>Informations générales</Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        name="nom_article"
                        label="Nom de l'article"
                        value={values.nom_article}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={touched.nom_article && !!errors.nom_article}
                        helperText={touched.nom_article && errors.nom_article}
                        required
                        sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        multiline
                        rows={3}
                        name="description"
                        label="Description"
                        value={values.description}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        select
                        fullWidth
                        name="famille"
                        label="Famille"
                        value={values.famille}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={touched.famille && !!errors.famille}
                        helperText={touched.famille && errors.famille}
                        required
                        sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                      >
                        <MenuItem value="MP">MP (Matières Premières)</MenuItem>
                        <MenuItem value="PF">PF (Produits Finis)</MenuItem>
                        <MenuItem value="SPF">SPF (Semi-Produits Finis)</MenuItem>
                        <MenuItem value="P.RECH">P.RECH (Produits de Recherche)</MenuItem>
                        <MenuItem value="consommable">Consommable</MenuItem>
                      </TextField>
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        name="sous_famille"
                        label="Sous-famille"
                        value={values.sous_famille}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        name="categorie"
                        label="Catégorie"
                        value={values.categorie}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        select
                        fullWidth
                        name="unite_mesure"
                        label="Unité de mesure"
                        value={values.unite_mesure}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={touched.unite_mesure && !!errors.unite_mesure}
                        helperText={touched.unite_mesure && errors.unite_mesure}
                        required
                        sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                      >
                        <MenuItem value="pièce">Pièce</MenuItem>
                        <MenuItem value="kg">Kilogramme</MenuItem>
                        <MenuItem value="litre">Litre</MenuItem>
                        <MenuItem value="mètre">Mètre</MenuItem>
                        <MenuItem value="boîte">Boîte</MenuItem>
                        <MenuItem value="carton">Carton</MenuItem>
                      </TextField>
                    </Grid>
                  </Grid>
                </Paper>
              </Grid>

              {/* Informations de stock */}
              <Grid item xs={12}>
                <Paper sx={{ p: 3, bgcolor: colors.primary[400] }}>
                  <Typography variant="h6" sx={{ color: colors.grey[100], mb: 2 }}>Gestion du stock</Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        type="number"
                        name="prix_unitaire"
                        label="Prix unitaire (DH)"
                        value={values.prix_unitaire}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={touched.prix_unitaire && !!errors.prix_unitaire}
                        helperText={touched.prix_unitaire && errors.prix_unitaire}
                        required
                        inputProps={{ step: "0.01", min: 0 }}
                        sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        type="number"
                        name="seuil_securite"
                        label="Seuil de sécurité"
                        value={values.seuil_securite}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={touched.seuil_securite && !!errors.seuil_securite}
                        helperText={touched.seuil_securite && errors.seuil_securite}
                        required
                        inputProps={{ min: 0 }}
                        sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        select
                        fullWidth
                        name="statut"
                        label="Statut"
                        value={values.statut}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                      >
                        <MenuItem value="disponible">Disponible</MenuItem>
                        <MenuItem value="bloqué">Bloqué</MenuItem>
                        <MenuItem value="en contrôle">En contrôle</MenuItem>
                        <MenuItem value="réservé">Réservé</MenuItem>
                      </TextField>
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        select
                        fullWidth
                        name="classe_abc"
                        label="Classe ABC"
                        value={values.classe_abc}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                      >
                        <MenuItem value="A">A (Haute valeur)</MenuItem>
                        <MenuItem value="B">B (Valeur moyenne)</MenuItem>
                        <MenuItem value="C">C (Faible valeur)</MenuItem>
                      </TextField>
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        select
                        fullWidth
                        name="methode_valorisation"
                        label="Méthode de valorisation"
                        value={values.methode_valorisation}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                      >
                        <MenuItem value="FIFO">FIFO (Premier entré, premier sorti)</MenuItem>
                        <MenuItem value="LIFO">LIFO (Dernier entré, premier sorti)</MenuItem>
                        <MenuItem value="CMP">CMP (Coût moyen pondéré)</MenuItem>
                      </TextField>
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        type="date"
                        name="date_peremption"
                        label="Date de péremption"
                        value={values.date_peremption || ""}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        InputLabelProps={{ shrink: true }}
                        sx={{ '& .MuiInputLabel-root': { color: colors.grey[200] }, '& .MuiOutlinedInput-root': { color: colors.grey[100] } }}
                      />
                    </Grid>
                  </Grid>
                </Paper>
              </Grid>

              {/* Actions */}
              <Grid item xs={12}>
                <Box display="flex" justifyContent="flex-end" gap={2}>
                  <Button
                    variant="outlined"
                    onClick={() => navigate('/articles')}
                    sx={{ color: colors.grey[100], borderColor: colors.grey[400] }}
                  >
                    Annuler
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={isSubmitting || loading}
                    startIcon={<SaveIcon />}
                    sx={{ backgroundColor: colors.greenAccent[500], '&:hover': { backgroundColor: colors.greenAccent[600] } }}
                  >
                    {isSubmitting || loading ? "Enregistrement..." : "Enregistrer"}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </Form>
        )}
      </Formik>
    </Box>
  );
};

export default ArticleForm;