import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  CheckCircleRounded,
  RefreshRounded,
  TuneRounded,
} from "@mui/icons-material";
import { herCycleApi } from "../api/herCycleApi";
import type { CycleSettings as CycleSettingsType } from "../types/cycle";

const CycleSettings = () => {
  const [settings, setSettings] = useState<CycleSettingsType>({
    defaultCycleLength: 28,
    defaultPeriodLength: 5,
    lutealPhaseLength: 14,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await herCycleApi.getSettings();
      setSettings(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load cycle settings"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(false);
    setError(null);

    const { defaultCycleLength, defaultPeriodLength, lutealPhaseLength } =
      settings;
    if (defaultCycleLength < 15 || defaultCycleLength > 60) {
      setError("Default cycle length should be between 15 and 60 days.");
      return;
    }
    if (defaultPeriodLength < 1 || defaultPeriodLength > 15) {
      setError("Default period length should be between 1 and 15 days.");
      return;
    }
    if (lutealPhaseLength < 7 || lutealPhaseLength > 21) {
      setError("Luteal phase length should be between 7 and 21 days.");
      return;
    }

    setSaving(true);
    try {
      const updated = await herCycleApi.updateSettings({
        defaultCycleLength,
        defaultPeriodLength,
        lutealPhaseLength,
      });
      setSettings(updated);
      setSavedNotice(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update cycle settings"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: 240,
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Paper
      elevation={0}
      component="form"
      onSubmit={handleSave}
      sx={{
        p: { xs: 2.5, sm: 3.5 },
        maxWidth: 600,
        width: "100%",
        borderRadius: 3,
        border: "1px solid #DBEAFE",
        backgroundColor: "#FFFFFF",
        boxShadow: "0 4px 16px rgba(37, 99, 235, 0.06)",
      }}
    >
      <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", mb: 1 }}>
        <TuneRounded sx={{ color: "#2563EB" }} />
        <Typography variant="h6" sx={{ fontWeight: 700, color: "#1E3A8A" }}>
          Cycle Settings
        </Typography>
      </Stack>

      <Typography variant="body2" sx={{ color: "#64748B", mb: 3 }}>
        Customize your default cycle, period, and luteal phase lengths used for
        predictions and phase calculations.
      </Typography>

      {error && (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              startIcon={<RefreshRounded />}
              onClick={() => void loadSettings()}
            >
              Reload
            </Button>
          }
          sx={{ mb: 2.5, borderRadius: 2 }}
        >
          {error}
        </Alert>
      )}

      <Stack spacing={2.5}>
        <TextField
          label="Default Cycle Length (days)"
          type="number"
          value={settings.defaultCycleLength}
          onChange={(e) => {
            setSavedNotice(false);
            setSettings((prev) => ({
              ...prev,
              defaultCycleLength: Number(e.target.value),
            }));
          }}
          helperText="Typical range: 21–35 days (default: 28)"
          slotProps={{ htmlInput: { min: 15, max: 60 } }}
          fullWidth
        />

        <TextField
          label="Default Period Length (days)"
          type="number"
          value={settings.defaultPeriodLength}
          onChange={(e) => {
            setSavedNotice(false);
            setSettings((prev) => ({
              ...prev,
              defaultPeriodLength: Number(e.target.value),
            }));
          }}
          helperText="Typical range: 1–15 days (default: 5)"
          slotProps={{ htmlInput: { min: 1, max: 15 } }}
          fullWidth
        />

        <TextField
          label="Luteal Phase Length (days)"
          type="number"
          value={settings.lutealPhaseLength}
          onChange={(e) => {
            setSavedNotice(false);
            setSettings((prev) => ({
              ...prev,
              lutealPhaseLength: Number(e.target.value),
            }));
          }}
          helperText="Days from ovulation to next period (default: 14)"
          slotProps={{ htmlInput: { min: 7, max: 21 } }}
          fullWidth
        />

        <Button
          type="submit"
          variant="contained"
          disabled={saving}
          sx={{
            py: 1.25,
            borderRadius: 2.5,
            textTransform: "none",
            fontWeight: 600,
            backgroundColor: "#2563EB",
            "&:hover": { backgroundColor: "#1D4ED8" },
          }}
        >
          {saving ? "Saving..." : "Save Settings"}
        </Button>

        {savedNotice && (
          <Stack
            direction="row"
            spacing={0.75}
            sx={{
              alignItems: "center",
              justifyContent: "center",
              color: "#16A34A",
            }}
          >
            <CheckCircleRounded sx={{ fontSize: 18 }} />
            <Typography variant="caption" sx={{ fontWeight: 600 }}>
              Cycle settings updated
            </Typography>
          </Stack>
        )}
      </Stack>
    </Paper>
  );
};

export default CycleSettings;

