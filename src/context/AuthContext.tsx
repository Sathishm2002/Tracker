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
  getStoredToken,
  herCycleApi,
  setStoredToken,
  setUnauthorizedHandler,
} from "../api/herCycleApi";
import type {
  AuthUser,
  LoginPayload,
  PartnerLoginPayload,
  RegisterPayload,
} from "../types/cycle";

interface AuthContextValue {
  user: AuthUser | null;
  isPartner: boolean;
  loading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  partnerLogin: (payload: PartnerLoginPayload) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(() => Boolean(getStoredToken()));

  const logout = useCallback(() => {
    setStoredToken(null);
    setUser(null);
    if (window.location.pathname !== "/") {
      window.history.replaceState({}, "", "/");
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    herCycleApi
      .getMe()
      .then((res) => {
        if (!cancelled) {
          setUser(res.user);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStoredToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const res = await herCycleApi.login(payload);
    setStoredToken(res.token);
    if (window.location.pathname !== "/") {
      window.history.replaceState({}, "", "/");
    }
    setUser(res.user);
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const res = await herCycleApi.register(payload);
    setStoredToken(res.token);
    if (window.location.pathname !== "/") {
      window.history.replaceState({}, "", "/");
    }
    setUser(res.user);
  }, []);

  const partnerLogin = useCallback(async (payload: PartnerLoginPayload) => {
    const res = await herCycleApi.partnerLogin(payload);
    setStoredToken(res.token);
    if (window.location.pathname !== "/") {
      window.history.replaceState({}, "", "/");
    }
    setUser(res.user);
  }, []);

  const isPartner = user?.role === "partner";

  const value = useMemo(
    () => ({
      user,
      isPartner,
      loading,
      login,
      register,
      partnerLogin,
      logout,
    }),
    [user, isPartner, loading, login, register, partnerLogin, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
