import { useEffect, useState, createContext, useContext } from "react";
import { useNavigate, Outlet } from "react-router-dom";
import api from "../data/api";
import Topbar from "./global/Topbar";
import Sidebar from "./global/Sidebar";
import { CssBaseline, ThemeProvider, Box } from "@mui/material";
import { ColorModeContext, useMode } from "../theme";

export const UserContext = createContext();

function Dash() {
  const [theme, colorMode] = useMode();
  const [isSidebar, setIsSidebar] = useState(true);
  const [userRole, setUserRole] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    const role = localStorage.getItem('user_role');
    setUserRole(role);
    
    if (!token) {
      navigate('/login');
    }
  }, [navigate]);

  return (
    <UserContext.Provider value={{ userRole }}>
      <ColorModeContext.Provider value={colorMode}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <Box sx={{ display: 'flex', minHeight: '100vh' }}>
            <Sidebar />
            <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
              <Topbar />
              <Box component="main" sx={{ flexGrow: 1, p: 3, overflow: 'auto' }}>
                <Outlet />
              </Box>
            </Box>
          </Box>
        </ThemeProvider>
      </ColorModeContext.Provider>
    </UserContext.Provider>
  );
}

export default Dash;