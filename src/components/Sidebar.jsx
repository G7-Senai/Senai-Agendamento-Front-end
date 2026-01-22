import { Link, useLocation } from 'react-router-dom';
import './Sidebar.css';

const MENUS = {
  admin: [
    { label: 'Dashboard', path: '/dashboard', icon: 'fa-border-all' },
    { label: 'Unidades', path: '/unidades', icon: 'fa-building' },
    { label: 'Salas', path: '/salas', icon: 'fa-door-open' },
    { label: 'Usuários', path: '/usuarios', icon: 'fa-users' },
    { label: 'Administradores', path: '/administradores', icon: 'fa-user-shield' },
    { label: 'Dispositivos', path: '/dispositivos', icon: 'fa-desktop' },
    { label: 'Feriados', path: '/feriados', icon: 'fa-calendar' },
    { label: 'Relatórios', path: '/relatorios', icon: 'fa-chart-line' },
    { label: 'Logs de Auditoria', path: '/logs', icon: 'fa-shield-halved' },
  ],
  diretor: [
    { label: 'Visão Geral', path: '/dashboard', icon: 'fa-chart-pie' },
    { label: 'Minhas Salas', path: '/salas', icon: 'fa-door-open' },
    { label: 'Professores', path: '/usuarios', icon: 'fa-users' },
    { label: 'Relatórios', path: '/relatorios', icon: 'fa-chart-line' },
  ],
  aluno: [
    { label: 'Início', path: '/dashboard', icon: 'fa-house' },
    { label: 'Reservar', path: '/reservas', icon: 'fa-calendar-plus' },
    { label: 'Histórico', path: '/historico', icon: 'fa-clock-rotate-left' },
  ]
};

export function Sidebar() {
  const location = useLocation();
  const userRole = localStorage.getItem('userRole') || 'admin'; 
  const currentMenu = MENUS[userRole] || MENUS.aluno;
  const isActive = (path) => location.pathname === path ? 'nav-item active' : 'nav-item';

  return (
    <aside className="sidebar">
      
      <div className="sidebar-header">
        
        {/* LOGO SENAI OFICIAL (CSS TRICK) */}
        <div className="logo-senai-official">
            SENA<span className="logo-char-i">i</span>
        </div>

        {/* Separador */}
        <div className="header-separator"></div>

        {/* Texto ao lado igual a FOTO 2 */}
        <div className="sidebar-system-text">
            <span className="system-title">SISTEMA</span>
            <span className="system-subtitle">Gestão Integrada</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {currentMenu.map((item, index) => (
          <Link to={item.path} className={isActive(item.path)} key={index}>
            <i className={`fa-solid ${item.icon}`} style={{ width: '20px', textAlign: 'center' }}></i> 
            {item.label}
          </Link>
        ))}
      </nav>
      
      <div className="sidebar-footer">
          <div className="user-info">
              <div className="avatar-circle">
                  {userRole.substring(0, 2).toUpperCase()}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <strong style={{ fontSize: '13px' }}>Usuário Logado</strong>
                  <span style={{ fontSize: '11px', opacity: 0.7 }}>{userRole}@senai.br</span>
              </div>
          </div>
      </div>
    </aside>
  );
}