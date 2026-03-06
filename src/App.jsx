import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Importações das Páginas
import { Login } from './pages/Login/Login';
import { Dashboard } from './pages/Dashboard/Dashboard';
import { Unidades } from './pages/Unidades/Unidades';
import { Feriados } from './pages/Feriados/Feriados';
import { Salas } from './pages/Salas/Salas';
import { Usuarios } from './pages/Usuarios/Usuarios';
import { Administradores } from './pages/Administradores/Administradores';
import { Dispositivos } from './pages/Dispositivos/Dispositivos';
import { Relatorios } from './pages/Relatorios/Relatorios';
import { Logs } from './pages/Auditoria/Auditoria';

// Mantendo a página de Aprovações que estava chegando no conflito
import Aprovacoes from './pages/Aprovacoes/Aprovacoes';

function SuperadminOnly({ children }) {
  const userRole = (localStorage.getItem('userRole') || '').toLowerCase();

  if (!userRole) {
    return <Navigate to="/login" replace />;
  }

  if (userRole !== 'superadmin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rota Inicial e Login */}
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />

        {/* Rotas do Sistema */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route
          path="/unidades"
          element={
            <SuperadminOnly>
              <Unidades />
            </SuperadminOnly>
          }
        />
        <Route path="/salas" element={<Salas />} />
        <Route path="/usuarios" element={<Usuarios />} />
        <Route path="/administradores" element={<Administradores />} />
        <Route path="/dispositivos" element={<Dispositivos />} />
        <Route path="/feriados" element={<Feriados />} />
        <Route path="/aprovacoes" element={<Aprovacoes />} />
        <Route path="/relatorios" element={<Relatorios />} />
        <Route path="/logs" element={<Logs />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;