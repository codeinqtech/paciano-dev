import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { apiRequest, getAuthToken, setAuthToken } from "../api/client";
import {
  ADMIN_TOKEN_KEY,
  AUTH_EXPIRED_EVENT,
  AUTH_TOKEN_EVENT,
} from "@/lib/adminAuthStorage";
import { useAdminIdleLogout } from "@/hooks/useAdminIdleLogout";
import AdminIdleSessionModal from "@/admin/components/AdminIdleSessionModal";
import {
  ADMIN_IDLE_EXTENDED_EVENT,
  ADMIN_IDLE_WARN_AT_KEY,
  ADMIN_IDLE_WARN_EVENT,
  clearAdminIdleSessionMarkers,
  getAdminIdleWarnAt,
  touchAdminActivity,
} from "@/lib/adminIdleSession";
import { ROLES, type MenuId } from "../admin/data/permissions";

export type AuthUser = {
  id: number;
  name: string;
  username?: string | null;
  email: string;
  phone?: string | null;
  role: string;
  permissions: string[];
  active: boolean;
};

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
  login: (
    login: string,
    password: string,
  ) => Promise<{ success: boolean; user?: AuthUser; error?: string }>;
  logout: () => Promise<void>;
  hasPermission: (menuId: MenuId) => boolean;
  sendChangePasswordOtp: (
    currentPassword: string,
    password: string,
    passwordConfirmation: string,
  ) => Promise<{
    success: boolean;
    verificationToken?: string;
    email?: string;
    testMode?: boolean;
    expiresIn?: number;
    error?: string;
  }>;
  verifyChangePasswordOtp: (
    verificationToken: string,
    otp: string,
  ) => Promise<{ success: boolean; error?: string }>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [idleWarningOpen, setIdleWarningOpen] = useState(false);

  const loadMe = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await apiRequest<{ user: AuthUser }>("/auth/me");
      setUser(res.user);
    } catch {
      setAuthToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMe();
  }, [loadMe]);

  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== ADMIN_TOKEN_KEY) {
        return;
      }
      if (!e.newValue) {
        setUser(null);
        return;
      }
      void loadMe();
    };
    const onTokenUpdated = () => {
      const token = getAuthToken();
      if (!token) {
        setUser(null);
        return;
      }
      void loadMe();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(AUTH_TOKEN_EVENT, onTokenUpdated);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(AUTH_TOKEN_EVENT, onTokenUpdated);
    };
  }, [loadMe]);

  const login = useCallback(async (loginId: string, password: string) => {
    try {
      const res = await apiRequest<{
        token: string;
        user: AuthUser;
      }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ login: loginId, password }),
      });
      setAuthToken(res.token);
      setUser(res.user);
      touchAdminActivity();
      setIdleWarningOpen(false);
      return { success: true, user: res.user };
    } catch (e) {
      const err = e as { message?: string };
      return {
        success: false,
        error: err.message || "Invalid username/email or password.",
      };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch {
      /* ignore */
    }
    setAuthToken(null);
    setUser(null);
    clearAdminIdleSessionMarkers();
    setIdleWarningOpen(false);
  }, []);

  useAdminIdleLogout(
    Boolean(user),
    () => setIdleWarningOpen(true),
    () => {
      void logout();
    },
  );

  useEffect(() => {
    if (!user) {
      setIdleWarningOpen(false);
      return;
    }

    const syncWarning = () => {
      setIdleWarningOpen(Boolean(getAdminIdleWarnAt()));
    };

    syncWarning();
    const onExtended = () => setIdleWarningOpen(false);

    const onStorage = (event: StorageEvent) => {
      if (
        event.key === ADMIN_IDLE_WARN_AT_KEY ||
        event.key === null
      ) {
        syncWarning();
      }
    };

    window.addEventListener(ADMIN_IDLE_WARN_EVENT, syncWarning);
    window.addEventListener(ADMIN_IDLE_EXTENDED_EVENT, onExtended);
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener(ADMIN_IDLE_WARN_EVENT, syncWarning);
      window.removeEventListener(ADMIN_IDLE_EXTENDED_EVENT, onExtended);
      window.removeEventListener("storage", onStorage);
    };
  }, [user]);

  const isSuperAdmin = user?.role === ROLES.SUPERADMIN;

  const hasPermission = useCallback(
    (menuId: MenuId) => {
      if (!user) return false;
      if (user.role === ROLES.SUPERADMIN) return true;
      return (user.permissions || []).includes(menuId);
    },
    [user],
  );

  const sendChangePasswordOtp = useCallback(
    async (
      currentPassword: string,
      password: string,
      passwordConfirmation: string,
    ) => {
      try {
        const res = await apiRequest<{
          verification_token: string;
          email: string;
          test_mode?: boolean;
          expires_in?: number;
        }>("/auth/change-password/otp/send", {
          method: "POST",
          body: JSON.stringify({
            current_password: currentPassword,
            password,
            password_confirmation: passwordConfirmation,
          }),
        });
        return {
          success: true,
          verificationToken: res.verification_token,
          email: res.email,
          testMode: res.test_mode,
          expiresIn: res.expires_in,
        };
      } catch (e) {
        const err = e as { message?: string };
        return { success: false, error: err.message };
      }
    },
    [],
  );

  const verifyChangePasswordOtp = useCallback(
    async (verificationToken: string, otp: string) => {
      try {
        await apiRequest("/auth/change-password/otp/verify", {
          method: "POST",
          body: JSON.stringify({
            verification_token: verificationToken,
            otp,
          }),
        });
        return { success: true };
      } catch (e) {
        const err = e as { message?: string };
        return { success: false, error: err.message };
      }
    },
    [],
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      isSuperAdmin,
      login,
      logout,
      hasPermission,
      sendChangePasswordOtp,
      verifyChangePasswordOtp,
    }),
    [
      user,
      loading,
      isSuperAdmin,
      login,
      logout,
      hasPermission,
      sendChangePasswordOtp,
      verifyChangePasswordOtp,
    ],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      <AdminIdleSessionModal
        open={idleWarningOpen && Boolean(user)}
        onContinue={() => setIdleWarningOpen(false)}
        onLogout={() => {
          void logout();
        }}
      />
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
