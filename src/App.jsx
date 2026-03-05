import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Importação da Proteção de Rota
import { ProtectedRoute } from './components/ProtectedRoute'; 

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

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* --- ROTAS PÚBLICAS --- */}
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />

        {/* --- ROTAS PROTEGIDAS --- */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/unidades" element={<Unidades />} />
          <Route path="/salas" element={<Salas />} />
          <Route path="/usuarios" element={<Usuarios />} />
          <Route path="/administradores" element={<Administradores />} />
          <Route path="/dispositivos" element={<Dispositivos />} />
          <Route path="/feriados" element={<Feriados />} />
          <Route path="/aprovacoes" element={<Aprovacoes />} />
          <Route path="/relatorios" element={<Relatorios />} />
          <Route path="/logs" element={<Logs />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;