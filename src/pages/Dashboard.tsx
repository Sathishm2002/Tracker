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
import type { CyclePhase, FlowIntensity, SummaryResponse } from "../types/cycle";
import { capitalize, formatDisplayDate } from "../utils/date";

function getPhaseChipStyle(phase: CyclePhase) {
  switch (phase) {
    case "Menstrual":
      return { bg: "#FCE7F3", color: "#BE185D", border: "#F472B6" };
    case "Follicular":
      return { bg: "#DBEAFE", color: "#1D4ED8", border: "#93C5FD" };
    case "Ovulation":
      return { bg: "#DCFCE7", color: "#15803D", border: "#86EFAC" };
    case "Luteal":
      return { bg: "#EDE9FE", color: "#6D28D9", border: "#C4B5FD" };
    default:
      return { bg: "#F1F5F9", color: "#475569", border: "#CBD5E1" };
  }
}

function getFlowChipStyle(flow: FlowIntensity) {
  if (flow === "heavy") {
    return { bg: "#FCE7F3", color: "#BE185D", border: "#F472B6" };
  }
  if (flow === "medium") {
    return { bg: "#DBEAFE", color: "#1D4ED8", border: "#93C5FD" };
  }
  return { bg: "#DCFCE7", color: "#15803D", border: "#86EFAC" };
}

const Dashboard = () => {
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
  const phaseStyle = getPhaseChipStyle(summary.currentPhase);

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
            border: "1px solid #DBEAFE",
            backgroundColor: "#FFFFFF",
            boxShadow: "0 4px 16px rgba(37, 99, 235, 0.06)",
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
              <AutoAwesomeRounded sx={{ color: "#2563EB", fontSize: 20 }} />
              <Typography
                variant="h6"
                sx={{ fontWeight: 700, color: "#1E3A8A" }}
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

          <Stack divider={<Divider sx={{ borderColor: "#F1F5F9" }} />} spacing={1.5}>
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
            border: "1px solid #DBEAFE",
            backgroundColor: "#FFFFFF",
            boxShadow: "0 4px 16px rgba(37, 99, 235, 0.06)",
          }}
        >
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: "center", mb: 2 }}
          >
            <WaterDropRounded sx={{ color: "#DB2777", fontSize: 20 }} />
            <Typography
              variant="h6"
              sx={{ fontWeight: 700, color: "#1E3A8A" }}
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
                backgroundColor: "#F8FAFF",
                border: "1px dashed #DBEAFE",
              }}
            >
              <FavoriteBorderRounded sx={{ color: "#93C5FD", mb: 1 }} />
              <Typography variant="body2" sx={{ color: "#64748B" }}>
                No periods logged yet. Use Period Calendar or Period History to
                add your first log.
              </Typography>
            </Box>
          ) : (
            <Stack spacing={1.5}>
              {recentPeriods.map((period) => {
                const flowStyle = getFlowChipStyle(period.flowIntensity);
                return (
                  <Box
                    key={period._id}
                    sx={{
                      p: 2,
                      borderRadius: 2.5,
                      border: "1px solid #EFF6FF",
                      backgroundColor: "#F8FAFF",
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
                        sx={{ fontWeight: 700, color: "#1E3A8A" }}
                      >
                        {formatDisplayDate(period.startDate)} –{" "}
                        {formatDisplayDate(period.endDate)}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{ color: "#64748B", display: "block", mt: 0.25 }}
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
                            backgroundColor: "#DBEAFE",
                            color: "#1D4ED8",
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
      <Typography variant="body2" sx={{ color: "#64748B" }}>
        {label}
      </Typography>
      <Typography
        variant="body2"
        sx={{
          fontWeight: 600,
          color: "#1E3A8A",
          textAlign: { xs: "left", sm: "right" },
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}

export default Dashboard;
