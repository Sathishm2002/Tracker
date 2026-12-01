import { useState } from "react";
import { Box, CircularProgress } from "@mui/material";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import AuthPage from "./pages/AuthPage";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { AppThemeProvider, useAppTheme } from "./context/ThemeContext";
import { AppRouter, RouterProvider } from "./router";

function AppShell() {
  const { user, loading } = useAuth();
  const { colors } = useAppTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: colors.pageBg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <RouterProvider>
      <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: colors.pageBg }}>
        <Sidebar
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
        />

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            minWidth: 0,
            width: { xs: "100%", md: "calc(100% - 260px)" },
            p: { xs: 2, sm: 3, md: 4 },
          }}
        >
          <Header onMenuClick={() => setMobileOpen(true)} />

          <Box sx={{ mt: { xs: 2, sm: 3 } }}>
            <AppRouter />
          </Box>
        </Box>
      </Box>
    </RouterProvider>
  );
}

function App() {
  return (
    <AppThemeProvider>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </AppThemeProvider>
  );
}

export default App;
