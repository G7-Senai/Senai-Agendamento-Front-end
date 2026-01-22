import { Sidebar } from '../../components/Sidebar';
import './Feriados.css';

export function Feriados() {
  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="content-area">
        
        {/* Cabeçalho */}
        <header className="page-header">
            <h1>Gestão de Feriados</h1>
            <p>Cadastre e gerencie os feriados do sistema</p>
        </header>

        {/* CARD 1: CADASTRO */}
        <section className="form-card">
            <div className="card-title-row">
                <div className="icon-circle-small">
                    <i className="fa-solid fa-plus"></i>
                </div>
                <div>
                    <h3>Cadastrar Feriado</h3>
                    <p>Adicione datas de feriados ao sistema</p>
                </div>
            </div>

            <form className="feriado-form">
                <div className="form-grid">
                    <div className="form-group name-group">
                        <label>Nome do Feriado *</label>
                        <input type="text" placeholder="Ex: Natal" className="custom-input" />
                    </div>
                    
                    <div className="form-group small-group">
                        <label>Dia *</label>
                        <input type="number" placeholder="DD" className="custom-input" />
                    </div>
                    
                    <div className="form-group small-group">
                        <label>Mês *</label>
                        <input type="number" placeholder="MM" className="custom-input" />
                    </div>
                    
                    <div className="form-group small-group">
                        <label>Ano *</label>
                        <input type="number" placeholder="AAAA" className="custom-input" />
                    </div>

                    <div className="form-group btn-group">
                        <button type="button" className="btn-add">
                            <i className="fa-solid fa-plus"></i> Adicionar Feriado
                        </button>
                    </div>
                </div>
            </form>
        </section>

        {/* CARD 2: LISTAGEM */}
        <section className="list-card">
            <div className="card-header-row">
                <div>
                    <h3>Feriados Cadastrados</h3>
                    <p>Lista de todos os feriados do sistema</p>
                </div>
                <span className="count-badge">5 feriados</span>
            </div>

            <div className="search-bar-full">
                <i className="fa-solid fa-magnifying-glass"></i>
                <input type="text" placeholder="Buscar por nome ou data..." />
            </div>

            <div className="table-responsive">
                <table className="custom-table">
                    <thead>
                        <tr>
                            <th style={{width: '200px'}}>DATA</th>
                            <th>NOME DO FERIADO</th>
                            <th style={{textAlign: 'right'}}>AÇÕES</th>
                        </tr>
                    </thead>
                    <tbody>
                        {/* Item 1 */}
                        <tr>
                            <td>
                                <div className="date-cell">
                                    <div className="icon-date"><i className="fa-regular fa-calendar"></i></div>
                                    <strong>01/01/2026</strong>
                                </div>
                            </td>
                            <td>Ano Novo</td>
                            <td className="actions-cell">
                                <i className="fa-regular fa-trash-can"></i>
                            </td>
                        </tr>
                        {/* Item 2 */}
                        <tr>
                            <td>
                                <div className="date-cell">
                                    <div className="icon-date"><i className="fa-regular fa-calendar"></i></div>
                                    <strong>24/02/2026</strong>
                                </div>
                            </td>
                            <td>Carnaval</td>
                            <td className="actions-cell">
                                <i className="fa-regular fa-trash-can"></i>
                            </td>
                        </tr>
                        {/* Item 3 */}
                        <tr>
                            <td>
                                <div className="date-cell">
                                    <div className="icon-date"><i className="fa-regular fa-calendar"></i></div>
                                    <strong>03/04/2026</strong>
                                </div>
                            </td>
                            <td>Sexta-feira Santa</td>
                            <td className="actions-cell">
                                <i className="fa-regular fa-trash-can"></i>
                            </td>
                        </tr>
                        {/* Item 4 */}
                        <tr>
                            <td>
                                <div className="date-cell">
                                    <div className="icon-date"><i className="fa-regular fa-calendar"></i></div>
                                    <strong>21/04/2026</strong>
                                </div>
                            </td>
                            <td>Tiradentes</td>
                            <td className="actions-cell">
                                <i className="fa-regular fa-trash-can"></i>
                            </td>
                        </tr>
                        {/* Item 5 */}
                        <tr>
                            <td>
                                <div className="date-cell">
                                    <div className="icon-date"><i className="fa-regular fa-calendar"></i></div>
                                    <strong>01/05/2026</strong>
                                </div>
                            </td>
                            <td>Dia do Trabalho</td>
                            <td className="actions-cell">
                                <i className="fa-regular fa-trash-can"></i>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
             <div className="card-footer-info">
                Exibindo 5 de 5 feriados
            </div>
        </section>

      </main>
    </div>
  );
}