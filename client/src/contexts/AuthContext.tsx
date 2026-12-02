import {
  createContext,
  useContext,
  useEffect,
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
  updateName: (name: string) => Promise<UserMe>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserMe | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleLogout = () => {
      localStorage.removeItem("token");
      setUser(null);
      setLoading(false);
    };

    window.addEventListener("auth:logout", handleLogout);
    const controller = new AbortController();
    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
    } else {
      USERS_API.getMe(controller.signal)
        .then(setUser)
        .catch(() => setUser(null))
        .finally(() => setLoading(false));
    }

    return () => {
      controller.abort();
      window.removeEventListener("auth:logout", handleLogout);
    };
  }, []);

  const login = async (email: string, password: string) => {
    const data = await AUTH_API.login({ email, password });
    localStorage.setItem("token", data.token);
    const currentUser = await USERS_API.getMe();
    setUser(currentUser);
    return currentUser;
  };

  const register = async (name: string, email: string, password: string) => {
    const data = await AUTH_API.register({ name, email, password });
    localStorage.setItem("token", data.token);
    const currentUser = await USERS_API.getMe();
    setUser(currentUser);
    return currentUser;
  };

  const updateName = async (name: string) => {
    const updatedUser = await USERS_API.updateMe(name);
    setUser(updatedUser);
    return updatedUser;
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, updateName, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}

export { AuthProvider, useAuth };
