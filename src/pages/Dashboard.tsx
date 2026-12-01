import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import {
  AutoAwesomeRounded,
  FavoriteBorderRounded,
  RefreshRounded,
  WaterDropRounded,
} from "@mui/icons-material";
import SummaryCard from "../components/SummaryCard";
import { herCycleApi } from "../api/herCycleApi";
import { useAppTheme, type AppThemeColors } from "../context/ThemeContext";
import type { CyclePhase, FlowIntensity, SummaryResponse } from "../types/cycle";
import { capitalize, formatDisplayDate } from "../utils/date";

function getPhaseChipStyle(phase: CyclePhase, colors: AppThemeColors) {
  switch (phase) {
    case "Menstrual":
      return { bg: colors.pinkBg, color: colors.pinkText, border: "#F472B6" };
    case "Follicular":
      return { bg: colors.accentBg, color: colors.accent, border: "#60A5FA" };
    case "Ovulation":
      return { bg: colors.greenBg, color: colors.greenText, border: "#4ADE80" };
    case "Luteal":
      return { bg: colors.purpleBg, color: colors.purpleText, border: "#A78BFA" };
    default:
      return {
        bg: colors.surfaceAlt,
        color: colors.textSecondary,
        border: colors.border,
      };
  }
}

function getFlowChipStyle(flow: FlowIntensity, colors: AppThemeColors) {
  if (flow === "heavy") {
    return { bg: colors.pinkBg, color: colors.pinkText, border: "#F472B6" };
  }
  if (flow === "medium") {
    return { bg: colors.accentBg, color: colors.accent, border: "#60A5FA" };
  }
  return { bg: colors.greenBg, color: colors.greenText, border: "#4ADE80" };
}

const Dashboard = () => {
  const { colors } = useAppTheme();
  const [data, setData] = useState<SummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await herCycleApi.getSummary();
      setData(response);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load cycle summary"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: 260,
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error || !data) {
    return (
      <Alert
        severity="error"
        action={
          <Button
            color="inherit"
            size="small"
            startIcon={<RefreshRounded />}
            onClick={() => void loadSummary()}
          >
            Retry
          </Button>
        }
        sx={{ borderRadius: 2.5 }}
      >
        {error || "Unable to load dashboard summary."}
      </Alert>
    );
  }

  const { summary, recentPeriods, settings } = data;
  const phaseStyle = getPhaseChipStyle(summary.currentPhase, colors);

  return (
    <Stack spacing={3}>
      <SummaryCard summary={summary} settings={settings} />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1fr 1.2fr" },
          gap: 3,
          alignItems: "start",
        }}
      >
        {/* Cycle Insights */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 3 },
            borderRadius: 3,
            border: `1px solid ${colors.border}`,
            backgroundColor: colors.surface,
            boxShadow: colors.cardShadow,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 2,
            }}
          >
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <AutoAwesomeRounded sx={{ color: colors.accent, fontSize: 20 }} />
              <Typography
                variant="h6"
                sx={{ fontWeight: 700, color: colors.textPrimary }}
              >
                Cycle Insights
              </Typography>
            </Stack>

            <Chip
              label={`${summary.currentPhase} Phase`}
              size="small"
              sx={{
                fontWeight: 600,
                backgroundColor: phaseStyle.bg,
                color: phaseStyle.color,
                border: `1px solid ${phaseStyle.border}`,
              }}
            />
          </Box>

          <Stack
            divider={<Divider sx={{ borderColor: colors.borderSubtle }} />}
            spacing={1.5}
          >
            <InsightRow
              label="Current Cycle Day"
              value={
                summary.currentCycleDay != null
                  ? `Day ${summary.currentCycleDay}`
                  : "—"
              }
            />
            <InsightRow
              label="Estimated Ovulation"
              value={formatDisplayDate(summary.ovulationDate)}
            />
            <InsightRow
              label="Fertile Window"
              value={
                summary.fertileWindow
                  ? `${formatDisplayDate(
                      summary.fertileWindow.startDate
                    )} – ${formatDisplayDate(summary.fertileWindow.endDate)}`
                  : "—"
              }
            />
            <InsightRow
              label="Predicted Next Period"
              value={
                summary.nextPredictedPeriod
                  ? `${formatDisplayDate(
                      summary.nextPredictedPeriod.startDate
                    )} – ${formatDisplayDate(
                      summary.nextPredictedPeriod.endDate
                    )}`
                  : "—"
              }
            />
            <InsightRow
              label="Default Settings"
              value={`${settings.defaultCycleLength}d cycle • ${settings.defaultPeriodLength}d period • ${settings.lutealPhaseLength}d luteal`}
            />
          </Stack>
        </Paper>

        {/* Recent Periods */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 3 },
            borderRadius: 3,
            border: `1px solid ${colors.border}`,
            backgroundColor: colors.surface,
            boxShadow: colors.cardShadow,
          }}
        >
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: "center", mb: 2 }}
          >
            <WaterDropRounded sx={{ color: colors.pinkText, fontSize: 20 }} />
            <Typography
              variant="h6"
              sx={{ fontWeight: 700, color: colors.textPrimary }}
            >
              Recent Periods
            </Typography>
          </Stack>

          {recentPeriods.length === 0 ? (
            <Box
              sx={{
                py: 4,
                textAlign: "center",
                borderRadius: 2,
                backgroundColor: colors.surfaceAlt,
                border: `1px dashed ${colors.border}`,
              }}
            >
              <FavoriteBorderRounded sx={{ color: colors.accent, mb: 1 }} />
              <Typography variant="body2" sx={{ color: colors.textSecondary }}>
                No periods logged yet. Use Period Calendar or Period History to
                add your first log.
              </Typography>
            </Box>
          ) : (
            <Stack spacing={1.5}>
              {recentPeriods.map((period) => {
                const flowStyle = getFlowChipStyle(period.flowIntensity, colors);
                return (
                  <Box
                    key={period._id}
                    sx={{
                      p: 2,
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
                        variant="body2"
                        sx={{ fontWeight: 700, color: colors.textPrimary }}
                      >
                        {formatDisplayDate(period.startDate)} –{" "}
                        {formatDisplayDate(period.endDate)}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          color: colors.textSecondary,
                          display: "block",
                          mt: 0.25,
                        }}
                      >
                        {period.periodLength} days
                        {period.mood ? ` • Mood: ${capitalize(period.mood)}` : ""}
                      </Typography>
                    </Box>

                    <Stack
                      direction="row"
                      spacing={0.75}
                      useFlexGap
                      sx={{ flexWrap: "wrap", alignItems: "center" }}
                    >
                      <Chip
                        label={capitalize(period.flowIntensity)}
                        size="small"
                        sx={{
                          fontWeight: 600,
                          backgroundColor: flowStyle.bg,
                          color: flowStyle.color,
                          border: `1px solid ${flowStyle.border}`,
                        }}
                      />
                      {period.symptoms.slice(0, 3).map((symptom) => (
                        <Chip
                          key={symptom}
                          label={capitalize(symptom)}
                          size="small"
                          sx={{
                            fontSize: 12,
                            backgroundColor: colors.accentBg,
                            color: colors.accent,
                          }}
                        />
                      ))}
                    </Stack>
                  </Box>
                );
              })}
            </Stack>
          )}
        </Paper>
      </Box>
    </Stack>
  );
};

function InsightRow({ label, value }: { label: string; value: string }) {
  const { colors } = useAppTheme();

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        alignItems: { xs: "flex-start", sm: "center" },
        justifyContent: "space-between",
        gap: { xs: 0.25, sm: 2 },
      }}
    >
      <Typography variant="body2" sx={{ color: colors.textSecondary }}>
        {label}
      </Typography>
      <Typography
        variant="body2"
        sx={{
          fontWeight: 600,
          color: colors.textPrimary,
          textAlign: { xs: "left", sm: "right" },
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}

export default Dashboard;
