import { useEffect, useState } from "react";
import { Box, Typography, Avatar, IconButton, Chip, Button } from "@mui/material";
import {
  DownloadRounded,
  FavoriteRounded,
  MenuRounded,
} from "@mui/icons-material";
import { useAuth } from "../context/AuthContext";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface HeaderProps {
  onMenuClick: () => void;
}

function Header({ onMenuClick }: HeaderProps) {
  const { user, isPartner } = useAuth();
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setInstallPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === "accepted") {
      setInstallPrompt(null);
    }
  };

  const currentDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const displayName = user?.name?.trim() || "Beautiful";
  const avatarInitial = displayName.charAt(0).toUpperCase();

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
              flexWrap: "wrap",
              gap: 0.75,
            }}
          >
            {isPartner ? `${displayName}'s Cycle` : `Hello, ${displayName}!`}{" "}
            <FavoriteRounded sx={{ fontSize: { xs: 18, sm: 20 } }} />
            {isPartner && (
              <Chip
                label="Partner View"
                size="small"
                sx={{
                  fontWeight: 600,
                  fontSize: 11,
                  backgroundColor: "#FCE7F3",
                  color: "#BE185D",
                  border: "1px solid #F9A8D4",
                }}
              />
            )}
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

      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexShrink: 0 }}>
        {installPrompt && (
          <Button
            size="small"
            variant="outlined"
            startIcon={<DownloadRounded />}
            onClick={() => void handleInstallClick()}
            sx={{
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 600,
              color: "#2563EB",
              borderColor: "#93C5FD",
              "&:hover": { backgroundColor: "#EFF6FF" },
            }}
          >
            Install
          </Button>
        )}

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
          {avatarInitial}
        </Avatar>
      </Box>
    </Box>
  );
}

export default Header;
