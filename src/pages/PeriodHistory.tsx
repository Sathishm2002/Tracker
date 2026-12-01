import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import {
  AddRounded,
  CalendarTodayRounded,
  DeleteOutlineRounded,
  EditOutlined,
  LoopRounded,
  RefreshRounded,
  SearchRounded,
  WaterDropRounded,
} from "@mui/icons-material";
import { herCycleApi } from "../api/herCycleApi";
import ConfirmDeleteDialog from "../components/ConfirmDeleteDialog";
import { useAppTheme, type AppThemeColors } from "../context/ThemeContext";
import type { FlowIntensity, PeriodLog } from "../types/cycle";
import {
  capitalize,
  formatDateRange,
  formatDisplayDate,
  toDateKey,
  toIsoDatePart,
} from "../utils/date";

const FLOW_FILTERS: Array<"all" | FlowIntensity> = [
  "all",
  "light",
  "medium",
  "heavy",
];

const FLOW_LEVELS: FlowIntensity[] = ["light", "medium", "heavy"];
const SYMPTOM_OPTIONS = [
  "cramps",
  "fatigue",
  "headache",
  "bloating",
  "mood swings",
  "backache",
];
const MOOD_OPTIONS = ["calm", "happy", "tired", "irritable", "anxious"];

function getFlowChipStyle(flow: FlowIntensity, colors: AppThemeColors) {
  if (flow === "heavy") {
    return { bg: colors.pinkBg, color: colors.pinkText, border: "#F472B6" };
  }
  if (flow === "medium") {
    return { bg: colors.accentBg, color: colors.accent, border: "#60A5FA" };
  }
  return { bg: colors.greenBg, color: colors.greenText, border: "#4ADE80" };
}

interface PeriodFormState {
  id: string | null;
  startDate: string;
  endDate: string;
  flowIntensity: FlowIntensity;
  symptoms: string[];
  mood: string;
  notes: string;
}

const PeriodHistory = () => {
  const { colors } = useAppTheme();
  const [entries, setEntries] = useState<PeriodLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [flowFilter, setFlowFilter] = useState<"all" | FlowIntensity>("all");
  const [query, setQuery] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PeriodLog | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState<PeriodFormState>(() => ({
    id: null,
    startDate: toDateKey(new Date()),
    endDate: "",
    flowIntensity: "medium",
    symptoms: [],
    mood: "",
    notes: "",
  }));

  const loadPeriods = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await herCycleApi.getPeriods();
      setEntries(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load period history"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPeriods();
  }, [loadPeriods]);

  const filteredEntries = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return entries.filter((entry) => {
      const matchesFlow =
        flowFilter === "all" || entry.flowIntensity === flowFilter;
      if (!matchesFlow) return false;
      if (!normalized) return true;

      const formattedStart = formatDisplayDate(entry.startDate).toLowerCase();
      const formattedEnd = formatDisplayDate(entry.endDate).toLowerCase();
      return (
        formattedStart.includes(normalized) ||
        formattedEnd.includes(normalized) ||
        entry.startDate.toLowerCase().includes(normalized) ||
        entry.endDate.toLowerCase().includes(normalized) ||
        (entry.notes ?? "").toLowerCase().includes(normalized) ||
        (entry.mood ?? "").toLowerCase().includes(normalized) ||
        entry.symptoms.some((s) => s.toLowerCase().includes(normalized))
      );
    });
  }, [entries, flowFilter, query]);

  const stats = useMemo(() => {
    if (entries.length === 0) {
      return { avgCycle: null, avgDuration: 0, total: 0 };
    }
    const cycleValues = entries
      .map((e) => e.cycleLength)
      .filter((v): v is number => typeof v === "number" && v > 0);
    const avgCycle =
      cycleValues.length > 0
        ? Math.round(
            cycleValues.reduce((sum, val) => sum + val, 0) / cycleValues.length
          )
        : null;
    const avgDuration = Math.round(
      entries.reduce((sum, item) => sum + item.periodLength, 0) / entries.length
    );
    return { avgCycle, avgDuration, total: entries.length };
  }, [entries]);

  const openAddDialog = () => {
    setFormError(null);
    setForm({
      id: null,
      startDate: toDateKey(new Date()),
      endDate: "",
      flowIntensity: "medium",
      symptoms: [],
      mood: "",
      notes: "",
    });
    setDialogOpen(true);
  };

  const openEditDialog = (entry: PeriodLog) => {
    setFormError(null);
    setForm({
      id: entry._id,
      startDate: toIsoDatePart(entry.startDate),
      endDate: toIsoDatePart(entry.endDate),
      flowIntensity: entry.flowIntensity,
      symptoms: entry.symptoms ?? [],
      mood: entry.mood ?? "",
      notes: entry.notes ?? "",
    });
    setDialogOpen(true);
  };

  const handleSaveForm = async () => {
    if (!form.startDate) {
      setFormError("Start date is required.");
      return;
    }
    if (form.endDate && form.endDate < form.startDate) {
      setFormError("End date must be on or after start date.");
      return;
    }
    if (form.notes.length > 500) {
      setFormError("Notes must be 500 characters or fewer.");
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      const payload = {
        startDate: form.startDate,
        ...(form.endDate ? { endDate: form.endDate } : {}),
        flowIntensity: form.flowIntensity,
        symptoms: form.symptoms,
        mood: form.mood.trim(),
        notes: form.notes.trim(),
      };

      if (form.id) {
        await herCycleApi.updatePeriod(form.id, payload);
      } else {
        await herCycleApi.createPeriod(payload);
      }

      setDialogOpen(false);
      await loadPeriods();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to save period log"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setError(null);
    try {
      await herCycleApi.deletePeriod(id);
      setEntries((prev) => prev.filter((item) => item._id !== id));
      setDeleteTarget(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete period log"
      );
    } finally {
      setDeletingId(null);
    }
  };

  const toggleSymptom = (symptom: string) => {
    setForm((prev) => ({
      ...prev,
      symptoms: prev.symptoms.includes(symptom)
        ? prev.symptoms.filter((s) => s !== symptom)
        : [...prev.symptoms, symptom],
    }));
  };

  return (
    <Stack spacing={3}>
      {error && (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              startIcon={<RefreshRounded />}
              onClick={() => void loadPeriods()}
            >
              Retry
            </Button>
          }
          sx={{ borderRadius: 2.5 }}
        >
          {error}
        </Alert>
      )}

      {/* Summary Stats */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
          gap: 2.5,
        }}
      >
        <StatCard
          icon={<LoopRounded />}
          label="Average Cycle Length"
          value={stats.avgCycle != null ? `${stats.avgCycle} Days` : "—"}
          accentBg={colors.accentBg}
          accentColor={colors.accent}
        />
        <StatCard
          icon={<WaterDropRounded />}
          label="Average Period Duration"
          value={stats.total > 0 ? `${stats.avgDuration} Days` : "—"}
          accentBg={colors.pinkBg}
          accentColor={colors.pinkText}
        />
        <StatCard
          icon={<CalendarTodayRounded />}
          label="Logged Cycles"
          value={`${stats.total}`}
          accentBg={colors.purpleBg}
          accentColor={colors.purpleText}
        />
      </Box>

      {/* History Table Card */}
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
            flexDirection: { xs: "column", lg: "row" },
            alignItems: { xs: "stretch", lg: "center" },
            justifyContent: "space-between",
            gap: 2,
            mb: 3,
          }}
        >
          <Box>
            <Typography
              variant="h6"
              sx={{ fontWeight: 700, color: colors.textPrimary }}
            >
              Cycle History
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: colors.textSecondary, mt: 0.25 }}
            >
              Review, add, or edit your past periods, flow intensity, and
              symptoms
            </Typography>
          </Box>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            sx={{ alignItems: { xs: "stretch", sm: "center" } }}
          >
            <Stack
              direction="row"
              spacing={1}
              useFlexGap
              sx={{ flexWrap: "wrap" }}
            >
              {FLOW_FILTERS.map((filter) => {
                const active = flowFilter === filter;
                return (
                  <Chip
                    key={filter}
                    label={capitalize(filter)}
                    size="small"
                    onClick={() => setFlowFilter(filter)}
                    sx={{
                      fontWeight: 600,
                      backgroundColor: active ? "#2563EB" : colors.surfaceAlt,
                      color: active ? "#FFFFFF" : colors.textSecondary,
                      border: "1px solid",
                      borderColor: active ? "#2563EB" : colors.border,
                      "&:hover": {
                        backgroundColor: active
                          ? "#1D4ED8"
                          : colors.accentHover,
                      },
                    }}
                  />
                );
              })}
            </Stack>

            <TextField
              size="small"
              placeholder="Search date, mood, or symptom..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <SearchRounded
                      sx={{ fontSize: 18, color: colors.textMuted, mr: 1 }}
                    />
                  ),
                },
              }}
              sx={{ minWidth: { xs: "100%", sm: 220 } }}
            />

            <Button
              variant="contained"
              startIcon={<AddRounded />}
              onClick={openAddDialog}
              sx={{
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 600,
                backgroundColor: "#2563EB",
                color: "#FFFFFF",
                whiteSpace: "nowrap",
                "&:hover": { backgroundColor: "#1D4ED8" },
              }}
            >
              Log Period
            </Button>
          </Stack>
        </Box>

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
            <CircularProgress size={32} />
          </Box>
        ) : (
          <>
            {/* Mobile Card List (< md) */}
            <Stack
              spacing={1.5}
              sx={{ display: { xs: "flex", md: "none" } }}
            >
              {filteredEntries.length === 0 ? (
                <Box
                  sx={{
                    py: 4,
                    px: 2,
                    textAlign: "center",
                    borderRadius: 2.5,
                    backgroundColor: colors.surfaceAlt,
                    border: `1px dashed ${colors.border}`,
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{ color: colors.textSecondary }}
                  >
                    {entries.length === 0
                      ? "No period logs yet. Click 'Log Period' to add your first entry."
                      : "No cycle records match your filter."}
                  </Typography>
                </Box>
              ) : (
                filteredEntries.map((entry) => {
                  const flowStyle = getFlowChipStyle(
                    entry.flowIntensity,
                    colors
                  );
                  return (
                    <Box
                      key={entry._id}
                      sx={{
                        p: 2,
                        borderRadius: 2.5,
                        border: `1px solid ${colors.border}`,
                        backgroundColor: colors.surfaceAlt,
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "flex-start",
                          justifyContent: "space-between",
                          gap: 1.5,
                          mb: 1,
                        }}
                      >
                        <Box>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 700, color: colors.textPrimary }}
                          >
                            {formatDateRange(entry.startDate, entry.endDate)}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{
                              color: colors.textSecondary,
                              display: "block",
                              mt: 0.25,
                            }}
                          >
                            {entry.periodLength} days duration
                            {entry.cycleLength != null
                              ? ` • ${entry.cycleLength}d cycle`
                              : ""}
                          </Typography>
                        </Box>

                        <Chip
                          label={capitalize(entry.flowIntensity)}
                          size="small"
                          sx={{
                            fontWeight: 600,
                            flexShrink: 0,
                            backgroundColor: flowStyle.bg,
                            color: flowStyle.color,
                            border: `1px solid ${flowStyle.border}`,
                          }}
                        />
                      </Box>

                      {(entry.mood || entry.symptoms.length > 0) && (
                        <Stack
                          direction="row"
                          spacing={0.75}
                          useFlexGap
                          sx={{ flexWrap: "wrap", mb: 1 }}
                        >
                          {entry.mood && (
                            <Chip
                              label={capitalize(entry.mood)}
                              size="small"
                              sx={{
                                fontSize: 12,
                                backgroundColor: colors.purpleBg,
                                color: colors.purpleText,
                              }}
                            />
                          )}
                          {entry.symptoms.map((symptom) => (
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
                      )}

                      {entry.notes && (
                        <Typography
                          variant="body2"
                          sx={{
                            color: colors.textSecondary,
                            fontSize: 13,
                            mb: 1,
                          }}
                        >
                          {entry.notes}
                        </Typography>
                      )}

                      <Stack
                        direction="row"
                        spacing={0.5}
                        sx={{ justifyContent: "flex-end" }}
                      >
                        <IconButton
                          size="small"
                          onClick={() => openEditDialog(entry)}
                          sx={{
                            color: colors.textSecondary,
                            "&:hover": {
                              color: colors.accent,
                              backgroundColor: colors.accentHover,
                            },
                          }}
                        >
                          <EditOutlined fontSize="small" />
                        </IconButton>

                        <IconButton
                          size="small"
                          disabled={deletingId === entry._id}
                          onClick={() => setDeleteTarget(entry)}
                          sx={{
                            color: colors.textMuted,
                            "&:hover": {
                              color: "#F87171",
                              backgroundColor: "rgba(239, 68, 68, 0.12)",
                            },
                          }}
                        >
                          <DeleteOutlineRounded fontSize="small" />
                        </IconButton>
                      </Stack>
                    </Box>
                  );
                })
              )}
            </Stack>

            {/* Desktop Table (>= md) */}
            <TableContainer
              sx={{
                display: { xs: "none", md: "block" },
                overflowX: "auto",
              }}
            >
              <Table sx={{ minWidth: 720 }}>
                <TableHead>
                  <TableRow
                    sx={{
                      "& th": {
                        fontWeight: 600,
                        color: colors.textSecondary,
                        fontSize: 13,
                        borderBottom: `1px solid ${colors.border}`,
                        backgroundColor: colors.surfaceAlt,
                      },
                    }}
                  >
                    <TableCell>Period Dates</TableCell>
                    <TableCell>Duration</TableCell>
                    <TableCell>Cycle Length</TableCell>
                    <TableCell>Flow</TableCell>
                    <TableCell>Symptoms & Mood</TableCell>
                    <TableCell>Notes</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {filteredEntries.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                        <Typography
                          variant="body2"
                          sx={{ color: colors.textSecondary }}
                        >
                          {entries.length === 0
                            ? "No period logs yet. Click 'Log Period' to add your first entry."
                            : "No cycle records match your filter."}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredEntries.map((entry) => {
                      const flowStyle = getFlowChipStyle(
                        entry.flowIntensity,
                        colors
                      );
                      return (
                        <TableRow
                          key={entry._id}
                          sx={{
                            "& td": {
                              borderBottom: `1px solid ${colors.borderSubtle}`,
                            },
                            "&:hover": { backgroundColor: colors.surfaceAlt },
                          }}
                        >
                          <TableCell>
                            <Typography
                              variant="body2"
                              sx={{
                                fontWeight: 600,
                                color: colors.textPrimary,
                              }}
                            >
                              {formatDateRange(entry.startDate, entry.endDate)}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Typography
                              variant="body2"
                              sx={{ color: colors.textBody }}
                            >
                              {entry.periodLength} days
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Typography
                              variant="body2"
                              sx={{ color: colors.textBody }}
                            >
                              {entry.cycleLength != null
                                ? `${entry.cycleLength} days`
                                : "—"}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Chip
                              label={capitalize(entry.flowIntensity)}
                              size="small"
                              sx={{
                                fontWeight: 600,
                                backgroundColor: flowStyle.bg,
                                color: flowStyle.color,
                                border: `1px solid ${flowStyle.border}`,
                              }}
                            />
                          </TableCell>

                          <TableCell>
                            <Stack
                              direction="row"
                              spacing={0.75}
                              useFlexGap
                              sx={{ flexWrap: "wrap" }}
                            >
                              {entry.mood && (
                                <Chip
                                  label={capitalize(entry.mood)}
                                  size="small"
                                  sx={{
                                    fontSize: 12,
                                    backgroundColor: colors.purpleBg,
                                    color: colors.purpleText,
                                  }}
                                />
                              )}
                              {entry.symptoms.map((symptom) => (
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
                          </TableCell>

                          <TableCell sx={{ maxWidth: 240 }}>
                            <Typography
                              variant="body2"
                              sx={{ color: colors.textSecondary, fontSize: 13 }}
                            >
                              {entry.notes || "—"}
                            </Typography>
                          </TableCell>

                          <TableCell align="right">
                            <Stack
                              direction="row"
                              spacing={0.5}
                              sx={{ justifyContent: "flex-end" }}
                            >
                              <IconButton
                                size="small"
                                onClick={() => openEditDialog(entry)}
                                sx={{
                                  color: colors.textSecondary,
                                  "&:hover": {
                                    color: colors.accent,
                                    backgroundColor: colors.accentHover,
                                  },
                                }}
                              >
                                <EditOutlined fontSize="small" />
                              </IconButton>

                              <IconButton
                                size="small"
                                disabled={deletingId === entry._id}
                                onClick={() => setDeleteTarget(entry)}
                                sx={{
                                  color: colors.textMuted,
                                  "&:hover": {
                                    color: "#F87171",
                                    backgroundColor: "rgba(239, 68, 68, 0.12)",
                                  },
                                }}
                              >
                                <DeleteOutlineRounded fontSize="small" />
                              </IconButton>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </>
        )}
      </Paper>

      {/* Add / Edit Period Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => !saving && setDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ fontWeight: 700, color: colors.textPrimary }}>
          {form.id ? "Edit Period Log" : "Log New Period"}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            {formError && <Alert severity="error">{formError}</Alert>}

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 2,
              }}
            >
              <TextField
                label="Start Date"
                type="date"
                value={form.startDate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, startDate: e.target.value }))
                }
                slotProps={{ inputLabel: { shrink: true } }}
                required
              />
              <TextField
                label="End Date (optional)"
                type="date"
                value={form.endDate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, endDate: e.target.value }))
                }
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Box>

            <Box>
              <Typography
                variant="body2"
                sx={{ fontWeight: 600, color: colors.textSecondary, mb: 1 }}
              >
                Flow Intensity
              </Typography>
              <Stack direction="row" spacing={1}>
                {FLOW_LEVELS.map((level) => {
                  const active = form.flowIntensity === level;
                  return (
                    <Chip
                      key={level}
                      label={capitalize(level)}
                      onClick={() =>
                        setForm((prev) => ({ ...prev, flowIntensity: level }))
                      }
                      sx={{
                        fontWeight: 600,
                        backgroundColor: active
                          ? colors.pinkBg
                          : colors.surfaceAlt,
                        color: active ? colors.pinkText : colors.textSecondary,
                        border: "1px solid",
                        borderColor: active ? "#F472B6" : colors.border,
                      }}
                    />
                  );
                })}
              </Stack>
            </Box>

            <Box>
              <Typography
                variant="body2"
                sx={{ fontWeight: 600, color: colors.textSecondary, mb: 1 }}
              >
                Symptoms
              </Typography>
              <Stack
                direction="row"
                spacing={1}
                useFlexGap
                sx={{ flexWrap: "wrap" }}
              >
                {SYMPTOM_OPTIONS.map((symptom) => {
                  const active = form.symptoms.includes(symptom);
                  return (
                    <Chip
                      key={symptom}
                      label={capitalize(symptom)}
                      size="small"
                      onClick={() => toggleSymptom(symptom)}
                      sx={{
                        fontWeight: 500,
                        backgroundColor: active
                          ? colors.accentBg
                          : colors.surfaceAlt,
                        color: active ? colors.accent : colors.textSecondary,
                        border: "1px solid",
                        borderColor: active ? colors.accent : colors.border,
                      }}
                    />
                  );
                })}
              </Stack>
            </Box>

            <Box>
              <Typography
                variant="body2"
                sx={{ fontWeight: 600, color: colors.textSecondary, mb: 1 }}
              >
                Mood
              </Typography>
              <Stack
                direction="row"
                spacing={1}
                useFlexGap
                sx={{ flexWrap: "wrap" }}
              >
                {MOOD_OPTIONS.map((mood) => {
                  const active = form.mood.toLowerCase() === mood;
                  return (
                    <Chip
                      key={mood}
                      label={capitalize(mood)}
                      size="small"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          mood: active ? "" : mood,
                        }))
                      }
                      sx={{
                        fontWeight: 500,
                        backgroundColor: active
                          ? colors.purpleBg
                          : colors.surfaceAlt,
                        color: active
                          ? colors.purpleText
                          : colors.textSecondary,
                        border: "1px solid",
                        borderColor: active ? "#A78BFA" : colors.border,
                      }}
                    />
                  );
                })}
              </Stack>
            </Box>

            <TextField
              fullWidth
              multiline
              rows={2}
              label="Notes"
              placeholder="Add any notes (max 500 characters)..."
              value={form.notes}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, notes: e.target.value }))
              }
              slotProps={{ htmlInput: { maxLength: 500 } }}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={() => setDialogOpen(false)}
            disabled={saving}
            sx={{ textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            disabled={saving}
            onClick={() => void handleSaveForm()}
            sx={{
              textTransform: "none",
              fontWeight: 600,
              backgroundColor: "#2563EB",
              color: "#FFFFFF",
              "&:hover": { backgroundColor: "#1D4ED8" },
            }}
          >
            {saving ? "Saving..." : form.id ? "Save Changes" : "Create Log"}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        dateLabel={
          deleteTarget
            ? `${formatDisplayDate(deleteTarget.startDate)} – ${formatDisplayDate(deleteTarget.endDate)}`
            : undefined
        }
        deleting={Boolean(deleteTarget && deletingId === deleteTarget._id)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            void handleDelete(deleteTarget._id);
          }
        }}
      />
    </Stack>
  );
};

function StatCard({
  icon,
  label,
  value,
  accentBg,
  accentColor,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  accentBg: string;
  accentColor: string;
}) {
  const { colors } = useAppTheme();

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 3,
        border: `1px solid ${colors.border}`,
        backgroundColor: colors.surface,
        boxShadow: colors.cardShadow,
        display: "flex",
        alignItems: "center",
        gap: 2,
      }}
    >
      <Box
        sx={{
          width: 44,
          height: 44,
          borderRadius: 2.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: accentBg,
          color: accentColor,
          flexShrink: 0,
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography
          variant="body2"
          sx={{ color: colors.textSecondary, fontSize: 13 }}
        >
          {label}
        </Typography>
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, color: colors.textPrimary, lineHeight: 1.25 }}
        >
          {value}
        </Typography>
      </Box>
    </Paper>
  );
}

export default PeriodHistory;
