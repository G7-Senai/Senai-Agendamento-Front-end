import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Importações do Sistema de Segurança
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Unauthorized } from './pages/Unauthorized/Unauthorized';
import { ConstructionPage } from './components/ConstructionPage';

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
import Aprovacoes from './pages/Aprovacoes/Aprovacoes';
import { ThemeProvider } from './contexts/ThemeContext';
import { ThemeToggle } from './components/ThemeToggle';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <ThemeToggle />
          <Routes>

            {/* --- ROTAS PÚBLICAS --- */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route path="/em-construcao" element={<ConstructionPage />} />

            {/* --- ROTAS PROTEGIDAS --- */}
            {/* Acesso Geral (Qualquer um logado entra) */}
            <Route path="/dashboard" element={
              <ProtectedRoute><Dashboard /></ProtectedRoute>
            } />

            {/* Acesso ADMIN e SUPERADMIN */}
            <Route path="/usuarios" element={
              <ProtectedRoute allowedRoles={['admin', 'superadmin']}><Usuarios /></ProtectedRoute>
            } />
            <Route path="/salas" element={
              <ProtectedRoute allowedRoles={['admin', 'superadmin', 'diretor']}><Salas /></ProtectedRoute>
            } />
            <Route path="/dispositivos" element={
              <ProtectedRoute allowedRoles={['admin', 'superadmin']}><Dispositivos /></ProtectedRoute>
            } />
            <Route path="/feriados" element={
              <ProtectedRoute allowedRoles={['admin', 'superadmin']}><Feriados /></ProtectedRoute>
            } />
            <Route path="/aprovacoes" element={
              <ProtectedRoute allowedRoles={['admin', 'superadmin']}><Aprovacoes /></ProtectedRoute>
            } />
            <Route path="/relatorios" element={
              <ProtectedRoute allowedRoles={['admin', 'superadmin']}><Relatorios /></ProtectedRoute>
            } />

            {/* Acesso EXCLUSIVO SUPERADMIN */}
            <Route path="/unidades" element={
              <ProtectedRoute allowedRoles={['superadmin']}><Unidades /></ProtectedRoute>
            } />
            <Route path="/administradores" element={
              <ProtectedRoute allowedRoles={['superadmin']}><Administradores /></ProtectedRoute>
            } />
            <Route path="/logs" element={
              <ProtectedRoute allowedRoles={['superadmin']}><Logs /></ProtectedRoute>
            } />

            <Route path="*" element={<Navigate to="/dashboard" replace />} />

          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;