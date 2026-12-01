import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  CheckCircleRounded,
  ChevronLeftRounded,
  ChevronRightRounded,
  DeleteOutlineRounded,
  TodayRounded,
  WaterDropRounded,
} from "@mui/icons-material";
import { herCycleApi } from "../api/herCycleApi";
import ConfirmDeleteDialog from "../components/ConfirmDeleteDialog";
import { useAppTheme } from "../context/ThemeContext";
import type {
  CalendarDay,
  CalendarResponse,
  FlowIntensity,
} from "../types/cycle";
import {
  capitalize,
  formatLongDate,
  toDateKey,
  toIsoDatePart,
} from "../utils/date";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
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

interface PeriodDraft {
  periodId: string | null;
  startDate: string;
  endDate: string;
  flowIntensity: FlowIntensity;
  symptoms: string[];
  mood: string;
  notes: string;
}

function createEmptyDraft(dateKey: string): PeriodDraft {
  return {
    periodId: null,
    startDate: dateKey,
    endDate: "",
    flowIntensity: "medium",
    symptoms: [],
    mood: "",
    notes: "",
  };
}

const PeriodCalendar = () => {
  const { colors } = useAppTheme();
  const today = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => toDateKey(today), [today]);

  const [currentMonth, setCurrentMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedKey, setSelectedKey] = useState(todayKey);
  const [calendarData, setCalendarData] = useState<CalendarResponse | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [draft, setDraft] = useState<PeriodDraft>(() =>
    createEmptyDraft(todayKey)
  );

  const year = currentMonth.getFullYear();
  const monthIndex = currentMonth.getMonth();
  const apiMonth = monthIndex + 1;

  const loadCalendar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await herCycleApi.getCalendar(year, apiMonth);
      setCalendarData(response);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load period calendar"
      );
    } finally {
      setLoading(false);
    }
  }, [year, apiMonth]);

  useEffect(() => {
    void loadCalendar();
  }, [loadCalendar]);

  const dayMap = useMemo(() => {
    const map = new Map<string, CalendarDay>();
    calendarData?.days.forEach((d) => map.set(d.date, d));
    return map;
  }, [calendarData]);

  const loadDayIntoDraft = useCallback(
    async (key: string, dayInfo?: CalendarDay) => {
      setNotice(null);
      setError(null);

      if (dayInfo?.periodId) {
        setDetailLoading(true);
        try {
          const period = await herCycleApi.getPeriod(dayInfo.periodId);
          setDraft({
            periodId: period._id,
            startDate: toIsoDatePart(period.startDate),
            endDate: toIsoDatePart(period.endDate),
            flowIntensity: period.flowIntensity,
            symptoms: period.symptoms ?? [],
            mood: period.mood ?? "",
            notes: period.notes ?? "",
          });
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load period details"
          );
          setDraft({
            periodId: dayInfo.periodId,
            startDate: key,
            endDate: key,
            flowIntensity: dayInfo.flowIntensity ?? "medium",
            symptoms: dayInfo.symptoms ?? [],
            mood: dayInfo.mood ?? "",
            notes: "",
          });
        } finally {
          setDetailLoading(false);
        }
      } else {
        setDraft(createEmptyDraft(key));
      }
    },
    []
  );

  const handleSelectDate = (key: string) => {
    setSelectedKey(key);
    void loadDayIntoDraft(key, dayMap.get(key));
  };

  useEffect(() => {
    if (!calendarData) return;
    const info = dayMap.get(selectedKey);
    if (info?.periodId && draft.periodId !== info.periodId) {
      void loadDayIntoDraft(selectedKey, info);
    }
  }, [calendarData, dayMap, selectedKey, draft.periodId, loadDayIntoDraft]);

  const firstDayOffset = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  const monthLabel = currentMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const toggleSymptom = (symptom: string) => {
    setNotice(null);
    setDraft((prev) => ({
      ...prev,
      symptoms: prev.symptoms.includes(symptom)
        ? prev.symptoms.filter((s) => s !== symptom)
        : [...prev.symptoms, symptom],
    }));
  };

  const handleSave = async () => {
    if (!draft.startDate) {
      setError("Start date is required.");
      return;
    }
    if (draft.endDate && draft.endDate < draft.startDate) {
      setError("End date must be on or after start date.");
      return;
    }
    if (draft.notes.length > 500) {
      setError("Notes must be 500 characters or fewer.");
      return;
    }

    setSaving(true);
    setError(null);
    setNotice(null);

    try {
      const payload = {
        startDate: draft.startDate,
        ...(draft.endDate ? { endDate: draft.endDate } : {}),
        flowIntensity: draft.flowIntensity,
        symptoms: draft.symptoms,
        mood: draft.mood.trim(),
        notes: draft.notes.trim(),
      };

      if (draft.periodId) {
        const updated = await herCycleApi.updatePeriod(draft.periodId, payload);
        setDraft({
          periodId: updated._id,
          startDate: toIsoDatePart(updated.startDate),
          endDate: toIsoDatePart(updated.endDate),
          flowIntensity: updated.flowIntensity,
          symptoms: updated.symptoms ?? [],
          mood: updated.mood ?? "",
          notes: updated.notes ?? "",
        });
        setNotice("Period log updated.");
      } else {
        const created = await herCycleApi.createPeriod(payload);
        setDraft({
          periodId: created._id,
          startDate: toIsoDatePart(created.startDate),
          endDate: toIsoDatePart(created.endDate),
          flowIntensity: created.flowIntensity,
          symptoms: created.symptoms ?? [],
          mood: created.mood ?? "",
          notes: created.notes ?? "",
        });
        setNotice("Period log saved.");
      }

      await loadCalendar();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save period log"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!draft.periodId) return;
    setSaving(true);
    setError(null);
    setNotice(null);

    try {
      await herCycleApi.deletePeriod(draft.periodId);
      setDeleteDialogOpen(false);
      setDraft(createEmptyDraft(selectedKey));
      setNotice("Period log deleted.");
      await loadCalendar();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete period log"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", lg: "1.6fr 1fr" },
        gap: 3,
        alignItems: "start",
      }}
    >
      {/* Calendar Card */}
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
        {/* Month Header */}
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1.5,
            mb: { xs: 2, sm: 3 },
          }}
        >
          <Typography
            variant="h6"
            sx={{ fontWeight: 700, color: colors.textPrimary }}
          >
            {monthLabel}
          </Typography>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Button
              size="small"
              startIcon={<TodayRounded />}
              onClick={() => {
                setCurrentMonth(
                  new Date(today.getFullYear(), today.getMonth(), 1)
                );
                handleSelectDate(todayKey);
              }}
              sx={{
                textTransform: "none",
                fontWeight: 600,
                color: colors.accent,
                backgroundColor: colors.accentHover,
                borderRadius: 2,
                px: 1.5,
                "&:hover": { backgroundColor: colors.accentBg },
              }}
            >
              Today
            </Button>

            <IconButton
              size="small"
              onClick={() =>
                setCurrentMonth(new Date(year, monthIndex - 1, 1))
              }
              sx={{
                border: `1px solid ${colors.border}`,
                color: colors.accent,
                "&:hover": { backgroundColor: colors.accentHover },
              }}
            >
              <ChevronLeftRounded />
            </IconButton>

            <IconButton
              size="small"
              onClick={() =>
                setCurrentMonth(new Date(year, monthIndex + 1, 1))
              }
              sx={{
                border: `1px solid ${colors.border}`,
                color: colors.accent,
                "&:hover": { backgroundColor: colors.accentHover },
              }}
            >
              <ChevronRightRounded />
            </IconButton>
          </Box>
        </Box>

        {/* Weekday Headers */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            gap: { xs: 0.5, sm: 1 },
            mb: 1,
          }}
        >
          {WEEKDAYS.map((day) => (
            <Typography
              key={day}
              variant="caption"
              sx={{
                textAlign: "center",
                fontWeight: 600,
                color: colors.textSecondary,
                py: 0.5,
              }}
            >
              {day}
            </Typography>
          ))}
        </Box>

        {loading ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              minHeight: 280,
            }}
          >
            <CircularProgress size={32} />
          </Box>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              gap: { xs: 0.5, sm: 1 },
            }}
          >
            {Array.from({ length: firstDayOffset }).map((_, idx) => (
              <Box key={`empty-${idx}`} />
            ))}

            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNumber = idx + 1;
              const cellDate = new Date(year, monthIndex, dayNumber);
              const key = toDateKey(cellDate);
              const apiDay = dayMap.get(key);

              const isToday = key === todayKey;
              const isSelected = key === selectedKey;
              const isPeriod = Boolean(apiDay?.isPeriod);
              const isPredicted = !isPeriod && Boolean(apiDay?.isPredictedPeriod);
              const isOvulation = !isPeriod && Boolean(apiDay?.isOvulation);
              const isFertile =
                !isPeriod &&
                !isPredicted &&
                !isOvulation &&
                Boolean(apiDay?.isFertile);

              return (
                <Box
                  key={key}
                  onClick={() => handleSelectDate(key)}
                  sx={{
                    height: { xs: 44, sm: 52 },
                    borderRadius: { xs: 2, sm: 2.5 },
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    position: "relative",
                    transition: "all 0.15s ease",
                    backgroundColor: isPeriod
                      ? colors.pinkBg
                      : isPredicted
                        ? colors.pinkSoftBg
                        : isOvulation
                          ? colors.greenBg
                          : isFertile
                            ? colors.purpleBg
                            : isSelected
                              ? colors.accentHover
                              : colors.surface,
                    border: isSelected
                      ? `2px solid ${colors.accent}`
                      : isPredicted
                        ? "1px dashed #F472B6"
                        : isOvulation
                          ? "1px solid #4ADE80"
                          : isToday
                            ? `1px solid ${colors.accent}`
                            : `1px solid ${colors.borderSubtle}`,
                    color: isPeriod
                      ? colors.pinkText
                      : isOvulation
                        ? colors.greenText
                        : isFertile
                          ? colors.purpleText
                          : isToday
                            ? colors.accent
                            : colors.textBody,
                    fontWeight:
                      isToday || isSelected || isPeriod || isOvulation
                        ? 700
                        : 500,
                    "&:hover": {
                      borderColor: colors.accent,
                      transform: "translateY(-1px)",
                    },
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: "inherit" }}>
                    {dayNumber}
                  </Typography>

                  {isToday && (
                    <Box
                      sx={{
                        width: 5,
                        height: 5,
                        borderRadius: "50%",
                        backgroundColor: colors.accent,
                        mt: 0.25,
                      }}
                    />
                  )}
                </Box>
              );
            })}
          </Box>
        )}

        <Divider sx={{ my: 2.5, borderColor: colors.borderSubtle }} />

        {/* Legend */}
        <Stack
          direction="row"
          spacing={2.5}
          useFlexGap
          sx={{ alignItems: "center", flexWrap: "wrap" }}
        >
          <LegendItem
            bg={colors.pinkBg}
            border="1px solid #F472B6"
            label="Logged Period"
          />
          <LegendItem
            bg={colors.pinkSoftBg}
            border="1px dashed #F472B6"
            label="Predicted Period"
          />
          <LegendItem
            bg={colors.greenBg}
            border="1px solid #4ADE80"
            label="Ovulation Day"
          />
          <LegendItem
            bg={colors.purpleBg}
            border="1px solid #A78BFA"
            label="Fertile Window"
          />
          <LegendItem
            bg={colors.surface}
            border={`2px solid ${colors.accent}`}
            label="Selected / Today"
          />
        </Stack>
      </Paper>

      {/* Period Logger / Editor Panel */}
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
          sx={{ alignItems: "center", justifyContent: "space-between" }}
        >
          <Typography
            variant="caption"
            sx={{
              color: colors.textSecondary,
              fontWeight: 600,
              letterSpacing: 0.4,
            }}
          >
            {draft.periodId ? "EDIT LOGGED PERIOD" : "LOG NEW PERIOD"}
          </Typography>
          <WaterDropRounded
            sx={{
              fontSize: 18,
              color: draft.periodId ? colors.pinkText : colors.textMuted,
            }}
          />
        </Stack>

        <Typography
          variant="h6"
          sx={{ fontWeight: 700, color: colors.textPrimary, mt: 0.5, mb: 2.5 }}
        >
          {formatLongDate(selectedKey)}
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {detailLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
            <CircularProgress size={28} />
          </Box>
        ) : (
          <Stack spacing={2.5}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 1.5,
              }}
            >
              <TextField
                label="Start Date"
                type="date"
                size="small"
                value={draft.startDate}
                onChange={(e) => {
                  setNotice(null);
                  setDraft((prev) => ({ ...prev, startDate: e.target.value }));
                }}
                slotProps={{ inputLabel: { shrink: true } }}
                required
              />
              <TextField
                label="End Date (optional)"
                type="date"
                size="small"
                value={draft.endDate}
                onChange={(e) => {
                  setNotice(null);
                  setDraft((prev) => ({ ...prev, endDate: e.target.value }));
                }}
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
                  const active = draft.flowIntensity === level;
                  return (
                    <Chip
                      key={level}
                      label={capitalize(level)}
                      onClick={() => {
                        setNotice(null);
                        setDraft((prev) => ({
                          ...prev,
                          flowIntensity: level,
                        }));
                      }}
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
                  const active = draft.symptoms.includes(symptom);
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
                sx={{ flexWrap: "wrap", mb: 1 }}
              >
                {MOOD_OPTIONS.map((mood) => {
                  const active = draft.mood.toLowerCase() === mood;
                  return (
                    <Chip
                      key={mood}
                      label={capitalize(mood)}
                      size="small"
                      onClick={() => {
                        setNotice(null);
                        setDraft((prev) => ({
                          ...prev,
                          mood: active ? "" : mood,
                        }));
                      }}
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
              placeholder="Add any notes for this period..."
              value={draft.notes}
              onChange={(e) => {
                setNotice(null);
                setDraft((prev) => ({ ...prev, notes: e.target.value }));
              }}
              slotProps={{ htmlInput: { maxLength: 500 } }}
            />

            <Stack spacing={1.25}>
              <Button
                fullWidth
                variant="contained"
                disabled={saving}
                onClick={() => void handleSave()}
                sx={{
                  py: 1.2,
                  borderRadius: 2.5,
                  textTransform: "none",
                  fontWeight: 600,
                  backgroundColor: "#2563EB",
                  color: "#FFFFFF",
                  "&:hover": { backgroundColor: "#1D4ED8" },
                }}
              >
                {saving
                  ? "Saving..."
                  : draft.periodId
                    ? "Update Period Log"
                    : "Save Period Log"}
              </Button>

              {draft.periodId && (
                <Button
                  fullWidth
                  variant="outlined"
                  color="error"
                  disabled={saving}
                  startIcon={<DeleteOutlineRounded />}
                  onClick={() => setDeleteDialogOpen(true)}
                  sx={{
                    py: 1,
                    borderRadius: 2.5,
                    textTransform: "none",
                    fontWeight: 600,
                  }}
                >
                  Delete Period Log
                </Button>
              )}
            </Stack>

            {notice && (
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
                  {notice}
                </Typography>
              </Stack>
            )}
          </Stack>
        )}
      </Paper>

      <ConfirmDeleteDialog
        open={deleteDialogOpen}
        dateLabel={
          draft.endDate && draft.endDate !== draft.startDate
            ? `${draft.startDate} – ${draft.endDate}`
            : draft.startDate
        }
        deleting={saving}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={() => void handleDelete()}
      />
    </Box>
  );
};

function LegendItem({
  bg,
  border,
  label,
}: {
  bg: string;
  border: string;
  label: string;
}) {
  const { colors } = useAppTheme();

  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
      <Box
        sx={{
          width: 14,
          height: 14,
          borderRadius: 1,
          backgroundColor: bg,
          border,
        }}
      />
      <Typography
        variant="caption"
        sx={{ color: colors.textSecondary, fontWeight: 500 }}
      >
        {label}
      </Typography>
    </Stack>
  );
}

export default PeriodCalendar;
