import React, { useState } from 'react';
import { Sidebar } from '../../components/Sidebar';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';
import { useDashboard } from './useDashboard';
import './Dashboard.css';

const unidades: string[] = [
  'SENAI Campinas',
  'SENAI São Paulo',
  'SENAI Jundiaí',
  'SENAI Sorocaba',
  'SENAI Santos',
];

export function Dashboard(): React.JSX.Element {
  const [selectedUnit, setSelectedUnit] = useState<string>('Todas as Unidades');
  const { data, loading, error } = useDashboard(selectedUnit);

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="content-area">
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

        {/* Banner de erro — aparece só se a API falhar em produção */}
        {error && (
          <div className="error-banner">
            {error}
          </div>
        )}

        {/* KPIs */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon-box blue">
              <i className="fa-regular fa-building"></i>
            </div>
            <span className="stat-label">Salas em Uso</span>
            <div className="stat-value">
              {loading
                ? <h2 className="stat-skeleton">--</h2>
                : <><h2>{data?.kpis.salas_em_uso}</h2><span className="stat-total">/ {data?.kpis.total_salas}</span></>
              }
            </div>
            <p className="stat-helper text-blue">+3 desde ontem</p>
          </div>

          <div className="stat-card">
            <div className="stat-icon-box green">
              <i className="fa-regular fa-calendar-check"></i>
            </div>
            <span className="stat-label">Agendamentos para Hoje</span>
            <div className="stat-value">
              {loading
                ? <h2 className="stat-skeleton">--</h2>
                : <h2>{data?.kpis.agendamentos_hoje}</h2>
              }
            </div>
            <p className="stat-helper">
              {loading ? '...' : `${data?.kpis.agendamentos_pendentes} pendentes`}
            </p>
          </div>

          <div className="stat-card">
            <div className="stat-icon-box orange">
              <i className="fa-solid fa-wifi" style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', width: '100%', height: '2px', background: 'white', top: '50%', transform: 'rotate(45deg)' }}></div>
              </i>
            </div>
            <span className="stat-label">Dispositivos Offline</span>
            <div className="stat-value">
              {loading
                ? <h2 className="stat-skeleton">--</h2>
                : <><h2>{data?.kpis.dispositivos_offline}</h2><span className="stat-total">/ {data?.kpis.total_dispositivos}</span></>
              }
            </div>
            <p className="stat-helper">Verificar conexão</p>
          </div>

          <div className="stat-card">
            <div className="stat-icon-box red">
              <i className="fa-solid fa-shield-halved"></i>
            </div>
            <span className="stat-label">Tentativas de Acesso Negado</span>
            <div className="stat-value">
              {loading
                ? <h2 className="stat-skeleton">--</h2>
                : <h2>{data?.kpis.acessos_negados}</h2>
              }
            </div>
            <p className="stat-helper">Últimas 24h</p>
          </div>
        </div>

        {/* Gráfico */}
        <section className="chart-section">
          <div className="chart-header">
            <h3>Ocupação de Salas</h3>
            <p>Média de salas ocupadas por dia da semana</p>
          </div>

          <div className="chart-container" style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <LineChart
                data={data?.ocupacao_semanal ?? []}
                margin={{ top: 20, right: 30, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#6B7280', fontSize: 12 }}
                  dy={10}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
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
              <strong className="text-blue">
                {loading ? '--' : data?.footer_stats.media_semanal.toFixed(1)}
              </strong>
            </div>
            <div className="footer-stat">
              <span>Pico</span>
              <strong className="text-green">
                {loading ? '--' : data?.footer_stats.pico}
              </strong>
            </div>
            <div className="footer-stat">
              <span>Taxa de Ocupação</span>
              <strong className="text-orange">
                {loading ? '--' : `${data?.footer_stats.taxa_ocupacao}%`}
              </strong>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}