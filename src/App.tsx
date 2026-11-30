import { useState } from "react";
import { Box } from "@mui/material";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import { AppRouter, RouterProvider } from "./router";

function App() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <RouterProvider>
      <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#EFF6FF" }}>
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

export default App;
