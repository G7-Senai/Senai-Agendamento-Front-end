import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Sidebar.css';
import logoBranco from '../assets/senai-logo-branco.png';
import type { MenuItem, UserRole } from '../types';

export function Sidebar(): React.JSX.Element {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [approvalsCount, setApprovalsCount] = useState<number>(0);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);

  const roleKey: UserRole = (user?.role?.toLowerCase() as UserRole) ?? 'aluno';
  const token = localStorage.getItem('accessToken');

  // Buscar número de aprovações pendentes
  useEffect(() => {
    const fetchApprovalsCount = async (): Promise<void> => {
      try {
        if (!token || (roleKey !== 'admin' && roleKey !== 'superadmin')) {
          setApprovalsCount(0);
          return;
        }

        const response = await fetch('/api/space-bookings/all', {
          cache: 'no-store',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          const bookings: any[] = Array.isArray(data) ? data : data.data ?? [];
          const pendingCount = bookings.filter((b: any) => b.status === 'PENDENTE').length;
          setApprovalsCount(pendingCount);
        }
      } catch (error) {
        console.error('Erro ao buscar contagem de aprovações:', error);
      }
    };

    fetchApprovalsCount();

    // Recarregar a cada 30 segundos
    const interval = setInterval(fetchApprovalsCount, 30000);
    return () => clearInterval(interval);
  }, [token, roleKey]);

  const MENUS: Record<string, MenuItem[]> = {
    superadmin: [
      { label: 'Dashboard', path: '/dashboard', icon: 'fa-border-all' },
      { label: 'Unidades', path: '/unidades', icon: 'fa-building' },
      { label: 'Administradores', path: '/administradores', icon: 'fa-user-shield' },
      { label: 'Usuários', path: '/usuarios', icon: 'fa-users' },
      { label: 'Salas', path: '/salas', icon: 'fa-door-open' },
      { label: 'Dispositivos', path: '/dispositivos', icon: 'fa-mobile-screen' },
      { label: 'Aprovações', path: '/aprovacoes', icon: 'fa-clipboard-check', badge: approvalsCount || undefined },
      { label: 'Feriados', path: '/feriados', icon: 'fa-calendar' },
      { label: 'Relatórios', path: '/relatorios', icon: 'fa-chart-line' },
    ],
    admin: [
      { label: 'Dashboard', path: '/dashboard', icon: 'fa-border-all' },
      { label: 'Usuários', path: '/usuarios', icon: 'fa-users' },
      { label: 'Salas', path: '/salas', icon: 'fa-door-open' },
      { label: 'Dispositivos', path: '/dispositivos', icon: 'fa-mobile-screen' },
      { label: 'Aprovações', path: '/aprovacoes', icon: 'fa-clipboard-check', badge: approvalsCount || undefined },
      { label: 'Feriados', path: '/feriados', icon: 'fa-calendar' },
      { label: 'Relatórios', path: '/relatorios', icon: 'fa-chart-line' },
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

  const currentMenu: MenuItem[] = MENUS[roleKey] ?? MENUS.aluno;

  const isActive = (path: string): string =>
    location.pathname === path ? 'nav-item active' : 'nav-item';

  const handleLogout = (): void => {
    logout();
    navigate('/login', { replace: true });
  };

  const closeSidebar = (): void => setSidebarOpen(false);

  return (
    <>
      <button
        className="sidebar-toggle"
        onClick={() => setSidebarOpen((prev) => !prev)}
        aria-label="Menu"
      >
        <i className={`fa-solid ${sidebarOpen ? 'fa-xmark' : 'fa-bars'}`}></i>
      </button>

      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={closeSidebar}></div>
      )}

      <aside className={`sidebar ${sidebarOpen ? 'sidebar--open' : ''}`}>
        <Link to="/perfil" className="sidebar-header" style={{ textDecoration: 'none' }} onClick={closeSidebar}>
          <img src={logoBranco} alt="SENAI" className="header-logo-img" />
          <div className="header-separator"></div>
          <div className="header-text">
            <span>Reserva de</span>
            <span>Espaços</span>
          </div>
        </Link>

        <nav className="sidebar-nav">
          {currentMenu.map((item, index) => (
            <Link to={item.path} className={isActive(item.path)} key={index} onClick={closeSidebar}>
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

          <Link to="/minhas-reservas" className={isActive('/minhas-reservas')} onClick={closeSidebar}>
            <div className="nav-item-left">
              <i className="fa-regular fa-calendar-check" style={{ width: '20px', textAlign: 'center' }}></i>
              Minhas Reservas
            </div>
          </Link>

          <div className="sidebar-footer">
            <Link to="/perfil" className="user-info-row" style={{ textDecoration: 'none' }} onClick={closeSidebar}>
              <div className="avatar-circle" title="Ver perfil">
                {roleKey.substring(0, 2).toUpperCase()}
              </div>
              <div className="user-details">
                <strong className="user-name">{user?.nome ?? 'Usuário'}</strong>
                <span className="user-email">{user?.email ?? `${roleKey}@senai.br`}</span>
                <span className="user-unit">{user?.adminUnits?.[0]?.name ?? ''}</span>
              </div>
            </Link>

            <button onClick={handleLogout} className="logout-btn">
              <i className="fa-solid fa-arrow-right-from-bracket"></i>
              Sair
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
