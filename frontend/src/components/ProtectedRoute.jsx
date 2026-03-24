import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * ProtectedRoute Component
 * Ensures only authenticated users can access protected routes.
 * Waits for auth loading to complete before checking token and user.
 */
export default function ProtectedRoute({ children }) {
  const { user, token, loading } = useAuth();

  // Show loading screen while auth status is being verified
  if (loading) {
    return (
      <div style={{ padding: "40px", textAlign: "center", fontSize: "1.2rem", color: "#666" }}>
        Checking authentication...
      </div>
    );
  }

  // ✅ Redirect to login if not authenticated
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // ✅ Render protected content if authenticated
  return children;
}
