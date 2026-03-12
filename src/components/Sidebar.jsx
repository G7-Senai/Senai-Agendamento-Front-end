import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom'; // Adicionei useNavigate
import './Sidebar.css';
import logoBranco from '../assets/senai-logo-branco.png';

const MENUS = {
  superadmin: [
    { label: 'Dashboard', path: '/dashboard', icon: 'fa-border-all' },
    { label: 'Unidades', path: '/unidades', icon: 'fa-building' },
    { label: 'Administradores', path: '/administradores', icon: 'fa-user-shield' },
    { label: 'Usuários', path: '/usuarios', icon: 'fa-users' },
    { label: 'Salas', path: '/salas', icon: 'fa-door-open' },
    { label: 'Dispositivos', path: '/dispositivos', icon: 'fa-mobile-screen' },
    { label: 'Reservas', path: '/aprovacoes', icon: 'fa-clipboard-check', badge: 3 },
    { label: 'Feriados', path: '/feriados', icon: 'fa-calendar' },
    { label: 'Relatórios', path: '/relatorios', icon: 'fa-chart-line' },
  ],
  admin: [
    { label: 'Dashboard', path: '/dashboard', icon: 'fa-border-all' },
    { label: 'Usuários', path: '/usuarios', icon: 'fa-users' },
    { label: 'Salas', path: '/salas', icon: 'fa-door-open' },
    { label: 'Dispositivos', path: '/dispositivos', icon: 'fa-mobile-screen' }, // Ajustei icone
    { label: 'Reservas', path: '/aprovacoes', icon: 'fa-clipboard-check', badge: 3 },
    { label: 'Feriados', path: '/feriados', icon: 'fa-calendar' },
    { label: 'Relatórios', path: '/relatorios', icon: 'fa-chart-line' },
  ],
  diretor: [
    { label: 'Visão Geral', path: '/dashboard', icon: 'fa-chart-pie' },
    { label: 'Minhas Salas', path: '/salas', icon: 'fa-door-open' },
  ],
  aluno: [
    { label: 'Início', path: '/dashboard', icon: 'fa-house' },
    { label: 'Reservar', path: '/reservas', icon: 'fa-calendar-plus' },
  ]
};

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate(); // Hook para navegação
  
  const userRole = localStorage.getItem('userRole') || 'aluno'; 
  const currentMenu = MENUS[userRole] || MENUS.aluno;
  
  const isActive = (path) => location.pathname === path ? 'nav-item active' : 'nav-item';

  // Função de Sair
  const handleLogout = () => {
    localStorage.removeItem('userRole'); // Limpa o login
    localStorage.removeItem('accessToken');
    navigate('/login'); // Manda para tela de login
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

      {/* MENU PRINCIPAL (Rola se tiver muitos itens) */}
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
          
          {/* Link Separado: Minhas Reservas */}
          <div className="separator-line"></div>
          
          <Link to="/minhas-reservas" className={isActive('/minhas-reservas')}>
            <div className="nav-item-left">
                <i className="fa-regular fa-calendar-check" style={{ width: '20px', textAlign: 'center' }}></i> 
                Minhas Reservas
            </div>
            <span className="menu-badge" style={{backgroundColor: '#EF4910'}}>2</span>
          </Link>

          {/* Rodapé do Usuário + Botão Sair */}
          <div className="sidebar-footer">
              
              <div className="user-info-row">
                <div className="avatar-circle">
                    {userRole.substring(0, 2).toUpperCase()}
                </div>
                <div className="user-details">
                    <strong className="user-name">Carlos Silva</strong>
                    <span className="user-email">{userRole}@senai.br</span>
                    <span className="user-unit">SENAI Campinas</span>
                </div>
              </div>

              {/* Botão SAIR */}
              <button onClick={handleLogout} className="logout-btn">
                  <i className="fa-solid fa-arrow-right-from-bracket"></i>
                  Sair
              </button>
          </div>

      </div>
    </aside>
  );
}