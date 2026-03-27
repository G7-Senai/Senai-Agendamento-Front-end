import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Sidebar } from '../../components/Sidebar';
import './DetalheReserva.css';

// ─── Types ────────────────────────────────────────────────────────────────────

type BookingStatus = 'APROVADO' | 'PENDENTE' | 'NEGADO' | 'CANCELADO';

interface BookingDetail {
  id: string;
  spaceName: string;
  unitName: string;
  date: string;
  timeStart: string;
  timeEnd: string;
  purpose: string;
  status: BookingStatus;
  statusReason?: string;
  pin?: string;
  userName: string;
  userEmail: string;
  createdAt: string;
}

interface Toast {
  msg: string;
  type: 'success' | 'error';
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getToken(): string {
  return localStorage.getItem('accessToken') ?? '';
}

function decodeRole(): string {
  try {
    const token = getToken();
    if (!token) return '';
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return (payload.role ?? '').toLowerCase();
  } catch {
    return '';
  }
}

function decodeUserId(): string {
  try {
    const token = getToken();
    if (!token) return '';
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.id ?? '';
  } catch {
    return '';
  }
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function mapApiBooking(b: any): BookingDetail {
  const startAt = b.start_at ? new Date(b.start_at) : null;
  const endAt   = b.end_at   ? new Date(b.end_at)   : null;

  const toDate = (d: Date | null) =>
    d ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : '';
  const toTime = (d: Date | null) =>
    d ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : '';

  return {
    id: b.id,
    spaceName:    b.space?.name              ?? 'Sala desconhecida',
    unitName:     b.space?.unit?.name        ?? 'Unidade desconhecida',
    date:         toDate(startAt),
    timeStart:    toTime(startAt),
    timeEnd:      toTime(endAt),
    purpose:      b.title                   ?? 'Sem finalidade informada',
    status:       b.status                  ?? 'PENDENTE',
    statusReason: b.status_reason           ?? undefined,
    pin:          b.access_pin != null ? String(b.access_pin) : undefined,
    userName:     b.user?.name              ?? 'Usuário desconhecido',
    userEmail:    b.user?.email             ?? '',
    createdAt:    b.created_at              ?? '',
  };
}

function formatDateFull(iso: string): string {
  if (!iso) return '—';
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('pt-BR', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
  });
}

function formatDateTime(iso: string): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

const STATUS_LABEL: Record<BookingStatus, string> = {
  APROVADO:  'Aprovada',
  PENDENTE:  'Pendente',
  NEGADO:    'Negada',
  CANCELADO: 'Cancelada',
};

// ─── Componente Principal ─────────────────────────────────────────────────────

export function DetalheReserva(): React.JSX.Element {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const role   = decodeRole();
  const userId = decodeUserId();
  const isAdmin      = role === 'admin' || role === 'superadmin';

  const [booking,   setBooking]   = useState<BookingDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error,     setError]     = useState('');
  const [toast,     setToast]     = useState<Toast | null>(null);

  // Modal estados
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal,  setShowRejectModal]  = useState(false);
  const [showCancelModal,  setShowCancelModal]  = useState(false);
  const [rejectReason,     setRejectReason]     = useState('');
  const [isSubmitting,     setIsSubmitting]     = useState(false);

  const toastRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function showToast(msg: string, type: 'success' | 'error' = 'success') {
    if (toastRef.current) clearTimeout(toastRef.current);
    setToast({ msg, type });
    toastRef.current = setTimeout(() => setToast(null), 3500);
  }

  useEffect(() => () => { if (toastRef.current) clearTimeout(toastRef.current); }, []);

  // ── Fetch booking ─────────────────────────────────────────────────────────

  const fetchBooking = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/space-bookings/${id}`, {
        cache: 'no-store',
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.status === 404) { setError('Reserva não encontrada.'); return; }
      if (res.status === 401 || res.status === 403) { setError('Sem permissão para visualizar esta reserva.'); return; }
      if (!res.ok) throw new Error(`Erro ${res.status}`);

      const data = await res.json();

      // Enrich com space + unit se necessário
      if (!data.space && data.space_id) {
        const spaceRes = await fetch(`/api/spaces/${data.space_id}`, {
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        if (spaceRes.ok) data.space = await spaceRes.json();
      }

      setBooking(mapApiBooking(data));
    } catch (e) {
      setError((e as Error).message ?? 'Erro ao carregar reserva.');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchBooking(); }, [fetchBooking]);

  // ── Actions ───────────────────────────────────────────────────────────────

  async function submitStatus(status: 'APROVADO' | 'NEGADO' | 'CANCELADO', reason?: string) {
    if (!id) return;
    setIsSubmitting(true);
    try {
      const body: Record<string, string> = { status };
      if (reason) body.status_reason = reason;

      const res = await fetch(`/api/space-bookings/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message ?? `Erro ${res.status}`);
      }

      const updated = await res.json();
      setBooking(prev => prev ? { ...prev, status: updated.status, statusReason: updated.status_reason } : prev);

      const msgs: Record<string, string> = {
        APROVADO:  'Reserva aprovada com sucesso.',
        NEGADO:    'Reserva rejeitada.',
        CANCELADO: 'Reserva cancelada.',
      };
      showToast(msgs[status] ?? 'Status atualizado.');
    } catch (e) {
      showToast((e as Error).message ?? 'Erro ao atualizar status.', 'error');
    } finally {
      setIsSubmitting(false);
      setShowApproveModal(false);
      setShowRejectModal(false);
      setShowCancelModal(false);
      setRejectReason('');
    }
  }

  // ── Permissões de ação ────────────────────────────────────────────────────

  const canApproveReject = isAdmin && booking?.status === 'PENDENTE';
  const canCancel = !isAdmin && booking?.status !== 'CANCELADO' && booking?.status !== 'NEGADO';

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="dr-layout">
      <Sidebar />
      <main className="dr-main">

        {/* Toast */}
        {toast && (
          <div className={`dr-toast dr-toast-${toast.type}`}>{toast.msg}</div>
        )}

        {/* Modal Aprovar */}
        {showApproveModal && (
          <div className="dr-modal-overlay" onClick={() => setShowApproveModal(false)}>
            <div className="dr-modal" onClick={e => e.stopPropagation()}>
              <div className="dr-modal-header">
                <h3>Confirmar Aprovação</h3>
                <button className="dr-modal-close" onClick={() => setShowApproveModal(false)}>✕</button>
              </div>
              <div className="dr-modal-body">
                <p>Tem certeza que deseja <strong>aprovar</strong> esta reserva?</p>
                <p className="dr-modal-hint">O solicitante será notificado por e-mail com o PIN de acesso.</p>
              </div>
              <div className="dr-modal-footer">
                <button className="dr-btn-secondary" onClick={() => setShowApproveModal(false)}>Cancelar</button>
                <button className="dr-btn-approve" onClick={() => submitStatus('APROVADO')} disabled={isSubmitting}>
                  {isSubmitting ? <><i className="fa-solid fa-spinner fa-spin" /> Aprovando...</> : <><i className="fa-solid fa-check" /> Aprovar Reserva</>}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Rejeitar */}
        {showRejectModal && (
          <div className="dr-modal-overlay" onClick={() => setShowRejectModal(false)}>
            <div className="dr-modal" onClick={e => e.stopPropagation()}>
              <div className="dr-modal-header">
                <h3>Rejeitar Reserva</h3>
                <button className="dr-modal-close" onClick={() => setShowRejectModal(false)}>✕</button>
              </div>
              <div className="dr-modal-body">
                <p className="dr-modal-label">Justificativa para rejeição:</p>
                <textarea
                  className="dr-modal-textarea"
                  value={rejectReason}
                  onChange={e => setRejectReason(e.target.value)}
                  placeholder="Descreva o motivo da rejeição..."
                  rows={4}
                />
              </div>
              <div className="dr-modal-footer">
                <button className="dr-btn-secondary" onClick={() => setShowRejectModal(false)}>Cancelar</button>
                <button
                  className="dr-btn-reject"
                  onClick={() => submitStatus('NEGADO', rejectReason)}
                  disabled={isSubmitting || !rejectReason.trim()}
                >
                  {isSubmitting ? <><i className="fa-solid fa-spinner fa-spin" /> Rejeitando...</> : <><i className="fa-solid fa-xmark" /> Rejeitar Reserva</>}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Cancelar */}
        {showCancelModal && (
          <div className="dr-modal-overlay" onClick={() => setShowCancelModal(false)}>
            <div className="dr-modal" onClick={e => e.stopPropagation()}>
              <div className="dr-modal-header">
                <h3>Cancelar Reserva</h3>
                <button className="dr-modal-close" onClick={() => setShowCancelModal(false)}>✕</button>
              </div>
              <div className="dr-modal-body">
                <p>Tem certeza que deseja <strong>cancelar</strong> esta reserva?</p>
                <p className="dr-modal-hint">Esta ação não pode ser desfeita.</p>
              </div>
              <div className="dr-modal-footer">
                <button className="dr-btn-secondary" onClick={() => setShowCancelModal(false)}>Voltar</button>
                <button className="dr-btn-danger" onClick={() => submitStatus('CANCELADO')} disabled={isSubmitting}>
                  {isSubmitting ? <><i className="fa-solid fa-spinner fa-spin" /> Cancelando...</> : <><i className="fa-solid fa-xmark" /> Confirmar Cancelamento</>}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Cabeçalho */}
        <div className="dr-header">
          <button className="dr-back-btn" onClick={() => navigate(-1)}>
            <i className="fa-solid fa-chevron-left" /> Voltar
          </button>
          <div className="dr-header-text">
            <h1 className="dr-title">Detalhe da Reserva</h1>
            {booking && <p className="dr-subtitle">#{booking.id.slice(0, 8).toUpperCase()}</p>}
          </div>
        </div>

        {/* Conteúdo */}
        <div className="dr-content">
          {isLoading ? (
            <div className="dr-feedback">
              <i className="fa-solid fa-spinner fa-spin" /> Carregando reserva...
            </div>
          ) : error ? (
            <div className="dr-feedback dr-feedback-error">
              <i className="fa-solid fa-circle-exclamation" /> {error}
            </div>
          ) : booking ? (
            <>
              {/* Status banner */}
              <div className={`dr-status-banner dr-status-${booking.status.toLowerCase()}`}>
                <div className="dr-status-icon">
                  {booking.status === 'APROVADO'  && <i className="fa-solid fa-circle-check" />}
                  {booking.status === 'PENDENTE'  && <i className="fa-solid fa-clock" />}
                  {booking.status === 'NEGADO'    && <i className="fa-solid fa-circle-xmark" />}
                  {booking.status === 'CANCELADO' && <i className="fa-solid fa-ban" />}
                </div>
                <div>
                  <p className="dr-status-label">{STATUS_LABEL[booking.status]}</p>
                  {booking.statusReason && (
                    <p className="dr-status-reason">Motivo: {booking.statusReason}</p>
                  )}
                </div>
              </div>

              <div className="dr-grid">
                {/* Card: Informações da Reserva */}
                <div className="dr-card">
                  <h2 className="dr-card-title">
                    <i className="fa-solid fa-calendar-days" /> Informações da Reserva
                  </h2>
                  <div className="dr-rows">
                    <div className="dr-row">
                      <span className="dr-row-label">Espaço</span>
                      <span className="dr-row-value">{booking.spaceName}</span>
                    </div>
                    <div className="dr-row">
                      <span className="dr-row-label">Unidade</span>
                      <span className="dr-row-value">{booking.unitName}</span>
                    </div>
                    <div className="dr-row">
                      <span className="dr-row-label">Data</span>
                      <span className="dr-row-value">{formatDateFull(booking.date)}</span>
                    </div>
                    <div className="dr-row">
                      <span className="dr-row-label">Horário</span>
                      <span className="dr-row-value">{booking.timeStart} – {booking.timeEnd}</span>
                    </div>
                    <div className="dr-row">
                      <span className="dr-row-label">Finalidade</span>
                      <span className="dr-row-value">{booking.purpose}</span>
                    </div>
                    <div className="dr-row">
                      <span className="dr-row-label">Criada em</span>
                      <span className="dr-row-value">{formatDateTime(booking.createdAt)}</span>
                    </div>
                  </div>
                </div>

                {/* Card: Solicitante */}
                <div className="dr-card">
                  <h2 className="dr-card-title">
                    <i className="fa-solid fa-user" /> Solicitante
                  </h2>
                  <div className="dr-rows">
                    <div className="dr-row">
                      <span className="dr-row-label">Nome</span>
                      <span className="dr-row-value">{booking.userName}</span>
                    </div>
                    <div className="dr-row">
                      <span className="dr-row-label">E-mail</span>
                      <span className="dr-row-value">{booking.userEmail}</span>
                    </div>
                  </div>
                </div>

                {/* PIN — só para APROVADO */}
                {booking.status === 'APROVADO' && booking.pin && (
                  <div className="dr-card dr-card-pin">
                    <h2 className="dr-card-title">
                      <i className="fa-solid fa-key" /> PIN de Acesso
                    </h2>
                    <div className="dr-pin-display">
                      {booking.pin.split('').map((digit, i) => (
                        <span key={i} className="dr-pin-digit">{digit}</span>
                      ))}
                    </div>
                    <p className="dr-pin-hint">
                      <i className="fa-solid fa-shield-halved" /> Não compartilhe este PIN. É pessoal e intransferível.
                    </p>
                  </div>
                )}
              </div>

              {/* Ações */}
              <div className="dr-actions">
                {canApproveReject && (
                  <>
                    <button className="dr-btn-approve" onClick={() => setShowApproveModal(true)}>
                      <i className="fa-solid fa-check" /> Aprovar Reserva
                    </button>
                    <button className="dr-btn-reject" onClick={() => setShowRejectModal(true)}>
                      <i className="fa-solid fa-xmark" /> Rejeitar Reserva
                    </button>
                  </>
                )}
                {canCancel && (
                  <button className="dr-btn-danger" onClick={() => setShowCancelModal(true)}>
                    <i className="fa-solid fa-ban" /> Cancelar Reserva
                  </button>
                )}
              </div>
            </>
          ) : null}
        </div>
      </main>
    </div>
  );
}
