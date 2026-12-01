import * as React from "react";
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Typography,
} from "@mui/material";
import {
  EventAvailableRounded,
  EventBusyRounded,
  CalendarMonthRounded,
  LoopRounded,
} from "@mui/icons-material";
import { useAppTheme } from "../context/ThemeContext";
import type { CycleSettings, CycleSummary } from "../types/cycle";
import { formatDisplayDate } from "../utils/date";

interface SummaryCardProps {
  summary: CycleSummary;
  settings?: CycleSettings;
}

function SummaryCard({ summary, settings }: SummaryCardProps) {
  const [selectedCard, setSelectedCard] = React.useState(0);
  const { colors, isDark } = useAppTheme();

  const lastStartValue = summary.lastPeriod
    ? formatDisplayDate(summary.lastPeriod.startDate)
    : "No logs yet";

  const lastStartDesc =
    summary.currentCycleDay != null
      ? `Cycle day ${summary.currentCycleDay} • ${summary.currentPhase} phase`
      : "Log your first period to start tracking";

  const lastEndValue = summary.lastPeriod
    ? formatDisplayDate(summary.lastPeriod.endDate)
    : "—";

  const lastEndDesc = summary.lastPeriod
    ? `${summary.lastPeriod.periodLength} days duration`
    : "No duration data yet";

  const nextStartValue = summary.nextPredictedPeriod
    ? formatDisplayDate(summary.nextPredictedPeriod.startDate)
    : "—";

  let nextStartDesc = "Log a period to predict next cycle";
  if (summary.daysUntilNextPeriod != null) {
    if (summary.daysUntilNextPeriod === 0) {
      nextStartDesc = "Expected today";
    } else if (summary.daysUntilNextPeriod > 0) {
      nextStartDesc = `In ${summary.daysUntilNextPeriod} day${
        summary.daysUntilNextPeriod === 1 ? "" : "s"
      }`;
    } else {
      const overdue = Math.abs(summary.daysUntilNextPeriod);
      nextStartDesc = `${overdue} day${overdue === 1 ? "" : "s"} overdue`;
    }
  }

  const avgCycleValue =
    summary.totalCyclesLogged > 0
      ? `${summary.averageCycleLength} Days`
      : `${settings?.defaultCycleLength ?? 28} Days`;

  const avgCycleDesc =
    summary.totalCyclesLogged > 0
      ? `${summary.totalCyclesLogged} cycle${
          summary.totalCyclesLogged === 1 ? "" : "s"
        } logged • Avg ${summary.averagePeriodLength}d period`
      : "Default cycle length setting";

  const cards = [
    {
      id: 1,
      title: "Last Period Started",
      value: lastStartValue,
      description: lastStartDesc,
      icon: <EventAvailableRounded />,
      accentBg: colors.accentBg,
      accentColor: colors.accent,
    },
    {
      id: 2,
      title: "Last Period Ended",
      value: lastEndValue,
      description: lastEndDesc,
      icon: <EventBusyRounded />,
      accentBg: colors.pinkBg,
      accentColor: colors.pinkText,
    },
    {
      id: 3,
      title: "Next Expected Period",
      value: nextStartValue,
      description: nextStartDesc,
      icon: <CalendarMonthRounded />,
      accentBg: colors.purpleBg,
      accentColor: colors.purpleText,
    },
    {
      id: 4,
      title: "Average Cycle Length",
      value: avgCycleValue,
      description: avgCycleDesc,
      icon: <LoopRounded />,
      accentBg: colors.greenBg,
      accentColor: colors.greenText,
    },
  ];

  return (
    <Box
      sx={{
        width: "100%",
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          sm: "repeat(2, 1fr)",
          lg: "repeat(4, 1fr)",
        },
        gap: 2.5,
      }}
    >
      {cards.map((card, index) => {
        const isSelected = selectedCard === index;

        return (
          <Card
            key={card.id}
            elevation={0}
            sx={{
              borderRadius: 3,
              border: "1px solid",
              borderColor: isSelected ? colors.accent : colors.border,
              backgroundColor: isSelected ? colors.surfaceAlt : colors.surface,
              boxShadow: isSelected
                ? isDark
                  ? "0 8px 24px rgba(96, 165, 250, 0.16)"
                  : "0 8px 24px rgba(37, 99, 235, 0.14)"
                : colors.cardShadow,
              transition:
                "transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease",
              "&:hover": {
                transform: "translateY(-2px)",
                borderColor: colors.accent,
              },
            }}
          >
            <CardActionArea
              onClick={() => setSelectedCard(index)}
              sx={{
                height: "100%",
                p: 0.5,
                "& .MuiCardActionArea-focusHighlight": {
                  backgroundColor: colors.accentBg,
                },
              }}
            >
              <CardContent
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  gap: 1.5,
                }}
              >
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: 2.5,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: card.accentBg,
                    color: card.accentColor,
                  }}
                >
                  {card.icon}
                </Box>

                <Box>
                  <Typography
                    variant="body2"
                    sx={{
                      color: colors.textSecondary,
                      fontSize: 13,
                      fontWeight: 500,
                      mb: 0.5,
                    }}
                  >
                    {card.title}
                  </Typography>

                  <Typography
                    variant="h6"
                    component="div"
                    sx={{
                      color: colors.textPrimary,
                      fontWeight: 700,
                      fontSize: 22,
                      lineHeight: 1.2,
                    }}
                  >
                    {card.value}
                  </Typography>
                </Box>

                <Typography
                  variant="caption"
                  sx={{
                    color: colors.textMuted,
                    fontSize: 12,
                    mt: "auto",
                  }}
                >
                  {card.description}
                </Typography>
              </CardContent>
            </CardActionArea>
          </Card>
        );
      })}
    </Box>
  );
}

export default SummaryCard;
