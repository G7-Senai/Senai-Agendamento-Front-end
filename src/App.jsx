import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Login } from './pages/Login/Login';
import { Administradores } from './pages/Administradores/Administradores';
import { Dashboard } from './pages/Dashboard/Dashboard';
import { Unidades } from './pages/Unidades/Unidades';
import { Feriados } from './pages/Feriados/Feriados';
import Aprovacoes from './pages/Aprovacoes/Aprovacoes';
import { Salas } from './pages/Salas/Salas';
import { Usuarios } from './pages/Usuarios/Usuarios';
import { Dispositivos } from './pages/Dispositivos/Dispositivos';
import { Relatorios } from './pages/Relatorios/Relatorios';
import { Logs } from './pages/Auditoria/Auditoria';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        
        {/* Rotas Funcionais */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/unidades" element={<Unidades />} />

        {/* Rotas em Desenvolvimento (Placeholder) */}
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