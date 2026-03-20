import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import CartaoReserva from '../../components/CartaoReserva';
import { Sidebar } from '../../components/Sidebar';
import './Aprovacoes.css';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Toast {
  message: string;
  type: 'success' | 'error';
}

interface RejectModal {
  isOpen: boolean;
  reservaId: number | null;
  reason: string;
}

interface ApproveModal {
  isOpen: boolean;
  reservaId: number | null;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const decodeToken = (): { role: string | null; unit_id: string | null } => {
  try {
    const token = localStorage.getItem('accessToken');
    if (!token) return { role: null, unit_id: null };
    const b64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(b64)) as { role?: string; main_unit_id?: string };
    return { role: payload.role ?? null, unit_id: payload.main_unit_id ?? null };
  } catch {
    return { role: null, unit_id: null };
  }
};

const PAGE_SIZE = 10;

// ─── Component ───────────────────────────────────────────────────────────────

export const Aprovacoes: React.FC = () => {
  const token = localStorage.getItem('accessToken');
  const userInfo = useMemo(decodeToken, [token]);
  const isAdmin = userInfo.role === 'ADMIN';
  const isSuperAdmin = userInfo.role === 'SUPERADMIN';

  // Server-side filter state (triggers API refetch)
  const [selectedStatus, setSelectedStatus] = useState<string>('PENDENTE');
  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    () => (isAdmin && userInfo.unit_id ? userInfo.unit_id : '')
  );

  // Client-side filter state (no API call, local only)
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('');

  // Data
  const [allReservas, setAllReservas] = useState<any[]>([]);
  const [units, setUnits] = useState<{ id: string; name: string }[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);

  // UI modals / toast
  const [toast, setToast] = useState<Toast | null>(null);
  const [rejectModal, setRejectModal] = useState<RejectModal>({ isOpen: false, reservaId: null, reason: '' });
  const [approveModal, setApproveModal] = useState<ApproveModal>({ isOpen: false, reservaId: null });
  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Toast ──────────────────────────────────────────────────────────────────

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success'): void => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToast({ message, type });
    toastTimeoutRef.current = setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => () => { if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current); }, []);

  // ── Fetch unit list (SUPERADMIN only) ─────────────────────────────────────

  useEffect(() => {
    if (!isSuperAdmin) return;
    fetch('/api/units', {
      cache: 'no-store',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        const list: any[] = Array.isArray(data) ? data : data.data ?? [];
        setUnits(list.map((u) => ({ id: u.id, name: u.name || u.nome })));
      })
      .catch(() => {});
  }, [isSuperAdmin, token]);

  // ── Fetch bookings (server-side: status + unit) ───────────────────────────

  const fetchApprovals = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    try {
      const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

      // Fetch bookings + spaces + users in parallel
      const [bookingsRes, spacesRes, usersRes] = await Promise.all([
        fetch('/api/space-bookings/all', { cache: 'no-store', headers }),
        fetch('/api/spaces/all?limit=200', { cache: 'no-store', headers }),
        fetch('/api/users/all?limit=500', { cache: 'no-store', headers }),
      ]);

      if (!bookingsRes.ok) {
        throw new Error(
          bookingsRes.status === 401 || bookingsRes.status === 403
            ? 'Acesso negado. Verifique suas permissões.'
            : 'Falha ao carregar reservas.'
        );
      }

      const data = await bookingsRes.json();
      const bookings: any[] = Array.isArray(data) ? data : data.data ?? [];

      // Build lookup maps (spaces now include unit)
      const spaceMap = new Map<string, any>();
      if (spacesRes.ok) {
        const sd = await spacesRes.json();
        const spaces: any[] = Array.isArray(sd) ? sd : sd.data ?? [];
        for (const s of spaces) spaceMap.set(s.id, s);
      }

      const userMap = new Map<string, any>();
      if (usersRes.ok) {
        const ud = await usersRes.json();
        const users: any[] = Array.isArray(ud) ? ud : ud.data ?? [];
        for (const u of users) userMap.set(u.id, u);
      }

      // Filter by unit if needed
      let filtered = bookings;
      if (isSuperAdmin && selectedUnitId) {
        filtered = bookings.filter((b: any) => {
          const space = spaceMap.get(b.space_id);
          return space?.unit_id === selectedUnitId;
        });
      }

      setAllReservas(
        filtered.map((b: any) => {
          const space = b.space ?? spaceMap.get(b.space_id);
          const user = b.user ?? userMap.get(b.user_id);
          const startAt = b.start_at ? new Date(b.start_at) : null;
          const endAt = b.end_at ? new Date(b.end_at) : null;
          const pad = (n: number) => String(n).padStart(2, '0');
          const toTime = (d: Date | null) =>
            d ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : '';
          return {
            id: b.id,
            nomeUsuario: user?.name ?? 'Usuário desconhecido',
            emailUsuario: user?.email ?? '',
            avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name ?? 'User')}&background=0D8ABC&color=fff`,
            status: b.status ?? 'PENDENTE',
            temConflito: false,
            sala: space?.name ?? 'Sala desconhecida',
            unidade: space?.unit?.name ?? 'Unidade desconhecida',
            data: startAt ? startAt.toLocaleDateString('pt-BR') : '',
            horario: startAt && endAt ? `${toTime(startAt)} - ${toTime(endAt)}` : '',
            finalidade: b.title ?? 'Sem descrição',
          };
        })
      );
      setCurrentPage(1);
    } catch (e) {
      const msg = (e as Error).message || 'Erro inesperado ao buscar aprovações.';
      setErrorMsg(msg);
      setAllReservas([]);
    } finally {
      setIsLoading(false);
    }
  }, [token, isSuperAdmin, selectedUnitId]);

  useEffect(() => {
    setErrorMsg('');
    fetchApprovals();
  }, [fetchApprovals]);

  // ── Client-side filtering ─────────────────────────────────────────────────

  const filteredReservas = useMemo(() => {
    return allReservas.filter((r) => {
      if (selectedStatus && r.status !== selectedStatus) return false;
      if (selectedDate) {
        const fmt = new Date(`${selectedDate}T00:00`).toLocaleDateString('pt-BR');
        if (r.data !== fmt) return false;
      }
      if (searchTerm) {
        const t = searchTerm.toLowerCase();
        return (
          r.nomeUsuario.toLowerCase().includes(t) ||
          r.sala.toLowerCase().includes(t) ||
          r.emailUsuario.toLowerCase().includes(t)
        );
      }
      return true;
    });
  }, [allReservas, selectedDate, searchTerm, selectedStatus]);

  // ── Pagination ────────────────────────────────────────────────────────────

  const totalPages = Math.max(1, Math.ceil(filteredReservas.length / PAGE_SIZE));
  const paginatedReservas = useMemo(
    () => filteredReservas.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filteredReservas, currentPage]
  );

  useEffect(() => { setCurrentPage(1); }, [searchTerm, selectedDate]);

  // ── Actions ───────────────────────────────────────────────────────────────

  const handleApprove = (id: number): void => setApproveModal({ isOpen: true, reservaId: id });
  const handleReject = (id: number): void => setRejectModal({ isOpen: true, reservaId: id, reason: '' });

  const submitApprove = async (): Promise<void> => {
    if (!approveModal.reservaId) return;
    const id = approveModal.reservaId;
    try {
      const res = await fetch(`/api/space-bookings/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status: 'APROVADO', status_reason: 'Aprovado pelo administrador' }),
      });
      if (!res.ok) {
        if (res.status === 403) throw new Error('Sem permissão para aprovar esta reserva.');
        if (res.status === 404) throw new Error('Reserva não encontrada.');
        throw new Error('Falha ao aprovar reserva.');
      }
      setAllReservas((prev) => prev.map((r) => r.id === id ? { ...r, status: 'APROVADO' } : r));
      setApproveModal({ isOpen: false, reservaId: null });
      showToast('Reserva aprovada com sucesso.');
    } catch (e) {
      showToast((e as Error).message || 'Erro ao aprovar reserva.', 'error');
    }
  };

  const submitReject = async (): Promise<void> => {
    if (!rejectModal.reason.trim()) {
      showToast('Por favor, informe uma justificativa para rejeitar.', 'error');
      return;
    }
    if (!rejectModal.reservaId) return;
    const id = rejectModal.reservaId;
    try {
      const res = await fetch(`/api/space-bookings/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status: 'NEGADO', status_reason: rejectModal.reason }),
      });
      if (!res.ok) {
        if (res.status === 403) throw new Error('Sem permissão para rejeitar esta reserva.');
        if (res.status === 404) throw new Error('Reserva não encontrada.');
        throw new Error('Falha ao rejeitar reserva.');
      }
      setAllReservas((prev) => prev.map((r) => r.id === id ? { ...r, status: 'NEGADO' } : r));
      setRejectModal({ isOpen: false, reservaId: null, reason: '' });
      showToast('Reserva rejeitada com sucesso.');
    } catch (e) {
      showToast((e as Error).message || 'Erro ao rejeitar reserva.', 'error');
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="content-area">
        {toast && (
          <div className="toast-container">
            <div className={`toast ${toast.type}`}>{toast.message}</div>
          </div>
        )}

        {/* Modal de Confirmação de Aprovação */}
        {approveModal.isOpen && (
          <div className="modal-overlay" onClick={() => setApproveModal({ isOpen: false, reservaId: null })}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Confirmar Aprovação</h2>
                <button className="modal-close" onClick={() => setApproveModal({ isOpen: false, reservaId: null })}>
                  ✕
                </button>
              </div>
              <div className="modal-body">
                <p className="modal-label">Tem certeza que deseja aprovar esta reserva?</p>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                  A reserva será aprovada e o solicitante será notificado.
                </p>
              </div>
              <div className="modal-footer">
                <button className="btn-cancel" onClick={() => setApproveModal({ isOpen: false, reservaId: null })}>
                  Cancelar
                </button>
                <button className="btn-approve-modal" onClick={submitApprove}>
                  Aprovar Reserva
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Rejeição */}
        {rejectModal.isOpen && (
          <div
            className="modal-overlay"
            onClick={() => setRejectModal({ isOpen: false, reservaId: null, reason: '' })}
          >
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Rejeitar Reserva</h2>
                <button
                  className="modal-close"
                  onClick={() => setRejectModal({ isOpen: false, reservaId: null, reason: '' })}
                >
                  ✕
                </button>
              </div>
              <div className="modal-body">
                <p className="modal-label">Justificativa para rejeição:</p>
                <textarea
                  className="modal-textarea"
                  value={rejectModal.reason}
                  onChange={(e) => setRejectModal((prev) => ({ ...prev, reason: e.target.value }))}
                  placeholder="Descreva o motivo da rejeição..."
                  rows={5}
                />
              </div>
              <div className="modal-footer">
                <button
                  className="btn-cancel"
                  onClick={() => setRejectModal({ isOpen: false, reservaId: null, reason: '' })}
                >
                  Cancelar
                </button>
                <button className="btn-reject" onClick={submitReject}>
                  Rejeitar Reserva
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="page-aprovacoes">
          {/* Cabeçalho */}
          <div className="page-header">
            <div className="breadcrumbs">
              Home / Reservas / <span className="active">Aprovações</span>
            </div>
            <div className="title-area">
              <h1>Aprovações de Reservas</h1>
              <span className="count-badge">{filteredReservas.length}</span>
            </div>
            <p className="subtitle">Gerencie solicitações de reserva de salas e recursos</p>
          </div>

          {/* Filtros */}
          <div className="filters-section">
            {/* Busca — client-side */}
            <div className="filter-group">
              <label>Buscar</label>
              <div className="input-icon-wrapper">
                <i className="fa-solid fa-magnifying-glass"></i>
                <input
                  type="text"
                  className="filter-input search"
                  placeholder="Nome ou sala..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* Unidade — SUPERADMIN: dropdown; ADMIN: locked label */}
            <div className="filter-group">
              <label>Unidade</label>
              {isSuperAdmin ? (
                <select
                  className="filter-input"
                  value={selectedUnitId}
                  onChange={(e) => setSelectedUnitId(e.target.value)}
                >
                  <option value="">Todas as Unidades</option>
                  {units.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.name}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="unit-locked">
                  <i className="fa-solid fa-lock" style={{ fontSize: '12px' }}></i>
                  {units.find((u) => u.id === selectedUnitId)?.name ?? 'Sua unidade'}
                </div>
              )}
            </div>

            {/* Data — client-side */}
            <div className="filter-group">
              <label>Data</label>
              <input
                type="date"
                className="filter-input"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>

            {/* Status — server-side */}
            <div className="filter-group">
              <label>Status</label>
              <select
                className="filter-input"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option value="PENDENTE">Pendente</option>
                <option value="APROVADO">Aprovado</option>
                <option value="NEGADO">Negado</option>
                <option value="">Todos</option>
              </select>
            </div>
          </div>

          {/* Lista */}
          {isLoading ? (
            <div className="empty-state">Carregando reservas...</div>
          ) : filteredReservas.length === 0 ? (
            <div className="empty-state">Nenhuma reserva encontrada para os filtros selecionados.</div>
          ) : (
            <div className="reservations-list">
              {paginatedReservas.map((reserva) => (
                <CartaoReserva
                  key={reserva.id}
                  dados={reserva}
                  aoAprovar={() => handleApprove(reserva.id)}
                  aoReprovar={() => handleReject(reserva.id)}
                />
              ))}
            </div>
          )}

          {/* Paginação — sempre visível */}
          <div className="pagination">
            <button
              className="page-btn"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              Anterior
            </button>
            <span className="page-info">Página {currentPage} de {totalPages}</span>
            <button
              className="page-btn"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              Próxima
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Aprovacoes;