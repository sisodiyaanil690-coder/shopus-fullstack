import { useEffect } from "react";
import api from "./AxiosConfig";
import {
  clearAuthenticatedSession,
  clearLegacyAuthCookies,
  setAuthenticatedSession,
  setAuthSessionError,
  useAuthState,
} from "./authState";

function AuthProvider({ children }) {
  const { status } = useAuthState();

  useEffect(() => {
    let active = true;
    clearLegacyAuthCookies();
    api.get("/auth/session").then((response) => {
      if (active) setAuthenticatedSession(response.data);
    }).catch((error) => {
      if (!active) return;
      if (error.response?.status === 401) {
        clearAuthenticatedSession();
      } else {
        setAuthSessionError(
          error.response?.data?.message || "Unable to verify the current session",
        );
      }
    });
    return () => {
      active = false;
    };
  }, []);

  if (status === "loading") {
    return (
      <div className="container py-5 text-center" role="status">
        Checking your session...
      </div>
    );
  }
  return children;
}

export default AuthProvider;
