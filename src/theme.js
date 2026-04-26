import { createContext, useState, useMemo } from "react";
import { createTheme } from "@mui/material/styles";

// ----- Your exact colors -----
const BACKGROUND_MAIN = "#e9ecf3";   // Page background
const BOX_BACKGROUND = "#ffffff";    // Cards, grids, white boxes
const TEXT_PRIMARY = "#000000";      // All primary text = BLACK
const TEXT_SECONDARY = "#a2b1ba";    // All secondary text = light gray-blue
const BORDER = "#d6d9df";            // Borders

// Accent colors (for buttons, status, etc.)
const ACCENT_PRIMARY = "#2c3e50";    // Dark slate for primary buttons
const ACCENT_SUCCESS = "#27ae60";    // Green for success indicators
const ACCENT_WARNING = "#e67e22";    // Orange for warnings
const ACCENT_ERROR = "#e74c3c";      // Red for errors
const ACCENT_INFO = "#3498db";       // Blue for info

// ----- tokens function: provides all color arrays that components expect -----
export const tokens = (mode = "light") => {
  return {
    // Primary colors (used for backgrounds, buttons, etc.)
    primary: {
      100: ACCENT_PRIMARY,
      200: ACCENT_PRIMARY,
      300: ACCENT_PRIMARY,
      400: BOX_BACKGROUND,        // Box background = WHITE
      500: ACCENT_PRIMARY,        // Primary buttons = dark slate
      600: ACCENT_PRIMARY,
      700: ACCENT_PRIMARY,
      800: ACCENT_PRIMARY,
      900: ACCENT_PRIMARY,
    },
    // Secondary colors
    secondary: {
      100: TEXT_SECONDARY,
      200: TEXT_SECONDARY,
      300: TEXT_SECONDARY,
      400: TEXT_SECONDARY,
      500: TEXT_SECONDARY,
      600: TEXT_SECONDARY,
      700: TEXT_SECONDARY,
      800: TEXT_SECONDARY,
      900: TEXT_SECONDARY,
    },
    // Success indicators (green)
    greenAccent: {
      100: ACCENT_SUCCESS,
      200: ACCENT_SUCCESS,
      300: ACCENT_SUCCESS,
      400: ACCENT_SUCCESS,
      500: ACCENT_SUCCESS,
      600: ACCENT_SUCCESS,
      700: ACCENT_SUCCESS,
      800: ACCENT_SUCCESS,
      900: ACCENT_SUCCESS,
    },
    // Error indicators (red)
    redAccent: {
      100: ACCENT_ERROR,
      200: ACCENT_ERROR,
      300: ACCENT_ERROR,
      400: ACCENT_ERROR,
      500: ACCENT_ERROR,
      600: ACCENT_ERROR,
      700: ACCENT_ERROR,
      800: ACCENT_ERROR,
      900: ACCENT_ERROR,
    },
    // Info indicators (blue)
    blueAccent: {
      100: ACCENT_INFO,
      200: ACCENT_INFO,
      300: ACCENT_INFO,
      400: ACCENT_INFO,
      500: ACCENT_INFO,
      600: ACCENT_INFO,
      700: ACCENT_INFO,
      800: ACCENT_INFO,
      900: ACCENT_INFO,
    },
    // Warning indicators (orange)
    orangeAccent: {
      100: ACCENT_WARNING,
      200: ACCENT_WARNING,
      300: ACCENT_WARNING,
      400: ACCENT_WARNING,
      500: ACCENT_WARNING,
      600: ACCENT_WARNING,
      700: ACCENT_WARNING,
      800: ACCENT_WARNING,
      900: ACCENT_WARNING,
    },
    // Grey palette (text, borders, backgrounds)
    grey: {
      100: TEXT_PRIMARY,      // Primary text = BLACK
      200: TEXT_SECONDARY,    // Secondary text = #a2b1ba
      300: BORDER,            // Borders
      400: BACKGROUND_MAIN,   // Page background
      500: BOX_BACKGROUND,    // Box background = WHITE
      600: "#f0f2f5",
      700: "#e4e7ec",
      800: "#d0d5dd",
      900: "#c0c5ce",
    },
  };
};

// ----- MUI theme settings -----
const themeSettings = () => {
  const colors = tokens();
  
  return {
    palette: {
      mode: "light",
      primary: { main: ACCENT_PRIMARY, contrastText: "#ffffff" },
      secondary: { main: TEXT_SECONDARY, contrastText: TEXT_PRIMARY },
      success: { main: ACCENT_SUCCESS },
      error: { main: ACCENT_ERROR },
      warning: { main: ACCENT_WARNING },
      info: { main: ACCENT_INFO },
      background: {
        default: BACKGROUND_MAIN,
        paper: BOX_BACKGROUND,
      },
      text: {
        primary: TEXT_PRIMARY,    // BLACK for all primary text
        secondary: TEXT_SECONDARY, // #a2b1ba for secondary text
      },
      divider: BORDER,
    },
    typography: {
      fontFamily: "'Inter', 'Roboto', 'Segoe UI', sans-serif",
      fontSize: 14,
      // All text colors are explicitly set to use the palette
      h1: { fontSize: 32, fontWeight: 700, color: TEXT_PRIMARY },
      h2: { fontSize: 28, fontWeight: 700, color: TEXT_PRIMARY },
      h3: { fontSize: 24, fontWeight: 600, color: TEXT_PRIMARY },
      h4: { fontSize: 20, fontWeight: 600, color: TEXT_PRIMARY },
      h5: { fontSize: 18, fontWeight: 600, color: TEXT_PRIMARY },
      h6: { fontSize: 16, fontWeight: 600, color: TEXT_PRIMARY },
      body1: { fontSize: 14, lineHeight: 1.5, color: TEXT_PRIMARY },
      body2: { fontSize: 13, lineHeight: 1.5, color: TEXT_SECONDARY },
      button: { fontSize: 14, fontWeight: 600, textTransform: "none", color: TEXT_PRIMARY },
      caption: { fontSize: 12, color: TEXT_SECONDARY },
      overline: { fontSize: 11, color: TEXT_SECONDARY },
    },
    shape: { borderRadius: 8 },
    components: {
      MuiButton: {
        styleOverrides: {
          root: { textTransform: "none", fontWeight: 600 },
          containedPrimary: { backgroundColor: ACCENT_PRIMARY, color: "#ffffff" },
          containedSecondary: { backgroundColor: TEXT_SECONDARY, color: TEXT_PRIMARY },
          outlinedPrimary: { borderColor: ACCENT_PRIMARY, color: ACCENT_PRIMARY },
          textPrimary: { color: ACCENT_PRIMARY },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: { backgroundColor: BOX_BACKGROUND, borderRadius: 12, border: `1px solid ${BORDER}` },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: { backgroundColor: BOX_BACKGROUND, borderRadius: 12, backgroundImage: "none", border: `1px solid ${BORDER}` },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: { borderBottomColor: BORDER, color: TEXT_PRIMARY },
          head: { backgroundColor: BACKGROUND_MAIN, fontWeight: 600, color: TEXT_PRIMARY },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: { backgroundColor: ACCENT_PRIMARY, color: "#ffffff" },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: { backgroundColor: BOX_BACKGROUND, borderRight: `1px solid ${BORDER}` },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { backgroundColor: BACKGROUND_MAIN, color: TEXT_PRIMARY },
          colorPrimary: { backgroundColor: ACCENT_PRIMARY, color: "#ffffff" },
        },
      },
      MuiTypography: {
        styleOverrides: {
          root: { color: TEXT_PRIMARY }, // Ensures all Typography uses black by default
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: { color: TEXT_SECONDARY, "&.Mui-focused": { color: ACCENT_PRIMARY } },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            "& .MuiOutlinedInput-notchedOutline": { borderColor: BORDER },
            "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: ACCENT_PRIMARY },
          },
          input: { color: TEXT_PRIMARY },
        },
      },
      MuiSelect: { styleOverrides: { root: { color: TEXT_PRIMARY } } },
      MuiMenuItem: { styleOverrides: { root: { color: TEXT_PRIMARY } } },
      MuiDataGrid: {
        styleOverrides: {
          root: { backgroundColor: BOX_BACKGROUND, border: `1px solid ${BORDER}`, color: TEXT_PRIMARY },
          columnHeaders: { backgroundColor: BACKGROUND_MAIN, color: TEXT_PRIMARY, fontWeight: 600 },
          cell: { borderBottomColor: BORDER, color: TEXT_PRIMARY },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: { color: TEXT_SECONDARY, "&.Mui-selected": { color: ACCENT_PRIMARY } },
        },
      },
      MuiTabs: { styleOverrides: { indicator: { backgroundColor: ACCENT_PRIMARY } } },
    },
  };
};

export const ColorModeContext = createContext({ toggleColorMode: () => {} });

export const useMode = () => {
  const [mode, setMode] = useState("light");
  const colorMode = useMemo(
    () => ({
      toggleColorMode: () => {
      },
    }),
    []
  );
  const theme = useMemo(() => createTheme(themeSettings()), []);
  return [theme, colorMode];
};