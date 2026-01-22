import { Sidebar } from '../../components/Sidebar';
import './Dashboard.css'; // Copie o CSS do DashboardSuper que fizemos antes para cá

export function Dashboard() {
  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="content-area">
        <header className="top-header">
            <div>
                <h1>Dashboard</h1>
                <p>Visão geral do sistema</p>
            </div>
            {/* Exemplo: Seletor de Unidade (Pode aparecer só para Admin) */}
            <div className="header-actions">
                <div className="unit-badge">
                   Todas as Unidades <i className="fa-solid fa-chevron-down"></i>
                </div>
            </div>
        </header>

        {/* CARDS (Conteúdo fictício igual ao print) */}
        <div className="stats-grid">
            <div className="stat-card">
                <div className="icon-box blue"><i className="fa-regular fa-building"></i></div>
                <div className="stat-info">
                    <span>Unidades Ativas</span>
                    <h3>24</h3>
                    <small className="positive">+3 este mês</small>
                </div>
            </div>
            <div className="stat-card">
                <div className="icon-box purple"><i className="fa-solid fa-users"></i></div>
                <div className="stat-info">
                    <span>Usuários</span>
                    <h3>1.847</h3>
                    <small className="positive">+127 novos</small>
                </div>
            </div>
            <div className="stat-card">
                <div className="icon-box orange"><i className="fa-solid fa-triangle-exclamation"></i></div>
                <div className="stat-info">
                    <span>Alertas</span>
                    <h3>5</h3>
                    <small className="critical">2 críticos</small>
                </div>
            </div>
            <div className="stat-card">
                <div className="icon-box green"><i className="fa-solid fa-chart-pie"></i></div>
                <div className="stat-info">
                    <span>Ocupação</span>
                    <h3>68%</h3>
                    <small className="neutral">Estável</small>
                </div>
            </div>
        </div>

        {/* TABELA DE ADMINS RECENTES */}
        <section className="table-section">
            <div className="section-header">
                <h2>Administradores Recentes</h2>
            </div>
            
            {/* ... (Cole aqui a tabela de administradores que fizemos anteriormente) ... */}
            <div className="custom-table-container">
               <table className="custom-table">
                  <thead>
                      <tr>
                          <th>NOME</th>
                          <th>EMAIL</th>
                          <th>STATUS</th>
                          <th>AÇÕES</th>
                      </tr>
                  </thead>
                  <tbody>
                      <tr>
                          <td><strong>Carlos Silva</strong></td>
                          <td className="text-muted">carlos@senai.br</td>
                          <td><span className="badge-green">Ativo</span></td>
                          <td className="actions-cell"><i className="fa-solid fa-pencil"></i></td>
                      </tr>
                  </tbody>
               </table>
            </div>
        </section>

      </main>
    </div>
  );
}