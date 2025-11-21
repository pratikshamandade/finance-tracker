import { Navigate } from "react-router-dom";

/**
 * ProtectedRoute Component
 * 
 * This component protects routes that require authentication.
 * If no token is found in localStorage, it redirects to the login page.
 * 
 * @param {Object} props - Component props
 * @param {ReactNode} props.children - The child components to render if authenticated
 * @returns {ReactNode} Either the children or a redirect to login
 */
export default function ProtectedRoute({ children }) {
  // Check if user has a token (is authenticated)
  const token = localStorage.getItem("token");
  
  // If no token, redirect to login page
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  // If token exists, render the protected content
  return children;
}