import { useState } from 'react';
import { Sidebar } from '../../components/Sidebar';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import './Dashboard.css';

export function Dashboard() {
  const [selectedUnit, setSelectedUnit] = useState('Todas as Unidades');

  // Dados Mockados para o Gráfico (Dias da Semana)
  const data = [
    { name: 'Segunda', salas: 18 },
    { name: 'Terça', salas: 22 },
    { name: 'Quarta', salas: 20 },
    { name: 'Quinta', salas: 25 }, // Pico
    { name: 'Sexta', salas: 19 },
    { name: 'Sábado', salas: 8 },
    { name: 'Domingo', salas: 3 },
  ];

  // Lista de Unidades para o Filtro
  const unidades = [
    "SENAI Campinas",
    "SENAI São Paulo",
    "SENAI Jundiaí",
    "SENAI Sorocaba",
    "SENAI Santos"
  ];

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="content-area">
        
        {/* CABEÇALHO DO DASHBOARD */}
        <header className="dashboard-header">
            <div className="header-titles">
                <h1>Dashboard</h1>
                <p>Visão geral do sistema BRISA</p>
            </div>
            
            <div className="header-filter">
                <label>Filtrar por Unidade</label>
                <select 
                    value={selectedUnit} 
                    onChange={(e) => setSelectedUnit(e.target.value)}
                    className="unit-select"
                >
                    <option>Todas as Unidades</option>
                    {unidades.map((uni, index) => (
                        <option key={index} value={uni}>{uni}</option>
                    ))}
                </select>
            </div>
        </header>

        {/* CARDS DE ESTATÍSTICAS (GRID DE 4) */}
        <div className="stats-grid">
            
            {/* Card 1: Salas em Uso */}
            <div className="stat-card">
                <div className="stat-icon-box blue">
                    <i className="fa-regular fa-building"></i>
                </div>
                <span className="stat-label">Salas em Uso</span>
                <div className="stat-value">
                    <h2>12</h2> <span className="stat-total">/ 28</span>
                </div>
                <p className="stat-helper text-blue">+3 desde ontem</p>
            </div>

            {/* Card 2: Agendamentos */}
            <div className="stat-card">
                <div className="stat-icon-box green">
                    <i className="fa-regular fa-calendar-check"></i>
                </div>
                <span className="stat-label">Agendamentos para Hoje</span>
                <div className="stat-value">
                    <h2>24</h2>
                </div>
                <p className="stat-helper">8 pendentes</p>
            </div>

            {/* Card 3: Dispositivos Offline */}
            <div className="stat-card">
                <div className="stat-icon-box orange">
                    <i className="fa-solid fa-wifi" style={{ position: 'relative' }}>
                         <div style={{position:'absolute', width:'100%', height:'2px', background:'white', top:'50%', transform:'rotate(45deg)'}}></div>
                    </i>
                </div>
                <span className="stat-label">Dispositivos Offline</span>
                <div className="stat-value">
                    <h2>3</h2> <span className="stat-total">/ 45</span>
                </div>
                <p className="stat-helper">Verificar conexão</p>
            </div>

            {/* Card 4: Acesso Negado */}
            <div className="stat-card">
                <div className="stat-icon-box red">
                    <i className="fa-solid fa-shield-halved"></i>
                </div>
                <span className="stat-label">Tentativas de Acesso Negado</span>
                <div className="stat-value">
                    <h2>7</h2>
                </div>
                <p className="stat-helper">Últimas 24h</p>
            </div>
        </div>

        {/* GRÁFICO DE OCUPAÇÃO */}
        <section className="chart-section">
            <div className="chart-header">
                <h3>Ocupação de Salas</h3>
                <p>Média de salas ocupadas por dia da semana</p>
            </div>

            <div className="chart-container" style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                    <LineChart data={data} margin={{ top: 20, right: 30, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                        <XAxis 
                            dataKey="name" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{fill: '#6B7280', fontSize: 12}} 
                            dy={10}
                        />
                        <YAxis 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{fill: '#6B7280', fontSize: 12}} 
                        />
                        <Tooltip 
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                        />
                        <Line 
                            type="monotone" 
                            dataKey="salas" 
                            stroke="#00458E" 
                            strokeWidth={3} 
                            dot={{ r: 4, fill: '#00458E', strokeWidth: 2, stroke: '#fff' }} 
                            activeDot={{ r: 6 }} 
                        />
                    </LineChart>
                </ResponsiveContainer>
                
                <div className="chart-legend-label">
                    <span className="dot-legend"></span> Salas Ocupadas
                </div>
            </div>

            <div className="chart-footer-stats">
                <div className="footer-stat">
                    <span>Média Semanal</span>
                    <strong className="text-blue">16.4</strong>
                </div>
                <div className="footer-stat">
                    <span>Pico</span>
                    <strong className="text-green">25</strong>
                </div>
                <div className="footer-stat">
                    <span>Taxa de Ocupação</span>
                    <strong className="text-orange">58%</strong>
                </div>
            </div>
        </section>

      </main>
    </div>
  );
}