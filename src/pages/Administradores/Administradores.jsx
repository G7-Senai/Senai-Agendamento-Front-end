import { Sidebar } from '../../components/Sidebar';
import './Administradores.css';

export function Administradores() {
  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="content-area">
        
        {/* Cabeçalho da Página */}
        <header className="page-header">
            <h1>Gestão de Administradores</h1>
            <p>Gerencie os perfis ADMIN de cada unidade</p>
        </header>

        {/* Card Principal */}
        <section className="main-card">
            
            <div className="card-header-row">
                <div>
                    <h2>Gestão de Administradores</h2>
                    <p className="subtitle">Gerencie os perfis ADMIN de cada unidade</p>
                </div>
                <button className="btn-primary">
                    <i className="fa-solid fa-plus"></i> Novo Admin
                </button>
            </div>

            {/* Barra de Busca */}
            <div className="search-bar-full">
                <i className="fa-solid fa-magnifying-glass"></i>
                <input type="text" placeholder="Buscar por nome, email ou unidade..." />
            </div>

            {/* Tabela */}
            <div className="table-responsive">
                <table className="custom-table">
                    <thead>
                        <tr>
                            <th>NOME</th>
                            <th>EMAIL</th>
                            <th>UNIDADE</th>
                            <th>PERFIL</th>
                            <th>STATUS</th>
                            <th>ÚLTIMO ACESSO</th>
                            <th style={{ textAlign: 'right' }}>AÇÕES</th>
                        </tr>
                    </thead>
                    <tbody>
                        {/* Item 1 */}
                        <tr>
                            <td>
                                <div className="user-cell">
                                    <div className="avatar-small blue-bg">CS</div>
                                    <strong>Carlos Silva</strong>
                                </div>
                            </td>
                            <td className="text-muted">carlos.silva@senai.br</td>
                            <td className="text-muted">SENAI - São Paulo</td>
                            <td><span className="badge badge-admin">ADMIN</span></td>
                            <td><span className="badge badge-active">Ativo</span></td>
                            <td className="text-muted">13/01/2026 14:30</td>
                            <td className="actions-cell">
                                <i className="fa-solid fa-pencil" title="Editar"></i>
                                <i className="fa-regular fa-trash-can" title="Excluir"></i>
                            </td>
                        </tr>

                        {/* Item 2 */}
                        <tr>
                            <td>
                                <div className="user-cell">
                                    <div className="avatar-small blue-bg">MS</div>
                                    <strong>Marina Santos</strong>
                                </div>
                            </td>
                            <td className="text-muted">marina.santos@senai.br</td>
                            <td className="text-muted">SENAI - Rio de Janeiro</td>
                            <td><span className="badge badge-admin">ADMIN</span></td>
                            <td><span className="badge badge-active">Ativo</span></td>
                            <td className="text-muted">13/01/2026 12:15</td>
                            <td className="actions-cell">
                                <i className="fa-solid fa-pencil"></i>
                                <i className="fa-regular fa-trash-can"></i>
                            </td>
                        </tr>

                        {/* Item 3 */}
                        <tr>
                            <td>
                                <div className="user-cell">
                                    <div className="avatar-small blue-bg">RO</div>
                                    <strong>Roberto Oliveira</strong>
                                </div>
                            </td>
                            <td className="text-muted">roberto.oliveira@sesi.br</td>
                            <td className="text-muted">SESI - São Paulo</td>
                            <td><span className="badge badge-admin">ADMIN</span></td>
                            <td><span className="badge badge-active">Ativo</span></td>
                            <td className="text-muted">12/01/2026 18:45</td>
                            <td className="actions-cell">
                                <i className="fa-solid fa-pencil"></i>
                                <i className="fa-regular fa-trash-can"></i>
                            </td>
                        </tr>

                        {/* Item 4 */}
                        <tr>
                            <td>
                                <div className="user-cell">
                                    <div className="avatar-small blue-bg">AC</div>
                                    <strong>Ana Costa</strong>
                                </div>
                            </td>
                            <td className="text-muted">ana.costa@senai.br</td>
                            <td className="text-muted">SENAI - Minas Gerais</td>
                            <td><span className="badge badge-admin">ADMIN</span></td>
                            <td><span className="badge badge-inactive">Inativo</span></td>
                            <td className="text-muted">10/01/2026 09:20</td>
                            <td className="actions-cell">
                                <i className="fa-solid fa-pencil"></i>
                                <i className="fa-regular fa-trash-can"></i>
                            </td>
                        </tr>

                        {/* Item 5 */}
                        <tr>
                            <td>
                                <div className="user-cell">
                                    <div className="avatar-small blue-bg">PM</div>
                                    <strong>Paulo Mendes</strong>
                                </div>
                            </td>
                            <td className="text-muted">paulo.mendes@sesi.br</td>
                            <td className="text-muted">SESI - Rio de Janeiro</td>
                            <td><span className="badge badge-admin">ADMIN</span></td>
                            <td><span className="badge badge-active">Ativo</span></td>
                            <td className="text-muted">13/01/2026 11:05</td>
                            <td className="actions-cell">
                                <i className="fa-solid fa-pencil"></i>
                                <i className="fa-regular fa-trash-can"></i>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div className="card-footer-info">
                Exibindo 5 de 5 administradores
            </div>

        </section>
      </main>
    </div>
  );
}