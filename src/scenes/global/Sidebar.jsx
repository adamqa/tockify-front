import { useState, useEffect } from "react";
import { ProSidebar, Menu, MenuItem } from "react-pro-sidebar";
import { Box, IconButton, Typography, useTheme, Avatar, CircularProgress } from "@mui/material";
import { Link } from "react-router-dom";
import "react-pro-sidebar/dist/css/styles.css";
import { tokens } from "../../theme";
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import InventoryOutlinedIcon from '@mui/icons-material/InventoryOutlined';
import FmdGoodOutlinedIcon from '@mui/icons-material/FmdGoodOutlined';
import ArrowCircleDownOutlinedIcon from '@mui/icons-material/ArrowCircleDownOutlined';
import ArrowCircleUpOutlinedIcon from '@mui/icons-material/ArrowCircleUpOutlined';
import SwapHorizOutlinedIcon from '@mui/icons-material/SwapHorizOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import TimelineOutlinedIcon from '@mui/icons-material/TimelineOutlined';
import QrCodeScannerOutlinedIcon from '@mui/icons-material/QrCodeScannerOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined';
import MenuOutlinedIcon from '@mui/icons-material/MenuOutlined';
import api from "../../data/api";

const Item = ({ title, to, icon, selected, setSelected, visible }) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  
  // Don't render if not visible
  if (visible === false) return null;
  
  return (
    <MenuItem
      active={selected === title}
      style={{
        color: colors.grey[100],
      }}
      onClick={() => setSelected(title)}
      icon={icon}
    >
      <Typography>{title}</Typography>
      <Link to={to} />
    </MenuItem>
  );
};

const Sidebar = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [selected, setSelected] = useState("Dashboard");
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const role = localStorage.getItem('user_role');
        setUserRole(role);
        
        if (token) {
          try {
            const response = await api.get('auth/profile/');
            setUser(response.data);
          } catch (e) {
            setUser({ username: 'Utilisateur', role: role });
          }
        }
      } catch (error) {
        console.error('Error fetching user info:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchUserInfo();
  }, []);

  const getUserName = () => {
    if (user) {
      if (user.first_name && user.last_name) {
        return `${user.first_name} ${user.last_name}`;
      }
      if (user.username) {
        return user.username;
      }
    }
    return 'Utilisateur';
  };

  const getUserRole = () => {
    const roleMap = {
      'Responsable_magasin': 'Responsable Magasin',
      'magasinier': 'Magasinier',
      'Responsable_Audit': 'Responsable Audit',
    };
    return roleMap[userRole] || userRole || 'Chargement...';
  };

  const getUserInitials = () => {
    const name = getUserName();
    return name.charAt(0).toUpperCase();
  };

  // Define menu items with role-based visibility
 const menuItems = [
    { title: "Tableau de bord", to: "/index", icon: <DashboardOutlinedIcon />, roles: ['Responsable_magasin', 'magasinier', 'Responsable_Audit'] },
    { title: "Articles", to: "/articles", icon: <ArticleOutlinedIcon />, roles: ['Responsable_magasin', 'magasinier', 'Responsable_Audit'] },
    { title: "Lots", to: "/lots", icon: <InventoryOutlinedIcon />, roles: ['Responsable_magasin', 'magasinier', 'Responsable_Audit'] },
    { title: "Emplacements", to: "/emplacement", icon: <FmdGoodOutlinedIcon />, roles: ['Responsable_magasin', 'magasinier'] },
    { title: "Entrees Stock", to: "/entree", icon: <ArrowCircleDownOutlinedIcon />, roles: ['Responsable_magasin', 'magasinier'] },
    { title: "Sortie", to: "/sortie", icon: <ArrowCircleUpOutlinedIcon />, roles: ['Responsable_magasin', 'magasinier'] },
    { title: "Transfert", to: "/transfert", icon: <SwapHorizOutlinedIcon />, roles: ['Responsable_magasin', 'magasinier'] },
    { title: "Alertes", to: "/alertes", icon: <WarningAmberOutlinedIcon />, roles: ['Responsable_magasin', 'magasinier', 'Responsable_Audit'] },
    { title: "Inventaire", to: "/planification", icon: <CalendarMonthOutlinedIcon />, roles: ['Responsable_magasin', 'Responsable_Audit'] },
    { title: "Rapports", to: "/reports", icon: <InsertDriveFileOutlinedIcon />, roles: ['Responsable_magasin', 'Responsable_Audit'] },
    { title: "Mouvements", to: "/mouvements", icon: <TimelineOutlinedIcon />, roles: ['Responsable_magasin'] },
    { title: "Tracabilite", to: "/tracabilite", icon: <QrCodeScannerOutlinedIcon />, roles: ['Responsable_magasin', 'Responsable_Audit'] },
    { title: "Fournisseurs", to: "/suppliers", icon: <LocalShippingOutlinedIcon />, roles: ['Responsable_magasin'] },
    { title: "Forecasting", to: "/forecasting", icon: <TrendingUpOutlinedIcon />, roles: ['Responsable_magasin'] },
  ];

  return (
    <Box
      sx={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        position: 'sticky',
        top: 0,
        '& .pro-sidebar': {
          height: '100%',
          flex: 1,
        },
        '& .pro-sidebar-inner': {
          background: `${theme.palette.background.paper} !important`,
          height: '100%',
        },
        '& .pro-sidebar .pro-menu > ul': {
          paddingBottom: '0',
        },
        '& .pro-icon-wrapper': {
          backgroundColor: "transparent !important",
        },
        '& .pro-inner-item': {
          padding: "5px 35px 5px 20px !important",
        },
        '& .pro-inner-item:hover': {
          color: "#868dfb !important",
        },
        '& .pro-menu-item.active': {
          color: "#6870fa !important",
        },
      }}
    >
      <ProSidebar collapsed={isCollapsed}>
        <Menu iconShape="square">
          <MenuItem
            onClick={() => setIsCollapsed(!isCollapsed)}
            icon={isCollapsed ? <MenuOutlinedIcon /> : undefined}
            style={{
              margin: "10px 0 20px 0",
              color: colors.grey[100],
            }}
          >
            {!isCollapsed && (
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                ml="15px"
              >
                <Typography variant="h3" color={colors.grey[100]} fontWeight="bold">
                  STOCKIFY
                </Typography>
                <IconButton onClick={() => setIsCollapsed(!isCollapsed)}>
                  <MenuOutlinedIcon />
                </IconButton>
              </Box>
            )}
          </MenuItem>

          {!isCollapsed && (
            <Box mb="25px">
              <Box display="flex" justifyContent="center" alignItems="center">
                {loading ? (
                  <CircularProgress size={60} />
                ) : (
                  <Avatar
                    sx={{
                      width: 80,
                      height: 80,
                      backgroundColor: colors.blueAccent[600],
                      fontSize: '32px',
                      cursor: 'pointer'
                    }}
                  >
                    {getUserInitials()}
                  </Avatar>
                )}
              </Box>
              <Box textAlign="center">
                <Typography
                  variant="h4"
                  color={colors.grey[100]}
                  fontWeight="bold"
                  sx={{ m: "10px 0 0 0" }}
                >
                  {getUserName()}
                </Typography>
                <Typography variant="body1" color={colors.greenAccent[500]}>
                  {getUserRole()}
                </Typography>
              </Box>
            </Box>
          )}

          <Box paddingLeft={isCollapsed ? undefined : "10%"}>
            {menuItems.map((item) => (
              <Item
                key={item.title}
                title={item.title}
                to={item.to}
                icon={item.icon}
                selected={selected}
                setSelected={setSelected}
                visible={item.roles.includes(userRole)}
              />
            ))}
          </Box>
        </Menu>
      </ProSidebar>
    </Box>
  );
};

export default Sidebar;