import { useState, useEffect, useCallback } from 'react';

// ─── Tipos ────────────────────────────────────────────────────────────────────

export interface DashboardKpis {
  salas_em_uso: number;
  total_salas: number;
  agendamentos_hoje: number;
  agendamentos_pendentes: number;
  dispositivos_offline: number;
  total_dispositivos: number;
  acessos_negados: number;
}

export interface ChartDataPoint {
  name: string;
  salas: number;
}

export interface ChartFooterStats {
  media_semanal: number;
  pico: number;
  taxa_ocupacao: number;
}

export interface DashboardData {
  kpis: DashboardKpis;
  ocupacao_semanal: ChartDataPoint[];
  footer_stats: ChartFooterStats;
}

export interface UseDashboardReturn {
  data: DashboardData | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

// ─── Mock (fallback enquanto o backend não está pronto) ───────────────────────

const MOCK_DATA: DashboardData = {
  kpis: {
    salas_em_uso: 12,
    total_salas: 28,
    agendamentos_hoje: 24,
    agendamentos_pendentes: 8,
    dispositivos_offline: 3,
    total_dispositivos: 45,
    acessos_negados: 7,
  },
  ocupacao_semanal: [
    { name: 'Segunda', salas: 18 },
    { name: 'Terça',   salas: 22 },
    { name: 'Quarta',  salas: 20 },
    { name: 'Quinta',  salas: 25 },
    { name: 'Sexta',   salas: 19 },
    { name: 'Sábado',  salas: 8  },
    { name: 'Domingo', salas: 3  },
  ],
  footer_stats: {
    media_semanal: 16.4,
    pico: 25,
    taxa_ocupacao: 58,
  },
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useDashboard(unidade: string): UseDashboardReturn {
  const [data, setData]       = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError]     = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (unidade && unidade !== 'Todas as Unidades') {
        params.set('unidade', unidade);
      }

      const response = await fetch(`/api/analytics/dashboard?${params.toString()}`);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const json: DashboardData = await response.json();
      setData(json);
    } catch {
      // Endpoint ainda não existe — usa mock silenciosamente em dev
      if (process.env.NODE_ENV === 'development') {
        setData(MOCK_DATA);
      } else {
        setError('Não foi possível carregar os dados do dashboard.');
        setData(MOCK_DATA); // mostra dados mesmo em prod enquanto há erro
      }
    } finally {
      setLoading(false);
    }
  }, [unidade]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}