import { useSyncExternalStore } from "react";

let snapshot = {
  status: "loading",
  user: null,
  csrfToken: null,
  error: null,
};
const listeners = new Set();

const notify = () => listeners.forEach((listener) => listener());

export const subscribeToAuthState = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getAuthState = () => snapshot;

export const useAuthState = () =>
  useSyncExternalStore(subscribeToAuthState, getAuthState, getAuthState);

export const setAuthenticatedSession = ({ user, csrfToken }) => {
  if (!user || typeof csrfToken !== "string" || !csrfToken) {
    throw new Error("The authentication response did not include a valid session");
  }
  snapshot = { status: "authenticated", user, csrfToken, error: null };
  notify();
};

export const clearAuthenticatedSession = () => {
  snapshot = { status: "unauthenticated", user: null, csrfToken: null, error: null };
  notify();
};

export const setAuthSessionError = (error) => {
  snapshot = {
    status: "error",
    user: null,
    csrfToken: null,
    error: error || "Unable to verify the current session",
  };
  notify();
};

export const getCsrfToken = () => snapshot.csrfToken;

export const clearLegacyAuthCookies = () => {
  if (typeof document === "undefined") return;
  for (const name of ["token", "role"]) {
    document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax`;
  }
};
