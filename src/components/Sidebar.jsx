import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext'; // Importando o contexto
import './Sidebar.css';
import logoBranco from '../assets/senai-logo-branco.png';

// Ajustando as chaves para baterem com as roles da User Story: SUPERADMIN, ADMIN, USER
const MENUS = {
  SUPERADMIN: [
    { label: 'Dashboard', path: '/dashboard', icon: 'fa-border-all' },
    { label: 'Unidades', path: '/unidades', icon: 'fa-building' },
    { label: 'Administradores', path: '/administradores', icon: 'fa-user-shield' },
    { label: 'Usuários', path: '/usuarios', icon: 'fa-users' },
    { label: 'Salas', path: '/salas', icon: 'fa-door-open' },
    { label: 'Dispositivos', path: '/dispositivos', icon: 'fa-mobile-screen' },
    { label: 'Feriados', path: '/feriados', icon: 'fa-calendar' },
    { label: 'Relatórios', path: '/relatorios', icon: 'fa-chart-line' },
    { label: 'Logs do Sistema', path: '/logs', icon: 'fa-terminal' },
  ],
  ADMIN: [
    { label: 'Dashboard', path: '/dashboard', icon: 'fa-border-all' },
    { label: 'Usuários', path: '/usuarios', icon: 'fa-users' },
    { label: 'Salas', path: '/salas', icon: 'fa-door-open' },
    { label: 'Dispositivos', path: '/dispositivos', icon: 'fa-mobile-screen' },
    { label: 'Reservas', path: '/aprovacoes', icon: 'fa-clipboard-check', badge: 3 },
    { label: 'Feriados', path: '/feriados', icon: 'fa-calendar' },
  ],
  USER: [
    { label: 'Reservar', path: '/reservas', icon: 'fa-calendar-plus' },
  ]
};

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth(); // Usando os dados do contexto global

  // Pega a role do usuário logado ou assume USER por segurança
  const userRole = user?.role || 'USER'; 
  const currentMenu = MENUS[userRole] || MENUS.USER;
  
  const isActive = (path) => location.pathname === path ? 'nav-item active' : 'nav-item';

  const handleLogout = () => {
    logout(); // Usa a função de sair do contexto (limpa localStorage e estado)
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      
      {/* CABEÇALHO */}
      <div className="sidebar-header">
        <img src={logoBranco} alt="SENAI" className="header-logo-img" />
        <div className="header-separator"></div>
        <div className="header-text">
            <span>Reserva de</span>
            <span>Espaços</span>
        </div>
      </div>

      {/* MENU PRINCIPAL DINÂMICO */}
      <nav className="sidebar-nav">
        {currentMenu.map((item, index) => (
          <Link to={item.path} className={isActive(item.path)} key={index}>
            <div className="nav-item-left">
                <i className={`fa-solid ${item.icon}`} style={{ width: '20px', textAlign: 'center' }}></i> 
                {item.label}
            </div>
            {item.badge && (
                <span className="menu-badge">{item.badge}</span>
            )}
          </Link>
        ))}
      </nav>
      
      {/* SEÇÃO INFERIOR FIXA */}
      <div className="sidebar-bottom-section">
          <div className="separator-line"></div>
          
          <Link to="/minhas-reservas" className={isActive('/minhas-reservas')}>
            <div className="nav-item-left">
                <i className="fa-regular fa-calendar-check" style={{ width: '20px', textAlign: 'center' }}></i> 
                Minhas Reservas
            </div>
            <span className="menu-badge" style={{backgroundColor: '#EF4910'}}>2</span>
          </Link>

          {/* Rodapé Dinâmico */}
          <div className="sidebar-footer">
              <div className="user-info-row">
                <div className="avatar-circle">
                    {user?.nome ? user.nome.substring(0, 2).toUpperCase() : 'US'}
                </div>
                <div className="user-details">
                    <strong className="user-name">{user?.nome || 'Usuário'}</strong>
                    <span className="user-email">{userRole.toLowerCase()}@senai.br</span>
                    <span className="user-unit">SENAI Maceió</span>
                </div>
              </div>

              <button onClick={handleLogout} className="logout-btn">
                  <i className="fa-solid fa-arrow-right-from-bracket"></i>
                  Sair
              </button>
          </div>
      </div>
    </aside>
  );
}