import { Sidebar } from '../../components/Sidebar';
import "./Unidades.css";

export function Unidades() {
  // Simulação de permissão (depois virá do login real)
  const userRole = 'admin'; 
  const canCreate = userRole === 'admin';

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="content-area">
        <header className="page-header">
            <h1>Gestão de Unidades</h1>
            <p>Listagem de todas as unidades SENAI/SESI</p>
        </header>

        <section className="main-card">
            <div className="card-header-row">
                <div>
                    <h2>Unidades Cadastradas</h2>
                </div>
                
                {/* RENDERIZAÇÃO CONDICIONAL: Botão só aparece se for Admin */}
                {canCreate && (
                    <button className="btn-primary">
                        <i className="fa-solid fa-plus"></i> Nova Unidade
                    </button>
                )}
            </div>

            <div className="search-bar-full">
                <i className="fa-solid fa-magnifying-glass"></i>
                <input type="text" placeholder="Buscar unidade..." />
            </div>

            {/* TABELA DE UNIDADES (Código idêntico ao anterior) */}
            <div className="table-responsive">
                <table className="custom-table">
                    <thead>
                        <tr>
                            <th>UNIDADE</th>
                            <th>LOCAL</th>
                            <th>TIPO</th>
                            <th>STATUS</th>
                            <th style={{ textAlign: 'right' }}>AÇÕES</th>
                        </tr>
                    </thead>
                    <tbody>
                         <tr>
                            <td>
                                <div className="unit-name-cell">
                                    <div className="icon-square blue"><i className="fa-regular fa-building"></i></div>
                                    <strong>SENAI - São Paulo</strong>
                                </div>
                            </td>
                            <td className="text-muted">São Paulo, SP</td>
                            <td><span className="badge badge-senai">SENAI</span></td>
                            <td><span className="badge badge-active">Ativo</span></td>
                            <td className="actions-cell">
                                <i className="fa-solid fa-pencil"></i>
                                {canCreate && <i className="fa-regular fa-trash-can"></i>} 
                            </td>
                        </tr>
                        {/* ... outros itens ... */}
                    </tbody>
                </table>
            </div>
        </section>
      </main>
    </div>
  );
}