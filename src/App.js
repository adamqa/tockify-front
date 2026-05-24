import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';

// Import all components normally
import { Login } from './components/login/Login';
import { Register } from './components/login/Register';
import { Logout } from './components/login/Logout';
import GestionUtilisateurs from "./scenes/users";
import Dash from './scenes/Dash';
import Unauthorized from './components/Unauthorized';
import Dashboard from './scenes/dashboard';
import Articles from './scenes/Articles';
import ArticleForm from './scenes/ArticleForm';
import ArticleDetail from './scenes/ArticleDetail';
import Lots from './scenes/lots';
import Planification from './scenes/planification';
import Entree from './scenes/entree';
import Emplacement from './scenes/emplacement';
import Reports from './scenes/reports';
import Alerts from './scenes/alertes';
import Sortie from './scenes/sortie';
import Transfert from './scenes/transfert';
import Mouvements from "./scenes/historique/";
import Tracabilite from "./scenes/tracabilite";
import Suppliers from './scenes/suppliers';
import Forecasting from './scenes/forecasting';
import Profile from './scenes/profile';
import Settings from './scenes/settings';
import Help from './scenes/help';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/logout" element={<Logout />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        
        {/* Dashboard routes with role-based access control */}

        <Route path="/" element={<Dash />}>
          <Route path="index" element={
            <ProtectedRoute allowedRoles={['Responsable_magasin', 'magasinier', 'Responsable_Audit']}>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/gestion-utilisateurs" element={
            <ProtectedRoute allowedRoles={['Responsable_magasin']}>
              <GestionUtilisateurs />
            </ProtectedRoute>
          } 
        />
          <Route path="articles" element={
            <ProtectedRoute allowedRoles={['Responsable_magasin', 'magasinier', 'Responsable_Audit']}>
              <Articles />
            </ProtectedRoute>
          } />
          <Route path="articles/new" element={
              <ProtectedRoute allowedRoles={['Responsable_magasin', 'magasinier']}>
                <ArticleForm />
              </ProtectedRoute>
            } 
          />
          <Route path="articles/edit/:id" element={
              <ProtectedRoute allowedRoles={['Responsable_magasin', 'magasinier']}>
                <ArticleForm />
              </ProtectedRoute>
            } 
          />
          <Route path="articles/:id" element={
              <ProtectedRoute allowedRoles={['Responsable_magasin', 'magasinier', 'Responsable_Audit']}>
                <ArticleDetail />
              </ProtectedRoute>
            } 
          />
          <Route path="lots" element={
            <ProtectedRoute allowedRoles={['Responsable_magasin', 'magasinier', 'Responsable_Audit']}>
              <Lots />
            </ProtectedRoute>
          } />
          
          <Route path="emplacement" element={
            <ProtectedRoute allowedRoles={['Responsable_magasin', 'magasinier', 'Responsable_Audit']}>
              <Emplacement />
            </ProtectedRoute>
          } />
          
          <Route path="entree" element={
            <ProtectedRoute allowedRoles={['Responsable_magasin', 'magasinier']}>
              <Entree />
            </ProtectedRoute>
          } />
          
          <Route path="sortie" element={
            <ProtectedRoute allowedRoles={['Responsable_magasin', 'magasinier']}>
              <Sortie />
            </ProtectedRoute>
          } />

          <Route path="transfert" element={
            <ProtectedRoute allowedRoles={['Responsable_magasin', 'magasinier']}>
              <Transfert />
            </ProtectedRoute>
          } />
          
          <Route path="planification" element={
            <ProtectedRoute allowedRoles={['Responsable_magasin', 'Responsable_Audit']}>
              <Planification />
            </ProtectedRoute>
          } />
          
          <Route path="alertes" element={
            <ProtectedRoute allowedRoles={['Responsable_magasin', 'magasinier', 'Responsable_Audit']}>
              <Alerts />
            </ProtectedRoute>
          } />
          <Route path="mouvements" element={
            <ProtectedRoute allowedRoles={['Responsable_magasin']}>
              <Mouvements />
            </ProtectedRoute>
          } />
          <Route path="tracabilite" element={
            <ProtectedRoute allowedRoles={['Responsable_magasin', 'Responsable_Audit']}>
              <Tracabilite  />
            </ProtectedRoute>
          } />
          <Route path="reports" element={
            <ProtectedRoute allowedRoles={['Responsable_magasin', 'Responsable_Audit']}>
              <Reports />
            </ProtectedRoute>
          } />
          
          <Route path="suppliers" element={
            <ProtectedRoute allowedRoles={['Responsable_magasin']}>
              <Suppliers />
            </ProtectedRoute>
          } />
          
          <Route path="forecasting" element={
            <ProtectedRoute allowedRoles={['Responsable_magasin']}>
              <Forecasting />
            </ProtectedRoute>
          } />
          
          <Route path="profile" element={
            <ProtectedRoute allowedRoles={['Responsable_magasin', 'magasinier', 'Responsable_Audit']}>
              <Profile />
            </ProtectedRoute>
          } />
          
          <Route path="settings" element={
            <ProtectedRoute allowedRoles={['Responsable_magasin', 'magasinier', 'Responsable_Audit']}>
              <Settings />
            </ProtectedRoute>
          } />
          
          <Route path="help" element={
            <ProtectedRoute allowedRoles={['Responsable_magasin', 'magasinier', 'Responsable_Audit']}>
              <Help />
            </ProtectedRoute>
          } />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;