import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Sidebar.css';
import logoBranco from '../assets/senai-logo-branco.png';
import type { MenuItem, UserRole } from '../types';

const MENUS: Record<string, MenuItem[]> = {
  superadmin: [
    { label: 'Dashboard', path: '/dashboard', icon: 'fa-border-all' },
    { label: 'Unidades', path: '/unidades', icon: 'fa-building' },
    { label: 'Administradores', path: '/administradores', icon: 'fa-user-shield' },
    { label: 'Usuários', path: '/usuarios', icon: 'fa-users' },
    { label: 'Salas', path: '/salas', icon: 'fa-door-open' },
    { label: 'Dispositivos', path: '/dispositivos', icon: 'fa-mobile-screen' },
    { label: 'Aprovações', path: '/aprovacoes', icon: 'fa-clipboard-check', badge: 3 },
    { label: 'Feriados', path: '/feriados', icon: 'fa-calendar' },
    { label: 'Relatórios', path: '/relatorios', icon: 'fa-chart-line' },
    { label: 'Reservas', path: '/reservas', icon: 'fa-clipboard-check' },
  ],
  admin: [
    { label: 'Dashboard', path: '/dashboard', icon: 'fa-border-all' },
    { label: 'Usuários', path: '/usuarios', icon: 'fa-users' },
    { label: 'Salas', path: '/salas', icon: 'fa-door-open' },
    { label: 'Dispositivos', path: '/dispositivos', icon: 'fa-mobile-screen' },
    { label: 'Reservas', path: '/aprovacoes', icon: 'fa-clipboard-check', badge: 3 },
    { label: 'Feriados', path: '/feriados', icon: 'fa-calendar' },
    { label: 'Relatórios', path: '/relatorios', icon: 'fa-chart-line' },
    { label: 'Reservas', path: '/reservas', icon: 'fa-clipboard-check' },
  ],
  diretor: [
    { label: 'Visão Geral', path: '/dashboard', icon: 'fa-chart-pie' },
    { label: 'Minhas Salas', path: '/salas', icon: 'fa-door-open' },
  ],
  aluno: [
    { label: 'Reservar', path: '/reservas', icon: 'fa-calendar-plus' },
  ],
  user: [
    { label: 'Reservar', path: '/reservas', icon: 'fa-calendar-plus' },
  ],
};

export function Sidebar(): React.JSX.Element {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const roleKey: UserRole = (user?.role?.toLowerCase() as UserRole) ?? 'aluno';
  const currentMenu: MenuItem[] = MENUS[roleKey] ?? MENUS.aluno;

  const isActive = (path: string): string =>
    location.pathname === path ? 'nav-item active' : 'nav-item';

  const handleLogout = (): void => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <aside className="sidebar">
      <Link to="/perfil" className="sidebar-header" style={{ textDecoration: 'none' }}>
        <img src={logoBranco} alt="SENAI" className="header-logo-img" />
        <div className="header-separator"></div>
        <div className="header-text">
          <span>Reserva de</span>
          <span>Espaços</span>
        </div>
      </Link>

      <nav className="sidebar-nav">
        {currentMenu.map((item, index) => (
          <Link to={item.path} className={isActive(item.path)} key={index}>
            <div className="nav-item-left">
              <i className={`fa-solid ${item.icon}`} style={{ width: '20px', textAlign: 'center' }}></i>
              {item.label}
            </div>
            {item.badge && <span className="menu-badge">{item.badge}</span>}
          </Link>
        ))}
      </nav>

      <div className="sidebar-bottom-section">
        <div className="separator-line"></div>

        <Link to="/perfil" className={isActive('/perfil')}>
          <div className="nav-item-left">
            <i className="fa-regular fa-calendar-check" style={{ width: '20px', textAlign: 'center' }}></i>
            Minhas Reservas
          </div>
          <span className="menu-badge" style={{ backgroundColor: '#EF4910' }}>2</span>
        </Link>

        {/* Avatar clicável → /perfil */}
        <div className="sidebar-footer">
          <Link to="/perfil" className="user-info-row" style={{ textDecoration: 'none' }}>
            <div className="avatar-circle" title="Ver perfil">
              {roleKey.substring(0, 2).toUpperCase()}
            </div>
            <div className="user-details">
              <strong className="user-name">{user?.nome ?? 'Usuário'}</strong>
              <span className="user-email">{user?.email ?? `${roleKey}@senai.br`}</span>
              <span className="user-unit">SENAI Campinas</span>
            </div>
          </Link>

          <button onClick={handleLogout} className="logout-btn">
            <i className="fa-solid fa-arrow-right-from-bracket"></i>
            Sair
          </button>
        </div>
      </div>
    </aside>
  );
}