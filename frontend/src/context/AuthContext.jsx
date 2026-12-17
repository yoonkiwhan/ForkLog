import { createContext, useContext, useState, useEffect } from "react";
import { api } from "../api";
import {
  takeTokenFromUrl,
  storedToken,
  goToSignIn,
  goToWorkspace,
} from "../taurusSession";

const AuthContext = createContext(null);

// Signed in through Taurus Holdings. status is "loading", "ok", "admin_only" or "error".
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    if (!(takeTokenFromUrl() || storedToken())) {
      goToSignIn();
      return;
    }
    api.auth
      .me()
      .then((me) => {
        setUser(me);
        setStatus("ok");
      })
      .catch((err) => {
        // A 401 has already sent the browser to Taurus Holdings to sign in.
        if (err.status === 401) return;
        setStatus(err.status === 403 ? "admin_only" : "error");
      });
  }, []);

  const value = {
    user,
    status,
    loading: status === "loading",
    isAuthenticated: status === "ok",
    backToTaurus: goToWorkspace,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
