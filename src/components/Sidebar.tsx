import {
  Box,
  Button,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
} from "@mui/material";
import { LogoutRounded } from "@mui/icons-material";
import { useAuth } from "../context/AuthContext";
import { appRoutes, useRouter } from "../router";

const DRAWER_WIDTH = 260;

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  const { currentPath, navigate } = useRouter();
  const { user, isPartner, logout } = useAuth();

  const visibleRoutes = isPartner
    ? appRoutes.filter((route) => route.path !== "/settings")
    : appRoutes;

  const handleNavigate = (path: string) => {
    navigate(path);
    onClose();
  };

  const handleLogout = () => {
    onClose();
    logout();
  };

  const drawerContent = (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        padding: "20px 15px",
      }}
    >
      {/* Logo */}
      <Box sx={{ px: 2, py: 2, mb: 3 }}>
        <Typography
          variant="h5"
          sx={{
            color: "#2563EB",
            fontWeight: 700,
          }}
        >
          ❤️ HerCycle
        </Typography>

        <Typography
          variant="body2"
          sx={{ color: "#8291A8", mt: 0.5 }}
        >
          Personal Cycle Tracker
        </Typography>
      </Box>

      <Divider sx={{ mb: 3, borderColor: "#DBEAFE" }} />

      <List sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        {visibleRoutes.map((route) => {
          const isSelected = currentPath === route.path;
          return (
            <ListItemButton
              key={route.path}
              selected={isSelected}
              onClick={() => handleNavigate(route.path)}
              sx={{
                borderRadius: 2,
                py: 1.3,
                color: "#64748B",

                "&.Mui-selected": {
                  backgroundColor: "#DBEAFE",
                  color: "#2563EB",
                },

                "&.Mui-selected:hover": {
                  backgroundColor: "#BFDBFE",
                },

                "&:hover": {
                  backgroundColor: "#EFF6FF",
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 40,
                  color: "inherit",
                }}
              >
                {route.icon}
              </ListItemIcon>

              <ListItemText
                primary={route.name}
                slotProps={{
                  primary: {
                    sx: {
                      fontSize: 14,
                      fontWeight: isSelected ? 600 : 400,
                    },
                  },
                }}
              />
            </ListItemButton>
          );
        })}
      </List>

      {/* Footer */}
      <Box sx={{ mt: "auto", pt: 3 }}>
        <Divider sx={{ mb: 2, borderColor: "#DBEAFE" }} />

        {user && (
          <Box sx={{ px: 1, mb: 1.5 }}>
            <Typography
              variant="body2"
              noWrap
              sx={{ fontWeight: 600, color: "#1E3A8A" }}
            >
              {user.name}
            </Typography>
            <Typography
              variant="caption"
              noWrap
              sx={{ display: "block", color: "#8291A8" }}
            >
              {isPartner ? "Partner Access" : user.email}
            </Typography>
          </Box>
        )}

        <Button
          fullWidth
          variant="outlined"
          color="inherit"
          startIcon={<LogoutRounded />}
          onClick={handleLogout}
          sx={{
            mb: 2,
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 600,
            color: "#64748B",
            borderColor: "#DBEAFE",
            "&:hover": {
              color: "#DC2626",
              borderColor: "#FECACA",
              backgroundColor: "#FEF2F2",
            },
          }}
        >
          Sign Out
        </Button>

        <Typography
          variant="caption"
          sx={{
            display: "block",
            textAlign: "center",
            color: "#8291A8",
          }}
        >
          Made with ❤️ for you
        </Typography>
      </Box>
    </Box>
  );

  const paperSx = {
    width: DRAWER_WIDTH,
    boxSizing: "border-box",
    backgroundColor: "#FFFFFF",
    borderRight: "1px solid #DBEAFE",
  };

  return (
    <Box
      component="nav"
      sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}
    >
      {/* Mobile temporary drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": paperSx,
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop permanent drawer */}
      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: "none", md: "block" },
          "& .MuiDrawer-paper": paperSx,
        }}
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
}

export default Sidebar;
