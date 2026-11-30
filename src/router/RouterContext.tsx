import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_ROUTE_PATH,
  findRouteByPath,
  type AppRoute,
} from "./routes";

interface RouterContextValue {
  currentPath: string;
  activeRoute: AppRoute;
  navigate: (path: string) => void;
}

const RouterContext = createContext<RouterContextValue | undefined>(undefined);

export function RouterProvider({ children }: { children: ReactNode }) {
  const [currentPath, setCurrentPath] = useState<string>(
    () => window.location.pathname || DEFAULT_ROUTE_PATH
  );

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || DEFAULT_ROUTE_PATH);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = useCallback((path: string) => {
    const targetRoute = findRouteByPath(path);
    if (window.location.pathname !== targetRoute.path) {
      window.history.pushState({}, "", targetRoute.path);
    }
    setCurrentPath(targetRoute.path);
  }, []);

  const activeRoute = useMemo(
    () => findRouteByPath(currentPath),
    [currentPath]
  );

  const value = useMemo(
    () => ({
      currentPath: activeRoute.path,
      activeRoute,
      navigate,
    }),
    [activeRoute, navigate]
  );

  return (
    <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
  );
}

export function useRouter(): RouterContextValue {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error("useRouter must be used within a RouterProvider");
  }
  return context;
}

