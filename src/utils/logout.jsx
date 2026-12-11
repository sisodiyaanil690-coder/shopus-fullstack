import api from "./AxiosConfig";
import {
  clearAuthenticatedSession,
  clearLegacyAuthCookies,
} from "./authState";

const Logout = async ({
  navigate,
  sessionInvalid = false,
  sessionRevoked = false,
  notify = true,
} = {}) => {
  let invalidationError;
  if (!sessionInvalid && !sessionRevoked) {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      if (error.response?.status !== 401) invalidationError = error;
    }
  }

  if (invalidationError) {
    if (notify) {
      alert("Unable to invalidate the server session. Please try logging out again.");
    }
    return;
  }

  clearAuthenticatedSession();
  clearLegacyAuthCookies();
  if (notify) {
    alert("Logout successful");
  }
  navigate("/login");
};

export default Logout;
