import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const { accessToken, loading } = useSelector((s) => s.auth);

  if (loading) {
    return <div className="p-10">Loading...</div>;
  }

  if (!accessToken) {
    return <Navigate to="/" replace />;
  }

  return children;
}
