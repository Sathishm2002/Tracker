import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";

export type ThemeMode = "light" | "dark";

export interface AppThemeColors {
  pageBg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  borderSubtle: string;
  textPrimary: string;
  textBody: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentBg: string;
  accentHover: string;
  pinkBg: string;
  pinkSoftBg: string;
  pinkText: string;
  purpleBg: string;
  purpleText: string;
  greenBg: string;
  greenText: string;
  cardShadow: string;
}

const LIGHT_COLORS: AppThemeColors = {
  pageBg: "#EFF6FF",
  surface: "#FFFFFF",
  surfaceAlt: "#F8FAFF",
  border: "#DBEAFE",
  borderSubtle: "#F1F5F9",
  textPrimary: "#1E3A8A",
  textBody: "#334155",
  textSecondary: "#64748B",
  textMuted: "#8291A8",
  accent: "#2563EB",
  accentBg: "#DBEAFE",
  accentHover: "#EFF6FF",
  pinkBg: "#FCE7F3",
  pinkSoftBg: "#FDF2F8",
  pinkText: "#DB2777",
  purpleBg: "#EDE9FE",
  purpleText: "#6D28D9",
  greenBg: "#DCFCE7",
  greenText: "#15803D",
  cardShadow: "0 4px 16px rgba(37, 99, 235, 0.06)",
};

const DARK_COLORS: AppThemeColors = {
  pageBg: "#0B1120",
  surface: "#111827",
  surfaceAlt: "#1E293B",
  border: "#1F2937",
  borderSubtle: "#1F2937",
  textPrimary: "#F1F5F9",
  textBody: "#CBD5E1",
  textSecondary: "#94A3B8",
  textMuted: "#64748B",
  accent: "#60A5FA",
  accentBg: "rgba(37, 99, 235, 0.2)",
  accentHover: "rgba(37, 99, 235, 0.14)",
  pinkBg: "rgba(219, 39, 119, 0.22)",
  pinkSoftBg: "rgba(219, 39, 119, 0.12)",
  pinkText: "#F472B6",
  purpleBg: "rgba(124, 58, 237, 0.22)",
  purpleText: "#C4B5FD",
  greenBg: "rgba(22, 163, 74, 0.22)",
  greenText: "#4ADE80",
  cardShadow: "0 6px 24px rgba(0, 0, 0, 0.35)",
};

const THEME_STORAGE_KEY = "hercycle_theme";

interface ThemeContextValue {
  mode: ThemeMode;
  isDark: boolean;
  colors: AppThemeColors;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : "dark";
  });

  const toggleTheme = useCallback(() => {
    setMode((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      localStorage.setItem(THEME_STORAGE_KEY, next);
      return next;
    });
  }, []);

  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", mode === "dark" ? "#0B1120" : "#2563EB");
    }
  }, [mode]);

  const colors = mode === "dark" ? DARK_COLORS : LIGHT_COLORS;

  const muiTheme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: {
            main: mode === "dark" ? "#60A5FA" : "#2563EB",
          },
          background: {
            default: colors.pageBg,
            paper: colors.surface,
          },
        },
      }),
    [mode, colors.pageBg, colors.surface]
  );

  const value = useMemo(
    () => ({
      mode,
      isDark: mode === "dark",
      colors,
      toggleTheme,
    }),
    [mode, colors, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>
      <ThemeProvider theme={muiTheme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeContext.Provider>
  );
}

export function useAppTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useAppTheme must be used within an AppThemeProvider");
  }
  return context;
}

