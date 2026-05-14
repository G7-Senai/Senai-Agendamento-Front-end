import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Unauthorized } from './pages/Unauthorized/Unauthorized';
import { ConstructionPage } from './components/ConstructionPage';

import { Login } from './pages/Login/Login';
import { Cadastro } from './pages/Cadastro/Cadastro';
import { VerificarCodigo } from './pages/VerificarCodigo/VerificarCodigo';
import { Dashboard } from './pages/Dashboard/Dashboard';
import { Unidades } from './pages/Unidades/Unidades';
import { Feriados } from './pages/Feriados/Feriados';
import { Salas } from './pages/Salas/Salas';
import { Usuarios } from './pages/Usuarios/Usuarios';
import { Administradores } from './pages/Administradores/Administradores';
import { Dispositivos } from './pages/Dispositivos/Dispositivos';
import { Relatorios } from './pages/Relatorios/Relatorios';
import { Logs } from './pages/Auditoria/Auditoria';
import { Aprovacoes } from './pages/Aprovacoes/Aprovacoes';
import { MinhasReservas } from './pages/MinhasReservas/MinhasReservas';
import { DetalheReserva } from './pages/DetalheReserva/DetalheReserva';
import { ThemeProvider } from './contexts/ThemeContext';
import { ThemeToggle } from './components/ThemeToggle';
import { Reservas } from './pages/Reservas/Reservas';
import { Perfil } from './pages/Perfil/Perfil';
import { CadastroBiometria } from './components/biometria/CadastroBiometria';

function App(): React.JSX.Element {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <ThemeToggle />
          <Routes>
            {/* --- ROTAS PÚBLICAS --- */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/cadastro" element={<Cadastro />} />
            <Route path="/verificar-codigo" element={<VerificarCodigo />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route path="/em-construcao" element={<ConstructionPage />} />

            {/* --- ROTAS PROTEGIDAS --- */}
            <Route path="/dashboard" element={
              <ProtectedRoute><Dashboard /></ProtectedRoute>
            } />
            <Route path="/perfil" element={
              <ProtectedRoute><Perfil /></ProtectedRoute>
            } />
            <Route path="/perfil/biometria" element={
              <ProtectedRoute><CadastroBiometria /></ProtectedRoute>
            } />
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
            {/* Detalhe de reserva — admin acessa via /aprovacoes/:id */}
            <Route path="/aprovacoes/:id" element={
              <ProtectedRoute allowedRoles={['admin', 'superadmin']}><DetalheReserva /></ProtectedRoute>
            } />
            <Route path="/relatorios" element={
              <ProtectedRoute allowedRoles={['admin', 'superadmin']}><Relatorios /></ProtectedRoute>
            } />
            <Route path="/reservas" element={
              <ProtectedRoute><Reservas /></ProtectedRoute>
            } />
            <Route path="/minhas-reservas" element={
              <ProtectedRoute><MinhasReservas /></ProtectedRoute>
            } />
            {/* Detalhe de reserva — usuário acessa via /minhas-reservas/:id */}
            <Route path="/minhas-reservas/:id" element={
              <ProtectedRoute><DetalheReserva /></ProtectedRoute>
            } />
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
