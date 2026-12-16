import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AUTH_API } from "@/api/auth.api";
import { USERS_API, type UserMe } from "@/api/user.api";

interface AuthContextValue {
  user: UserMe | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<UserMe>;
  register: (name: string, email: string, password: string) => Promise<UserMe>;
  updateProfile: (name: string, avatar?: File) => Promise<UserMe>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserMe | null>(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setUser(null);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const handleLogout = () => {
      controller.abort();
      logout();
      setLoading(false);
    };
    window.addEventListener("auth:logout", handleLogout);

    const handleStorage = (e: StorageEvent) => {
      if (e.key === "token" && !e.newValue) setUser(null);
    };
    window.addEventListener("storage", handleStorage);

    if (!localStorage.getItem("token")) {
      setLoading(false);
    } else {
      USERS_API.getMe(controller.signal)
        .then(setUser)
        .catch((_err) => {
          if (controller.signal.aborted) return;
          localStorage.removeItem("token");
          setUser(null);
          setLoading(false);
        })
        .then(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }

    return () => {
      controller.abort();
      window.removeEventListener("auth:logout", handleLogout);
      window.removeEventListener("storage", handleStorage);
    };
  }, [logout]);

  const authenticate = useCallback(async (token: string) => {
    localStorage.setItem("token", token);
    try {
      const currentUser = await USERS_API.getMe();
      setUser(currentUser);
      return currentUser;
    } catch (err) {
      localStorage.removeItem("token");
      throw err;
    }
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const data = await AUTH_API.login({ email, password });
      return authenticate(data.token);
    },
    [authenticate],
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const data = await AUTH_API.register({ name, email, password });
      return authenticate(data.token);
    },
    [authenticate],
  );

  const updateProfile = useCallback(async (name: string, avatar?: File) => {
    const updatedUser = await USERS_API.updateMe(name, avatar);
    setUser(updatedUser);
    return updatedUser;
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, updateProfile, logout }),
    [user, loading, login, register, updateProfile, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}

export { AuthProvider, useAuth };
