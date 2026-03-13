import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext'; // Importamos o nosso Guarda-Costas aqui!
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
    { label: 'Dispositivos', path: '/dispositivos', icon: 'fa-mobile-screen' },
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
  ],
  user: [ // Adicionado por segurança caso o back-end retorne "USER" em vez de "ALUNO"
    { label: 'Início', path: '/dashboard', icon: 'fa-house' },
    { label: 'Reservar', path: '/reservas', icon: 'fa-calendar-plus' },
  ]
};

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // 1. Aqui pegamos o usuário real validado pela API
  const { user, logout } = useAuth(); 

  // 2. Normalizamos a role (garante que "SUPERADMIN" vire "superadmin" para achar no objeto MENUS)
  const roleKey = user?.role?.toLowerCase() || 'aluno'; 
  const currentMenu = MENUS[roleKey] || MENUS.aluno;
  
  const isActive = (path) => location.pathname === path ? 'nav-item active' : 'nav-item';

  // 3. A função de Sair agora usa o AuthContext para limpar tudo com segurança
  const handleLogout = () => {
    logout(); 
    navigate('/login', { replace: true });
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

      {/* MENU PRINCIPAL */}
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

          {/* Rodapé do Usuário */}
          <div className="sidebar-footer">
              <div className="user-info-row">
                <div className="avatar-circle">
                    {/* Pega as duas primeiras letras da Role ou do Nome se tiver */}
                    {roleKey.substring(0, 2).toUpperCase()}
                </div>
                <div className="user-details">
                    {/* Se a API devolver o nome, ele aparece aqui. Se não, fica "Usuário" */}
                    <strong className="user-name">{user?.nome || 'Usuário'}</strong>
                    <span className="user-email">{user?.email || `${roleKey}@senai.br`}</span>
                    <span className="user-unit">SENAI Campinas</span>
                </div>
              </div>

              {/* Botão SAIR atualizado */}
              <button onClick={handleLogout} className="logout-btn">
                  <i className="fa-solid fa-arrow-right-from-bracket"></i>
                  Sair
              </button>
          </div>

      </div>
    </aside>
  );
}