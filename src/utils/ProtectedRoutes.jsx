import { Navigate } from "react-router-dom";
import { useAuthState } from "./authState";

const ProtectedRoute = ({ children, allowedRoles = ["user"] }) => {
  const { status, user, error } = useAuthState();

  if (status === "loading") {
    return <div role="status">Checking your session…</div>;
  }
  if (status === "error") {
    return <div role="alert">{error}</div>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;