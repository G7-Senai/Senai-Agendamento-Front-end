import React, { useState } from 'react';
import { Sidebar } from '../../components/Sidebar'; 
import './Relatorios.css';

export function Relatorios() {
  const [activeTab, setActiveTab] = useState('metricas');

  // Dados Fictícios dos Logs (Baseado na sua foto)
  const logsData = [
    { id: 1, time: '2026-02-15 14:02:15', user: 'Carlos Andrade', cpf: '234.567.890-11', device: 'Sistema Web', room: 'Sala 04', method: 'PIN', result: 'Sucesso', desc: 'Solicitação de Reserva - Pendente', status: 'success' },
    { id: 2, time: '2024-01-13 08:15:32', user: 'Carlos Silva', cpf: '123.456.789-00', device: 'DEV-001-FAC', room: 'Lab. Automação Industrial', method: 'Facial', result: 'Sucesso', desc: '', status: 'success' },
    { id: 3, time: '2024-01-13 08:18:45', user: 'Ana Paula Santos', cpf: '987.654.321-00', device: 'DEV-002-FAC', room: 'Sala de Soldagem', method: 'Facial', result: 'Sucesso', desc: '', status: 'success' },
    { id: 4, time: '2024-01-13 08:22:10', user: 'Desconhecido', cpf: 'N/A', device: 'DEV-001-FAC', room: 'Lab. Automação Industrial', method: 'Facial', result: 'Negado', desc: 'Face não reconhecida', status: 'error' },
    { id: 5, time: '2024-01-13 08:25:03', user: 'Pedro Oliveira', cpf: '456.789.123-00', device: 'DEV-003-FAC', room: 'Oficina de Mecânica', method: 'PIN', result: 'Sucesso', desc: '', status: 'success' },
    { id: 6, time: '2024-01-13 08:30:18', user: 'Maria Fernandes', cpf: '321.654.987-00', device: 'DEV-004-FAC', room: 'Lab. de Informática', method: 'Facial', result: 'Negado', desc: 'Biometria não cadastrada', status: 'error' },
    { id: 7, time: '2024-01-13 08:35:42', user: 'João Costa', cpf: '654.321.987-00', device: 'DEV-005-FAC', room: 'Sala de Usinagem CNC', method: 'PIN', result: 'Sucesso', desc: '', status: 'success' },
    { id: 8, time: '2024-01-13 08:40:27', user: 'Roberto Lima', cpf: '789.123.456-00', device: 'DEV-002-FAC', room: 'Sala de Soldagem', method: 'PIN', result: 'Negado', desc: 'PIN incorreto', status: 'error' },
    { id: 9, time: '2024-01-13 08:50:12', user: 'Fernando Alves', cpf: '258.369.147-00', device: 'DEV-003-FAC', room: 'Oficina de Mecânica', method: 'Facial', result: 'Sucesso', desc: '', status: 'success' },
    { id: 10, time: '2024-01-13 08:55:38', user: 'Desconhecido', cpf: 'N/A', device: 'DEV-004-FAC', room: 'Lab. de Informática', method: 'Facial', result: 'Negado', desc: 'Múltiplas faces detectadas', status: 'error' },
    { id: 11, time: '2024-01-13 09:02:15', user: 'Patricia Rodrigues', cpf: '369.147.258-00', device: 'DEV-005-FAC', room: 'Sala de Usinagem CNC', method: 'PIN', result: 'Sucesso', desc: '', status: 'success' },
    { id: 12, time: '2024-01-13 09:08:44', user: 'Marcos Pereira', cpf: '159.753.486-00', device: 'DEV-002-FAC', room: 'Sala de Soldagem', method: 'Facial', result: 'Negado', desc: 'Horário não autorizado', status: 'error' },
  ];

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="content-area">
        
        {/* CABEÇALHO */}
        <div className="page-header">
           <div className="header-title">
             <h1>Relatórios e Métricas</h1>
             <p>Análise detalhada de uso e logs de acesso</p>
           </div>
        </div>

        {/* ABAS */}
        <div className="tabs-container">
            <button 
                className={`tab-btn ${activeTab === 'metricas' ? 'active' : ''}`}
                onClick={() => setActiveTab('metricas')}
            >
                <i className="fa-solid fa-chart-line"></i> Métricas e Gráficos
            </button>
            <button 
                className={`tab-btn ${activeTab === 'logs' ? 'active' : ''}`}
                onClick={() => setActiveTab('logs')}
            >
                <i className="fa-solid fa-shield-halved"></i> Logs de Acesso e Auditoria
            </button>
        </div>

        {/* --- CONTEÚDO CONDICIONAL --- */}
        {activeTab === 'metricas' ? (
            
            // CONTEÚDO DA ABA MÉTRICAS (Igual ao anterior)
            <>
                <div className="filters-bar">
                    <div className="filter-group">
                        <label>Data Início</label>
                        <input type="date" className="filter-input" defaultValue="2024-01-01" />
                    </div>
                    <div className="filter-group">
                        <label>Data Fim</label>
                        <input type="date" className="filter-input" defaultValue="2024-01-13" />
                    </div>
                    <div className="filter-group" style={{flex: 2}}>
                        <label>Unidade</label>
                        <select className="filter-input">
                            <option>Todas as Unidades</option>
                            <option>SENAI São Paulo</option>
                            <option>SENAI Campinas</option>
                        </select>
                    </div>
                </div>

                {/* Cards KPI */}
                <div className="kpi-grid">
                    <div className="kpi-card">
                        <div className="kpi-icon"><i className="fa-regular fa-clock"></i></div>
                        <div className="kpi-trend trend-up"><i className="fa-solid fa-arrow-trend-up"></i> +8%</div>
                        <div className="kpi-label">Tempo Médio de Uso das Salas</div>
                        <div className="kpi-value">3.2 <span>horas</span></div>
                        <div className="kpi-subtext">Por reserva no período selecionado</div>
                    </div>
                    <div className="kpi-card">
                        <div className="kpi-icon"><i className="fa-solid fa-ban"></i></div>
                        <div className="kpi-trend trend-down"><i className="fa-solid fa-arrow-trend-up"></i> +2.3%</div>
                        <div className="kpi-label">Taxa de Cancelamento de Reservas</div>
                        <div className="kpi-value">12.5 <span>%</span></div>
                        <div className="kpi-subtext">156 de 1247 reservas</div>
                    </div>
                    <div className="kpi-card">
                        <div className="kpi-icon"><i className="fa-solid fa-chart-column"></i></div>
                        <div className="kpi-trend trend-up"><i className="fa-solid fa-arrow-trend-up"></i> +5.7%</div>
                        <div className="kpi-label">Taxa de Ocupação Média</div>
                        <div className="kpi-value">68.3 <span>%</span></div>
                        <div className="kpi-subtext">Baseado em 1091 reservas concluídas</div>
                    </div>
                </div>

                {/* Resumo */}
                <div className="summary-grid">
                    <div className="summary-card">
                        <div className="summary-label">Total de Reservas</div>
                        <div className="summary-number">1247</div>
                    </div>
                    <div className="summary-card">
                        <div className="summary-label">Concluídas</div>
                        <div className="summary-number text-green">1091</div>
                    </div>
                    <div className="summary-card">
                        <div className="summary-label">Canceladas</div>
                        <div className="summary-number text-red">156</div>
                    </div>
                    <div className="summary-card">
                        <div className="summary-label">Taxa de Sucesso</div>
                        <div className="summary-number text-blue">87.5%</div>
                    </div>
                </div>

                {/* Gráficos */}
                <div className="charts-row">
                    <div className="chart-card">
                        <div className="chart-header">
                            <div className="chart-title">
                                <h3>Comparativo de Uso por Sala</h3>
                                <p>Total de horas utilizadas e número de reservas</p>
                            </div>
                            <div className="chart-legend">
                                <div className="legend-item"><span className="dot bg-dark-blue"></span> Horas Utilizadas</div>
                                <div className="legend-item"><span className="dot bg-light-blue"></span> Nº de Reservas</div>
                            </div>
                        </div>

                        <div className="bar-chart-container">
                            {[
                                { label: 'Lab. Automação', h1: '70%', h2: '30%', v1: 235, v2: 67 },
                                { label: 'Sala Soldagem', h1: '50%', h2: '20%', v1: 180, v2: 45 },
                                { label: 'Of. Mecânica', h1: '85%', h2: '35%', v1: 298, v2: 82 },
                                { label: 'Lab. Informática', h1: '95%', h2: '40%', v1: 342, v2: 107 },
                                { label: 'Usinagem CNC', h1: '60%', h2: '25%', v1: 190, v2: 55 },
                                { label: 'Auditório', h1: '40%', h2: '15%', v1: 124, v2: 32 },
                            ].map((item, index) => (
                                <div className="bar-group" key={index}>
                                    <div className="custom-tooltip">
                                        <strong>{item.label}</strong>
                                        <div className="tooltip-row"><span className="dot-mini bg-dark-blue"></span> Horas: <b>{item.v1}</b></div>
                                        <div className="tooltip-row"><span className="dot-mini bg-light-blue"></span> Reservas: <b>{item.v2}</b></div>
                                    </div>
                                    <div className="bars-wrapper">
                                        <div className="bar bg-dark-blue" style={{ height: item.h1 }}></div>
                                        <div className="bar bg-light-blue" style={{ height: item.h2 }}></div>
                                    </div>
                                    <div className="x-axis-label">{item.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="chart-card">
                        <div className="chart-header">
                            <div className="chart-title">
                                <h3>Histórico de Ocupação</h3>
                                <p>Taxa de ocupação semanal (%)</p>
                            </div>
                        </div>
                        <div className="bar-chart-container">
                            {[
                                { label: 'Sem 1', val: '65%' },
                                { label: 'Sem 2', val: '72%' },
                                { label: 'Sem 3', val: '68%' },
                                { label: 'Sem 4', val: '78%' },
                                { label: 'Sem 5', val: '71%' },
                                { label: 'Sem 6', val: '75%' },
                            ].map((item, index) => (
                                <div className="bar-group" key={index} style={{width: '12%'}}>
                                    <div className="custom-tooltip">
                                        <strong>{item.label}</strong>
                                        <div className="tooltip-row"><span className="dot-mini bg-green"></span> Ocupação: <b>{item.val}</b></div>
                                    </div>
                                    <div className="bars-wrapper" style={{background: '#F3F4F6', borderRadius: '4px 4px 0 0'}}>
                                        <div className="bar bg-green" style={{ height: item.val, width: '100%', borderRadius: '4px 4px 0 0' }}></div>
                                    </div>
                                    <div className="x-axis-label">{item.label}</div>
                                </div>
                            ))}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px', textAlign: 'center' }}>
                            <div><small className="text-gray-500">Média</small><div className="font-bold text-blue-900">71.5%</div></div>
                            <div><small className="text-gray-500">Pico</small><div className="font-bold text-green-600">78%</div></div>
                            <div><small className="text-gray-500">Mínima</small><div className="font-bold text-red-500">65%</div></div>
                        </div>
                    </div>
                </div>
            </>

        ) : (
            
            // --- CONTEÚDO DA ABA LOGS (Novo!) ---
            <div className="logs-container">
                
                {/* Cabeçalho da Seção */}
                <div className="section-header-row">
                    <div>
                        <h2>Logs de Acesso e Auditoria</h2>
                        <p>Registro completo de todas as tentativas de acesso</p>
                    </div>
                    <button className="btn-export btn-pdf">
                        <i className="fa-solid fa-download"></i> Exportar CSV
                    </button>
                </div>

                {/* Cards de Resumo dos Logs */}
                <div className="summary-grid">
                    <div className="summary-card log-card">
                        <div className="log-icon bg-blue-100 text-blue"><i className="fa-regular fa-file-lines"></i></div>
                        <div>
                            <div className="summary-label">Total de Registros</div>
                            <div className="summary-number">13</div>
                        </div>
                    </div>
                    <div className="summary-card log-card">
                        <div className="log-icon bg-green-100 text-green"><i className="fa-regular fa-circle-check"></i></div>
                        <div>
                            <div className="summary-label">Acessos Bem-sucedidos</div>
                            <div className="summary-number text-green">8</div>
                        </div>
                    </div>
                    <div className="summary-card log-card">
                        <div className="log-icon bg-red-100 text-red"><i className="fa-regular fa-circle-xmark"></i></div>
                        <div>
                            <div className="summary-label">Acessos Negados</div>
                            <div className="summary-number text-red">5</div>
                        </div>
                    </div>
                    <div className="summary-card log-card">
                        <div className="log-icon bg-purple-100 text-purple"><i className="fa-solid fa-triangle-exclamation"></i></div>
                        <div>
                            <div className="summary-label">Taxa de Sucesso</div>
                            <div className="summary-number" style={{color: '#9333EA'}}>61.5%</div>
                        </div>
                    </div>
                </div>

                {/* Filtros Específicos de Logs */}
                <div className="filters-bar">
                    <div className="filter-group">
                        <label>Data Início</label>
                        <input type="date" className="filter-input" defaultValue="2024-01-13" />
                    </div>
                    <div className="filter-group">
                        <label>Data Fim</label>
                        <input type="date" className="filter-input" defaultValue="2024-01-13" />
                    </div>
                    <div className="filter-group" style={{flex: 2}}>
                        <label>Buscar por CPF</label>
                        <div className="search-input-wrapper">
                             <i className="fa-solid fa-magnifying-glass"></i>
                             <input type="text" placeholder="000.000.000-00" className="filter-input" style={{paddingLeft: '35px'}} />
                        </div>
                    </div>
                    <div className="filter-group">
                        <label>Filtro Rápido</label>
                        <button className="filter-toggle-btn">
                            <i className="fa-regular fa-circle-xmark"></i> Apenas Falhas
                        </button>
                    </div>
                </div>

                {/* Tabela de Logs */}
                <div className="table-card">
                    <div className="table-responsive">
                        <table className="custom-table logs-table">
                            <thead>
                                <tr>
                                    <th>TIMESTAMP</th>
                                    <th>NOME DO USUÁRIO</th>
                                    <th>CPF</th>
                                    <th>ID DO DISPOSITIVO</th>
                                    <th>SALA</th>
                                    <th>MÉTODO DE ENTRADA</th>
                                    <th>RESULTADO</th>
                                </tr>
                            </thead>
                            <tbody>
                                {logsData.map((log) => (
                                    <tr key={log.id} className={log.status === 'error' ? 'row-error' : ''}>
                                        <td>
                                            <i className="fa-regular fa-calendar" style={{marginRight: 6, color: '#9CA3AF'}}></i>
                                            {log.time}
                                        </td>
                                        <td>
                                            <i className="fa-regular fa-user" style={{marginRight: 6, color: '#9CA3AF'}}></i>
                                            {log.user}
                                        </td>
                                        <td>{log.cpf}</td>
                                        <td><i className="fa-solid fa-mobile-screen" style={{marginRight: 6, color: '#9CA3AF'}}></i> {log.device}</td>
                                        <td><i className="fa-regular fa-building" style={{marginRight: 6, color: '#9CA3AF'}}></i> {log.room}</td>
                                        <td>
                                            <span className={`method-badge ${log.method === 'PIN' ? 'method-pin' : 'method-facial'}`}>
                                                {log.method === 'PIN' ? 'PIN' : 'Reconhecimento Facial'}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="result-cell">
                                                <span className={`status-badge ${log.status === 'success' ? 'badge-success' : 'badge-error'}`}>
                                                    <i className={`fa-solid ${log.status === 'success' ? 'fa-check' : 'fa-xmark'}`}></i>
                                                    {log.result}
                                                </span>
                                                {log.desc && <span className="error-desc">{log.desc}</span>}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {/* Footer da Tabela */}
                    <div className="table-footer">
                        <span>Exibindo 13 registros</span>
                        <span>8 sucessos | 5 falhas</span>
                    </div>
                </div>

            </div>
        )}

      </main>
    </div>
  );
}