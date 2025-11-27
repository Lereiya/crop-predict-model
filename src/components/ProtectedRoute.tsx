import { Navigate } from "react-router-dom";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  // TODO: Replace with your actual auth logic
  const isAuthenticated = false; // Change this based on your auth state
  
  // For now, this allows access but you should implement proper auth
  // return isAuthenticated ? <>{children}</> : <Navigate to="/auth" replace />;
  
  return <>{children}</>; // Temporary - remove when auth is implemented
};

export default ProtectedRoute;