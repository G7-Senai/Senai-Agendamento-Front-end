import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

export function ProtectedRoute() {
  // Verifica se existe um token salvo no localStorage (sinal de que o usuário logou)
  const isAuthenticated = !!localStorage.getItem('token');

  // Se não estiver autenticado, redireciona para a tela de login ("/")
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Se estiver autenticado, renderiza a rota filha normalmente (o Dashboard, por exemplo)
  return <Outlet />;
}