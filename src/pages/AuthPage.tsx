import { useState, type FormEvent, type SyntheticEvent } from "react";
import {
  Alert,
  Box,
  Button,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  DarkModeRounded,
  FavoriteRounded,
  LightModeRounded,
  VisibilityOffOutlined,
  VisibilityOutlined,
} from "@mui/icons-material";
import { useAuth } from "../context/AuthContext";
import { useAppTheme } from "../context/ThemeContext";

type AuthMode = "login" | "register" | "partner";

const AuthPage = () => {
  const { login, register, partnerLogin } = useAuth();
  const { isDark, colors, toggleTheme } = useAppTheme();
  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [partnerCode, setPartnerCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleModeChange = (_: SyntheticEvent, nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "partner") {
      const trimmedCode = partnerCode.trim();
      if (!trimmedCode) {
        setError("Please enter your partner code.");
        return;
      }
      setSubmitting(true);
      try {
        await partnerLogin({ partnerCode: trimmedCode });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Invalid partner code"
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (mode === "register" && !trimmedName) {
      setError("Please enter your name.");
      return;
    }
    if (!trimmedEmail) {
      setError("Please enter your email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "login") {
        await login({ email: trimmedEmail, password });
      } else {
        await register({
          name: trimmedName,
          email: trimmedEmail,
          password,
        });
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Authentication failed"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: colors.pageBg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: { xs: 2, sm: 3 },
        position: "relative",
      }}
    >
      <Tooltip title={isDark ? "Switch to light mode" : "Switch to dark mode"}>
        <IconButton
          aria-label="Toggle theme"
          onClick={toggleTheme}
          sx={{
            position: "absolute",
            top: 16,
            right: 16,
            color: colors.accent,
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            borderRadius: 2,
            "&:hover": { backgroundColor: colors.accentHover },
          }}
        >
          {isDark ? (
            <LightModeRounded fontSize="small" />
          ) : (
            <DarkModeRounded fontSize="small" />
          )}
        </IconButton>
      </Tooltip>

      <Paper
        elevation={0}
        sx={{
          width: "100%",
          maxWidth: 460,
          p: { xs: 3, sm: 4 },
          borderRadius: 3.5,
          border: `1px solid ${colors.border}`,
          backgroundColor: colors.surface,
          boxShadow: colors.cardShadow,
        }}
      >
        <Box sx={{ textAlign: "center", mb: 3 }}>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: colors.accent,
              display: "inline-flex",
              alignItems: "center",
              gap: 1,
              fontSize: { xs: "1.6rem", sm: "2rem" },
            }}
          >
            <FavoriteRounded sx={{ color: colors.pinkText }} />
            HerCycle
          </Typography>
          <Typography variant="body2" sx={{ color: colors.textSecondary, mt: 0.5 }}>
            Your personal cycle &amp; wellness tracker
          </Typography>
        </Box>

        <Tabs
          value={mode}
          onChange={handleModeChange}
          variant="fullWidth"
          sx={{
            mb: 3,
            borderBottom: `1px solid ${colors.border}`,
            "& .MuiTab-root": {
              textTransform: "none",
              fontWeight: 600,
              fontSize: { xs: 13, sm: 14 },
              minWidth: 0,
            },
          }}
        >
          <Tab label="Sign In" value="login" />
          <Tab label="Register" value="register" />
          <Tab label="Partner" value="partner" />
        </Tabs>

        {error && (
          <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={2.25}>
            {mode === "partner" ? (
              <TextField
                label="Partner Code"
                value={partnerCode}
                onChange={(e) => setPartnerCode(e.target.value)}
                placeholder="e.g. HC-482910"
                helperText="Enter the partner code shared with you to view and log cycle updates."
                fullWidth
                required
              />
            ) : (
              <>
                {mode === "register" && (
                  <TextField
                    label="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ananya"
                    fullWidth
                    required
                  />
                )}

                <TextField
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  fullWidth
                  required
                />

                <TextField
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  helperText={
                    mode === "register" ? "Minimum 6 characters" : undefined
                  }
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            aria-label={
                              showPassword ? "Hide password" : "Show password"
                            }
                            onClick={() => setShowPassword((prev) => !prev)}
                            edge="end"
                            size="small"
                          >
                            {showPassword ? (
                              <VisibilityOffOutlined fontSize="small" />
                            ) : (
                              <VisibilityOutlined fontSize="small" />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                  fullWidth
                  required
                />
              </>
            )}

            <Button
              type="submit"
              variant="contained"
              disabled={submitting}
              sx={{
                mt: 0.5,
                py: 1.3,
                borderRadius: 2.5,
                textTransform: "none",
                fontWeight: 600,
                fontSize: 15,
                backgroundColor: "#2563EB",
                color: "#FFFFFF",
                "&:hover": { backgroundColor: "#1D4ED8" },
              }}
            >
              {submitting
                ? mode === "login"
                  ? "Signing in..."
                  : mode === "register"
                    ? "Creating account..."
                    : "Verifying code..."
                : mode === "login"
                  ? "Sign In"
                  : mode === "register"
                    ? "Create Account"
                    : "View Partner Cycle"}
            </Button>
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
};

export default AuthPage;
