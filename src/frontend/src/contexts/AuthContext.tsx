import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export type UserRole = "buyer" | "seller" | null;

const ROLE_KEY = "trendywear_role";

interface AuthContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  isAuthenticated: boolean;
  isSeller: boolean;
  isBuyer: boolean;
  principalId: string | null;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { identity } = useInternetIdentity();
  const [role, setRoleState] = useState<UserRole>(() => {
    const stored = localStorage.getItem(ROLE_KEY);
    return (stored as UserRole) || null;
  });

  const setRole = useCallback((newRole: UserRole) => {
    setRoleState(newRole);
    if (newRole) {
      localStorage.setItem(ROLE_KEY, newRole);
    } else {
      localStorage.removeItem(ROLE_KEY);
    }
  }, []);

  useEffect(() => {
    if (!identity || identity.getPrincipal().isAnonymous()) {
      setRole(null);
    }
  }, [identity, setRole]);

  const isAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();
  const principalId = isAuthenticated
    ? identity.getPrincipal().toString()
    : null;

  return (
    <AuthContext.Provider
      value={{
        role,
        setRole,
        isAuthenticated,
        isSeller: role === "seller",
        isBuyer: role === "buyer",
        principalId,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
