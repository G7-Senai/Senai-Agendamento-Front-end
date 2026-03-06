import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// --- CAMADA DE SEGURANÇA ---
import { ProtectedRoute } from './components/ProtectedRoute';

// --- PÁGINAS DO SISTEMA ---
import { Login } from './pages/Login/Login';
import { Dashboard } from './pages/Dashboard/Dashboard';
import { Unidades } from './pages/Unidades/Unidades';
import { Salas } from './pages/Salas/Salas';
import { Usuarios } from './pages/Usuarios/Usuarios';
import { Administradores } from './pages/Administradores/Administradores';
import { Dispositivos } from './pages/Dispositivos/Dispositivos';
import { Relatorios } from './pages/Relatorios/Relatorios';
import { Logs } from './pages/Auditoria/Auditoria';
import { Feriados } from './pages/Feriados/Feriados';
import { Unauthorized } from './pages/Unauthorized/Unauthorized';
import { Reservas } from './pages/Reservar/Reservar';
import Aprovacoes from './pages/Aprovacoes/Aprovacoes';
// Importação da nova tela de reservas para o usuário comum
// import { Reservas } from './pages/Reservas/Reservas'; 

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* --- ROTAS PÚBLICAS --- */}
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* --- ACESSO GERAL (Qualquer usuário logado) --- */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>

        {/* --- FLUXO DO ALUNO/USER --- */}
        {/* Liberamos apenas para USER e SUPERADMIN */}
        <Route element={<ProtectedRoute allowedRoles={['USER', 'SUPERADMIN']} />}>
          <Route path="/reservas" element={<Reservas />} />
        </Route>

        {/* --- GESTÃO OPERACIONAL (ADMIN E SUPERADMIN) --- */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'SUPERADMIN']} />}>
          <Route path="/usuarios" element={<Usuarios />} />
          <Route path="/salas" element={<Salas />} />
          <Route path="/dispositivos" element={<Dispositivos />} />
          <Route path="/aprovacoes" element={<Aprovacoes />} />
          <Route path="/feriados" element={<Feriados />} />
          <Route path="/relatorios" element={<Relatorios />} />
        </Route>

        {/* --- ALTA ADMINISTRAÇÃO (APENAS SUPERADMIN) --- */}
        <Route element={<ProtectedRoute allowedRoles={['SUPERADMIN']} />}>
          <Route path="/unidades" element={<Unidades />} />
          <Route path="/administradores" element={<Administradores />} />
          <Route path="/logs" element={<Logs />} />
        </Route>

        {/* Redirecionamento para rotas inexistentes */}
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;