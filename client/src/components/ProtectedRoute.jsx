import { Navigate, Outlet } from 'react-router-dom';

export default function ProtectedRoute({ operator }) {
  return operator ? <Outlet /> : <Navigate to="/login" replace />;
}
