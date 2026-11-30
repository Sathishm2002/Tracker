import { Box, Typography, Avatar, IconButton } from "@mui/material";
import { FavoriteRounded, MenuRounded } from "@mui/icons-material";

interface HeaderProps {
  onMenuClick: () => void;
}

function Header({ onMenuClick }: HeaderProps) {
  const currentDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        backgroundColor: "#FFFFFF",
        padding: { xs: "14px 16px", sm: "18px 28px" },
        borderRadius: 3,
        border: "1px solid #DBEAFE",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
        <IconButton
          aria-label="Open navigation menu"
          onClick={onMenuClick}
          sx={{
            display: { xs: "inline-flex", md: "none" },
            color: "#2563EB",
            backgroundColor: "#EFF6FF",
            borderRadius: 2,
            "&:hover": { backgroundColor: "#DBEAFE" },
          }}
        >
          <MenuRounded />
        </IconButton>

        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              color: "#2563EB",
              fontSize: { xs: "1.15rem", sm: "1.5rem" },
              display: "flex",
              alignItems: "center",
              gap: 0.75,
            }}
          >
            Hello, Beautiful! <FavoriteRounded sx={{ fontSize: { xs: 18, sm: 20 } }} />
          </Typography>

          <Typography
            variant="body2"
            sx={{
              color: "#8291A8",
              mt: 0.25,
              fontSize: { xs: "0.78rem", sm: "0.875rem" },
            }}
          >
            Welcome to your personal cycle tracker
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexShrink: 0 }}>
        <Typography
          variant="body2"
          color="#64748B"
          sx={{ display: { xs: "none", sm: "block" } }}
        >
          {currentDate}
        </Typography>

        <Avatar
          sx={{
            bgcolor: "#DBEAFE",
            color: "#2563EB",
            fontWeight: 700,
            width: { xs: 36, sm: 40 },
            height: { xs: 36, sm: 40 },
          }}
        >
          H
        </Avatar>
      </Box>
    </Box>
  );
}

export default Header;
