import { useCallback, useEffect, useState, type FormEvent } from "react";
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
  ContentCopyRounded,
  DeleteOutlineRounded,
  FavoriteBorderRounded,
  RefreshRounded,
  TuneRounded,
} from "@mui/icons-material";
import { herCycleApi } from "../api/herCycleApi";
import { useAuth } from "../context/AuthContext";
import { useAppTheme } from "../context/ThemeContext";
import type {
  CycleSettings as CycleSettingsType,
  PartnerCodeResponse,
} from "../types/cycle";
import { formatDisplayDate } from "../utils/date";

const CycleSettings = () => {
  const { isPartner } = useAuth();
  const { colors } = useAppTheme();
  const [settings, setSettings] = useState<CycleSettingsType>({
    defaultCycleLength: 28,
    defaultPeriodLength: 5,
    lutealPhaseLength: 14,
  });
  const [partnerInfo, setPartnerInfo] = useState<PartnerCodeResponse>({
    partnerCode: null,
    partnerCodeCreatedAt: null,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [partnerLoading, setPartnerLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [partnerError, setPartnerError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copied, setCopied] = useState(false);

  const loadSettings = useCallback(async () => {
    if (isPartner) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setPartnerError(null);
    try {
      const [settingsRes, partnerRes] = await Promise.all([
        herCycleApi.getSettings(),
        herCycleApi.getPartnerCode(),
      ]);
      setSettings(settingsRes);
      setPartnerInfo(partnerRes);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load cycle settings"
      );
    } finally {
      setLoading(false);
    }
  }, [isPartner]);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const handleSave = async (e: FormEvent) => {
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

  const handleGeneratePartnerCode = async () => {
    setPartnerLoading(true);
    setPartnerError(null);
    setCopied(false);
    try {
      const res = await herCycleApi.generatePartnerCode();
      setPartnerInfo(res);
    } catch (err) {
      setPartnerError(
        err instanceof Error ? err.message : "Failed to generate partner code"
      );
    } finally {
      setPartnerLoading(false);
    }
  };

  const handleRevokePartnerCode = async () => {
    setPartnerLoading(true);
    setPartnerError(null);
    setCopied(false);
    try {
      await herCycleApi.revokePartnerCode();
      setPartnerInfo({ partnerCode: null, partnerCodeCreatedAt: null });
    } catch (err) {
      setPartnerError(
        err instanceof Error ? err.message : "Failed to revoke partner code"
      );
    } finally {
      setPartnerLoading(false);
    }
  };

  const handleCopyCode = async () => {
    if (!partnerInfo.partnerCode) return;
    try {
      await navigator.clipboard.writeText(partnerInfo.partnerCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setPartnerError("Could not copy to clipboard.");
    }
  };

  if (isPartner) {
    return (
      <Alert severity="info" sx={{ maxWidth: 600, borderRadius: 2.5 }}>
        Partner accounts can view and log periods on the Dashboard, Calendar,
        and History pages. Cycle Settings and Partner Code management are
        owner-only.
      </Alert>
    );
  }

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
    <Stack spacing={3} sx={{ maxWidth: 600, width: "100%" }}>
      <Paper
        elevation={0}
        component="form"
        onSubmit={handleSave}
        sx={{
          p: { xs: 2.5, sm: 3.5 },
          width: "100%",
          borderRadius: 3,
          border: `1px solid ${colors.border}`,
          backgroundColor: colors.surface,
          boxShadow: colors.cardShadow,
        }}
      >
        <Stack
          direction="row"
          spacing={1.25}
          sx={{ alignItems: "center", mb: 1 }}
        >
          <TuneRounded sx={{ color: colors.accent }} />
          <Typography
            variant="h6"
            sx={{ fontWeight: 700, color: colors.textPrimary }}
          >
            Cycle Settings
          </Typography>
        </Stack>

        <Typography
          variant="body2"
          sx={{ color: colors.textSecondary, mb: 3 }}
        >
          Customize your default cycle, period, and luteal phase lengths used
          for predictions and phase calculations.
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
              color: "#FFFFFF",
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
                color: colors.greenText,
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

      {/* Partner Access Card */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, sm: 3.5 },
          width: "100%",
          borderRadius: 3,
          border: `1px solid ${colors.border}`,
          backgroundColor: colors.surface,
          boxShadow: colors.cardShadow,
        }}
      >
        <Stack
          direction="row"
          spacing={1.25}
          sx={{ alignItems: "center", mb: 1 }}
        >
          <FavoriteBorderRounded sx={{ color: colors.pinkText }} />
          <Typography
            variant="h6"
            sx={{ fontWeight: 700, color: colors.textPrimary }}
          >
            Partner Access
          </Typography>
        </Stack>

        <Typography
          variant="body2"
          sx={{ color: colors.textSecondary, mb: 2.5 }}
        >
          Share a partner code so your partner can view cycle predictions,
          fertile window, and ovulation dates, and help log period updates.
        </Typography>

        {partnerError && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
            {partnerError}
          </Alert>
        )}

        {partnerInfo.partnerCode ? (
          <Box
            sx={{
              p: 2,
              mb: 2.5,
              borderRadius: 2.5,
              border: `1px solid ${colors.border}`,
              backgroundColor: colors.surfaceAlt,
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              alignItems: { xs: "flex-start", sm: "center" },
              justifyContent: "space-between",
              gap: 1.5,
            }}
          >
            <Box>
              <Typography
                variant="caption"
                sx={{ color: colors.textSecondary, fontWeight: 600 }}
              >
                ACTIVE PARTNER CODE
              </Typography>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 700,
                  color: colors.textPrimary,
                  letterSpacing: 1.2,
                  mt: 0.25,
                }}
              >
                {partnerInfo.partnerCode}
              </Typography>
              {partnerInfo.partnerCodeCreatedAt && (
                <Typography variant="caption" sx={{ color: colors.textMuted }}>
                  Created {formatDisplayDate(partnerInfo.partnerCodeCreatedAt)}
                </Typography>
              )}
            </Box>

            <Button
              variant="outlined"
              size="small"
              startIcon={
                copied ? <CheckCircleRounded /> : <ContentCopyRounded />
              }
              onClick={() => void handleCopyCode()}
              sx={{
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 600,
                color: copied ? colors.greenText : colors.accent,
                borderColor: copied ? "#4ADE80" : colors.accent,
              }}
            >
              {copied ? "Copied!" : "Copy Code"}
            </Button>
          </Box>
        ) : (
          <Box
            sx={{
              p: 2,
              mb: 2.5,
              borderRadius: 2.5,
              border: `1px dashed ${colors.border}`,
              backgroundColor: colors.surfaceAlt,
            }}
          >
            <Typography variant="body2" sx={{ color: colors.textSecondary }}>
              No active partner code. Generate one below to share partner
              access.
            </Typography>
          </Box>
        )}

        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          <Button
            variant="contained"
            disabled={partnerLoading}
            startIcon={<RefreshRounded />}
            onClick={() => void handleGeneratePartnerCode()}
            sx={{
              flex: 1,
              py: 1.15,
              borderRadius: 2.5,
              textTransform: "none",
              fontWeight: 600,
              backgroundColor: "#2563EB",
              color: "#FFFFFF",
              "&:hover": { backgroundColor: "#1D4ED8" },
            }}
          >
            {partnerInfo.partnerCode
              ? "Regenerate Code"
              : "Generate Partner Code"}
          </Button>

          {partnerInfo.partnerCode && (
            <Button
              variant="outlined"
              color="error"
              disabled={partnerLoading}
              startIcon={<DeleteOutlineRounded />}
              onClick={() => void handleRevokePartnerCode()}
              sx={{
                py: 1.15,
                borderRadius: 2.5,
                textTransform: "none",
                fontWeight: 600,
              }}
            >
              Revoke Access
            </Button>
          )}
        </Stack>
      </Paper>
    </Stack>
  );
};

export default CycleSettings;
