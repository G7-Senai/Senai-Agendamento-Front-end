import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Sidebar } from '../../components/Sidebar';
import './MinhasReservas.css';

// ─── Types ────────────────────────────────────────────────────────────────────

type BookingStatus = 'APROVADO' | 'PENDENTE' | 'NEGADO' | 'CANCELADO';

interface MyBooking {
  id: string;
  spaceName: string;
  unitName: string;
  date: string;        // ISO date: "YYYY-MM-DD"
  timeStart: string;   // "HH:MM"
  timeEnd: string;     // "HH:MM"
  purpose: string;
  status: BookingStatus;
  pin?: string;
}

type TabKey = 'proximas' | 'pendentes' | 'historico';

const PAGE_SIZE = 8;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getToken(): string {
  return localStorage.getItem('accessToken') ?? '';
}

function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' });
}

function formatDateFull(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
}

function isFuture(iso: string): boolean {
  const [year, month, day] = iso.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return d >= today;
}

function statusLabel(status: BookingStatus): string {
  const map: Record<BookingStatus, string> = {
    APROVADO: 'Aprovada',
    PENDENTE: 'Pendente',
    NEGADO: 'Negada',
    CANCELADO: 'Cancelada',
  };
  return map[status] ?? status;
}

function mapApiBooking(b: any): MyBooking {
  const pad = (n: number) => String(n).padStart(2, '0');
  const startAt = b.start_at ? new Date(b.start_at) : null;
  const endAt = b.end_at ? new Date(b.end_at) : null;
  const toDate = (d: Date | null) =>
    d ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : '';
  const toTime = (d: Date | null) =>
    d ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : '';
  return {
    id: b.id,
    spaceName: b.space?.name ?? 'Sala desconhecida',
    unitName: b.space?.unit?.name ?? 'Unidade desconhecida',
    date: toDate(startAt),
    timeStart: toTime(startAt),
    timeEnd: toTime(endAt),
    purpose: b.title ?? 'Sem finalidade informada',
    status: b.status ?? 'PENDENTE',
    pin: b.access_pin != null ? String(b.access_pin) : undefined,
  };
}

// ─── Componente de Card ───────────────────────────────────────────────────────

interface CardReservaProps {
  booking: MyBooking;
  onCancel: (id: string) => void;
}

const CardReserva: React.FC<CardReservaProps> = ({ booking, onCancel }) => {
  const [expanded, setExpanded] = useState(false);
  const canCancel =
    isFuture(booking.date) && (booking.status === 'APROVADO' || booking.status === 'PENDENTE');

  const pinDigits = booking.pin ? booking.pin.split('') : [];

  return (
    <div className={`mr-card ${expanded ? 'expanded' : ''}`}>
      {/* Cabeçalho do card */}
      <div className="mr-card-header" onClick={() => setExpanded(e => !e)}>
        <div className="mr-card-main">
          <p className="mr-card-purpose">{booking.spaceName}</p>
          {booking.purpose && booking.purpose !== 'Sem finalidade informada' && (
            <p className="mr-card-room">{booking.purpose}</p>
          )}
          <div className="mr-card-meta">
            <span className="mr-meta-item">
              <i className="fa-solid fa-location-dot" />
              {booking.unitName}
            </span>
            <span className="mr-meta-item">
              <i className="fa-regular fa-clock" />
              {booking.timeStart} - {booking.timeEnd}
            </span>
          </div>
        </div>

        <div className="mr-card-right">
          <span className="mr-card-date">{formatDate(booking.date)}</span>
          <span className="mr-card-time">{booking.timeStart} - {booking.timeEnd}</span>
          <span className={`mr-status-badge mr-status-${booking.status.toLowerCase()}`}>
            {statusLabel(booking.status)}
          </span>
          <i className={`fa-solid fa-chevron-${expanded ? 'up' : 'down'} mr-chevron`} />
        </div>
      </div>

      {/* Detalhes expandidos */}
      {expanded && (
        <div className="mr-card-details">
          <div className="mr-details-info">
            <div className="mr-detail-row">
              <span className="mr-detail-label">Data</span>
              <span className="mr-detail-value">{formatDateFull(booking.date)}</span>
            </div>
            <div className="mr-detail-row">
              <span className="mr-detail-label">Horário</span>
              <span className="mr-detail-value">{booking.timeStart} - {booking.timeEnd}</span>
            </div>
            <div className="mr-detail-row">
              <span className="mr-detail-label">Sala</span>
              <span className="mr-detail-value">{booking.spaceName}</span>
            </div>
            <div className="mr-detail-row">
              <span className="mr-detail-label">Unidade</span>
              <span className="mr-detail-value">{booking.unitName}</span>
            </div>
            <div className="mr-detail-row">
              <span className="mr-detail-label">Finalidade</span>
              <span className="mr-detail-value">{booking.purpose}</span>
            </div>
            <div className="mr-detail-row">
              <span className="mr-detail-label">Status</span>
              <span className={`mr-status-badge mr-status-${booking.status.toLowerCase()}`}>
                {statusLabel(booking.status)}
              </span>
            </div>
          </div>

          {/* PIN de Acesso */}
          {booking.status === 'APROVADO' && booking.pin && (
            <div className="mr-pin-section">
              <p className="mr-pin-label">PIN de Acesso</p>
              <div className="mr-pin-digits">
                {pinDigits.map((digit, i) => (
                  <span key={i} className="mr-pin-digit">{digit}</span>
                ))}
              </div>
            </div>
          )}

          {/* Botão Cancelar */}
          {canCancel && (
            <button className="mr-btn-cancel" onClick={() => onCancel(booking.id)}>
              <i className="fa-solid fa-xmark" /> Cancelar Reserva
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Componente Principal ─────────────────────────────────────────────────────

export function MinhasReservas(): React.JSX.Element {
  const [allBookings, setAllBookings] = useState<MyBooking[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<TabKey>('proximas');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [filterDate, setFilterDate] = useState('');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [cancelConfirm, setCancelConfirm] = useState<string | null>(null); // booking id
  const [cancelling, setCancelling] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const toastRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function showToast(msg: string, type: 'success' | 'error' = 'success') {
    if (toastRef.current) clearTimeout(toastRef.current);
    setToast({ msg, type });
    toastRef.current = setTimeout(() => setToast(null), 3500);
  }

  useEffect(() => () => { if (toastRef.current) clearTimeout(toastRef.current); }, []);

  const fetchBookings = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const headers = { Authorization: `Bearer ${getToken()}` };

      const [bookingsRes, spacesRes] = await Promise.all([
        fetch('/api/space-bookings/all', { cache: 'no-store', headers }),
        fetch('/api/spaces/all?limit=200', { cache: 'no-store', headers }),
      ]);

      if (!bookingsRes.ok) throw new Error(`Erro ${bookingsRes.status}`);
      const bookingsData = await bookingsRes.json();
      const list: any[] = Array.isArray(bookingsData) ? bookingsData : bookingsData.data ?? [];

      // Build space lookup map (spaces now include unit)
      const spaceMap = new Map<string, any>();
      if (spacesRes.ok) {
        const spacesData = await spacesRes.json();
        const spaces: any[] = Array.isArray(spacesData) ? spacesData : spacesData.data ?? [];
        for (const s of spaces) spaceMap.set(s.id, s);
      }

      // Enrich bookings with space/unit data
      const enriched = list.map((b: any) => {
        if (!b.space && b.space_id && spaceMap.has(b.space_id)) {
          b.space = spaceMap.get(b.space_id);
        }
        return b;
      });

      setAllBookings(enriched.map(mapApiBooking));
    } catch (e) {
      setError((e as Error).message ?? 'Erro ao carregar reservas.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  // ── Filtros por aba ────────────────────────────────────────────────────────

  function filterByTab(b: MyBooking): boolean {
    if (activeTab === 'proximas')
      return isFuture(b.date) && b.status === 'APROVADO';
    if (activeTab === 'pendentes')
      return b.status === 'PENDENTE';
    // historico: apenas passadas
    return !isFuture(b.date);
  }

  function filterByControls(b: MyBooking): boolean {
    if (filterStatus && b.status !== filterStatus) return false;
    if (filterDate && b.date !== filterDate) return false;
    return true;
  }

  const displayed = allBookings.filter(b => filterByTab(b) && filterByControls(b));

  const totalPages = Math.max(1, Math.ceil(displayed.length / PAGE_SIZE));
  const paginatedDisplayed = displayed.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // Reset page on tab or filter change
  useEffect(() => { setCurrentPage(1); }, [activeTab, filterStatus, filterDate]);

  const countProximas = allBookings.filter(b => isFuture(b.date) && b.status === 'APROVADO').length;
  const countPendentes = allBookings.filter(b => b.status === 'PENDENTE').length;
  const countHistorico = allBookings.filter(b => !isFuture(b.date)).length;

  // ── Cancelar ───────────────────────────────────────────────────────────────

  async function submitCancel() {
    if (!cancelConfirm) return;
    setCancelling(true);
    try {
      const res = await fetch(`/api/space-bookings/${cancelConfirm}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ status: 'CANCELADO' }),
      });
      if (!res.ok) throw new Error('Falha ao cancelar reserva.');
      setAllBookings(prev =>
        prev.map(b => b.id === cancelConfirm ? { ...b, status: 'CANCELADO' } : b)
      );
      showToast('Reserva cancelada com sucesso.');
    } catch (e) {
      showToast((e as Error).message ?? 'Erro ao cancelar.', 'error');
    } finally {
      setCancelling(false);
      setCancelConfirm(null);
    }
  }

  // ── Renderização ──────────────────────────────────────────────────────────

  return (
    <div className="mr-layout">
      <Sidebar />
      <main className="mr-main">
        {/* Toast */}
        {toast && (
          <div className={`mr-toast mr-toast-${toast.type}`}>{toast.msg}</div>
        )}

        {/* Modal de confirmação de cancelamento */}
        {cancelConfirm && (
          <div className="mr-modal-overlay" onClick={() => setCancelConfirm(null)}>
            <div className="mr-modal" onClick={e => e.stopPropagation()}>
              <div className="mr-modal-header">
                <h3>Cancelar Reserva</h3>
                <button className="mr-modal-close" onClick={() => setCancelConfirm(null)}>✕</button>
              </div>
              <div className="mr-modal-body">
                <p>Tem certeza que deseja cancelar esta reserva?</p>
                <p className="mr-modal-hint">Esta ação não pode ser desfeita.</p>
              </div>
              <div className="mr-modal-footer">
                <button className="mr-modal-btn-secondary" onClick={() => setCancelConfirm(null)}>
                  Voltar
                </button>
                <button className="mr-modal-btn-danger" onClick={submitCancel} disabled={cancelling}>
                  {cancelling
                    ? <><i className="fa-solid fa-spinner fa-spin" /> Cancelando...</>
                    : <><i className="fa-solid fa-xmark" /> Confirmar Cancelamento</>}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Cabeçalho */}
        <div className="mr-header">
          <h1 className="mr-title">Minhas Reservas</h1>
          <p className="mr-subtitle">Gerencie suas solicitações de reserva</p>
        </div>

        <div className="mr-container">
          {/* Abas */}
          <div className="mr-tabs">
            <button
              className={`mr-tab ${activeTab === 'proximas' ? 'active' : ''}`}
              onClick={() => setActiveTab('proximas')}
            >
              Próximas
              <span className="mr-tab-badge">{countProximas}</span>
            </button>
            <button
              className={`mr-tab ${activeTab === 'pendentes' ? 'active' : ''}`}
              onClick={() => setActiveTab('pendentes')}
            >
              Pendentes
              <span className="mr-tab-badge mr-tab-badge-yellow">{countPendentes}</span>
            </button>
            <button
              className={`mr-tab ${activeTab === 'historico' ? 'active' : ''}`}
              onClick={() => setActiveTab('historico')}
            >
              Histórico
              <span className="mr-tab-badge">{countHistorico}</span>
            </button>
          </div>

          {/* Filtros */}
          <div className="mr-filters">
            <div className="mr-filter-group">
              <label>Status</label>
              <select
                className="mr-filter-input"
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
              >
                <option value="">Todos</option>
                <option value="APROVADO">Aprovada</option>
                <option value="PENDENTE">Pendente</option>
                <option value="NEGADO">Negada</option>
                <option value="CANCELADO">Cancelada</option>
              </select>
            </div>
            <div className="mr-filter-group">
              <label>Data</label>
              <input
                type="date"
                className="mr-filter-input"
                value={filterDate}
                onChange={e => setFilterDate(e.target.value)}
              />
            </div>
            {(filterStatus || filterDate) && (
              <button className="mr-filter-clear" onClick={() => { setFilterStatus(''); setFilterDate(''); }}>
                <i className="fa-solid fa-xmark" /> Limpar
              </button>
            )}
          </div>

          {/* Lista */}
          {isLoading ? (
            <div className="mr-feedback">
              <i className="fa-solid fa-spinner fa-spin" /> Carregando reservas...
            </div>
          ) : error ? (
            <div className="mr-feedback error">
              <i className="fa-solid fa-circle-exclamation" /> {error}
            </div>
          ) : displayed.length === 0 ? (
            <div className="mr-empty">
              <i className="fa-regular fa-calendar-xmark" />
              <p>Nenhuma reserva encontrada.</p>
            </div>
          ) : (
            <div className="mr-list">
              {paginatedDisplayed.map(b => (
                <CardReserva
                  key={b.id}
                  booking={b}
                  onCancel={id => setCancelConfirm(id)}
                />
              ))}
            </div>
          )}

        </div>

        {/* Paginação — abaixo do container */}
        <div className="mr-pagination">
          <button
            className="mr-page-btn"
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            Anterior
          </button>
          <span className="mr-page-info">Página {currentPage} de {totalPages}</span>
          <button
            className="mr-page-btn"
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
          >
            Próxima
          </button>
        </div>
      </main>
    </div>
  );
}