import type { ReactNode } from "react";
import {
  CalendarMonthOutlined,
  DashboardOutlined,
  HistoryOutlined,
  SettingsOutlined,
} from "@mui/icons-material";
import Dashboard from "../pages/Dashboard";
import PeriodCalendar from "../pages/PeriodCalendar";
import PeriodHistory from "../pages/PeriodHistory";
import CycleSettings from "../pages/CycleSettings";

export interface AppRoute {
  path: string;
  name: string;
  icon: ReactNode;
  element: ReactNode;
}

export const DEFAULT_ROUTE_PATH = "/";

export const appRoutes: AppRoute[] = [
  {
    path: "/",
    name: "Dashboard",
    icon: <DashboardOutlined />,
    element: <Dashboard />,
  },
  {
    path: "/calendar",
    name: "Period Calendar",
    icon: <CalendarMonthOutlined />,
    element: <PeriodCalendar />,
  },
  {
    path: "/history",
    name: "Period History",
    icon: <HistoryOutlined />,
    element: <PeriodHistory />,
  },
  {
    path: "/settings",
    name: "Cycle Settings",
    icon: <SettingsOutlined />,
    element: <CycleSettings />,
  },
];

export function findRouteByPath(pathname: string): AppRoute {
  const normalized =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;

  return (
    appRoutes.find((route) => route.path === normalized) ??
    appRoutes[0]
  );
}

