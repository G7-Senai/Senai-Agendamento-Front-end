import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth();

  // Enquanto o useEffect do AuthContext checa o localStorage, mostramos um loading para a tela não piscar
  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20vh' }}>Carregando sistema...</div>;
  }

  // Se não tem token/não está logado, chuta pro login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Se a rota exige um cargo específico e o usuário não tem, vai pro 403
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Se passou em todas as verificações, renderiza a tela
  return children;
}