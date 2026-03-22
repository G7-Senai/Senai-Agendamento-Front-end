import React, { useState, useEffect, useCallback } from 'react';
import { Sidebar } from '../../components/Sidebar';
import { ModalNovaSala } from './ModalNovaSala';
import { ModalAgenda } from './ModalAgenda';
import { useAuth } from '../../contexts/AuthContext';
import type { Sala, SalaStatus, SalaPayload } from '../../types';
import './Salas.css';

const STATUS_OPTIONS: SalaStatus[] = ['ATIVO', 'INATIVO', 'MANUTENCAO'];
const STATUS_LABELS: Record<SalaStatus, string> = { ATIVO: 'Ativo', INATIVO: 'Inativo', MANUTENCAO: 'Manutenção' };
const STATUS_CLASS: Record<SalaStatus, string> = { ATIVO: 'badge-status green', INATIVO: 'badge-status gray', MANUTENCAO: 'badge-status orange' };

export function Salas(): React.JSX.Element {
  const { user } = useAuth();
  const [salas, setSalas] = useState<Sala[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const limit = 10;

  // ESTADOS PARA MODAIS
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedSala, setSelectedSala] = useState<Sala | null>(null);
  const [confirmDeactivate, setConfirmDeactivate] = useState<Sala | null>(null);

  // 2. NOVOS ESTADOS PARA A AGENDA
  const [isAgendaOpen, setIsAgendaOpen] = useState<boolean>(false);
  const [salaParaAgenda, setSalaParaAgenda] = useState<Sala | null>(null);

  const totalPages = Math.ceil(total / limit);

  const authHeader = (): Record<string, string> => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${user?.token ?? ''}`,
  });

  const fetchSalas = useCallback(async (): Promise<void> => {
    setLoading(true); setError('');
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (statusFilter) params.append('status', statusFilter);

      if (user?.adminUnitIds?.length) {
        params.append('unit_ids', user.adminUnitIds.join(',') + ',');
      } else if (user?.unit_id) {
        params.append('unit_ids', user.unit_id + ',');
      }

      const res = await fetch(`/api/spaces/all?${params.toString()}`, { headers: authHeader() });
      if (res.status === 403) { setError('Você não tem permissão para visualizar as salas.'); return; }
      if (!res.ok) throw new Error('Erro ao carregar salas.');

      const data = await res.json();
      if (Array.isArray(data)) { setSalas(data); setTotal(data.length); }
      else { setSalas(data.data ?? data.spaces ?? []); setTotal(data.total ?? 0); }
    } catch (err) { setError((err as Error).message ?? 'Erro desconhecido.'); }
    finally { setLoading(false); }
  }, [page, statusFilter, user?.token]);

  useEffect(() => { fetchSalas(); }, [fetchSalas]);
  useEffect(() => { setPage(1); }, [statusFilter]);

  const filteredSalas = salas.filter((sala) => sala.name?.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleSave = async (formData: SalaPayload, salaId: string | null): Promise<void> => {
    const isEdit = !!salaId;
    const url = isEdit ? `/api/spaces/update/${salaId}` : '/api/spaces/create';
    const method = isEdit ? 'PATCH' : 'POST';

    const res = await fetch(url, { method, headers: authHeader(), body: JSON.stringify(formData) });
    if (res.status === 409) throw new Error('Já existe uma sala com esse nome nesta unidade.');
    if (res.status === 403) throw new Error('Você não tem permissão para realizar esta ação.');
    if (!res.ok) throw new Error('Erro ao salvar sala.');

    await fetchSalas();
    setIsModalOpen(false);
  };

  const handleDeactivate = async (sala: Sala): Promise<void> => {
    try {
      const res = await fetch(`/api/spaces/deactivate/${sala.id}`, { method: 'PATCH', headers: authHeader() });
      if (res.status === 403) { setError('Você não tem permissão para desativar salas.'); return; }
      if (!res.ok) throw new Error('Erro ao desativar sala.');
      setConfirmDeactivate(null); await fetchSalas();
    } catch (err) { setError((err as Error).message); }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="content-area">
        <header className="page-header-row">
          <div>
            <h1>Gerenciar Salas</h1>
            <p className="sub-header-text">{total} sala{total !== 1 ? 's' : ''} cadastrada{total !== 1 ? 's' : ''}</p>
          </div>
          <button className="btn-primary-dark" onClick={() => { setSelectedSala(null); setIsModalOpen(true); }}>
            <i className="fa-solid fa-plus"></i> Nova Sala
          </button>
        </header>

        {error && (
          <div className="error-banner">
            <i className="fa-solid fa-circle-exclamation"></i> {error}
            <button onClick={() => setError('')}><i className="fa-solid fa-xmark"></i></button>
          </div>
        )}

        <section className="filters-row">
          <div className="search-input-box">
            <i className="fa-solid fa-magnifying-glass"></i>
            <input type="text" placeholder="Buscar por nome da sala..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Todos os status</option>
            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select>
        </section>

        <section className="table-card">
          {loading ? (
            <div className="loading-state"><i className="fa-solid fa-spinner fa-spin"></i> Carregando salas...</div>
          ) : filteredSalas.length === 0 ? (
            <div className="empty-state"><i className="fa-solid fa-door-open"></i><p>Nenhuma sala encontrada.</p></div>
          ) : (
            <div className="table-responsive">
              <table className="clean-table">
                <thead>
                  <tr>
                    <th>NOME DA SALA</th><th>CAPACIDADE</th><th>STATUS</th>
                    <th>APROVAÇÃO</th><th>TEMPO MANUTENÇÃO</th><th style={{ textAlign: 'right' }}>AÇÕES</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSalas.map((sala) => (
                    <tr key={sala.id}>
                      <td>
                        <div className="user-info-cell">
                          <div className="room-avatar">{sala.name?.charAt(0).toUpperCase()}</div>
                          <strong>{sala.name}</strong>
                        </div>
                      </td>
                      <td><span className="badge-capacity">{sala.capacity} pessoas</span></td>
                      <td><span className={STATUS_CLASS[sala.status] ?? 'badge-status gray'}>{STATUS_LABELS[sala.status] ?? sala.status}</span></td>
                      <td>{sala.approval_needed
                        ? <span className="badge-approval yes"><i className="fa-solid fa-check"></i> Sim</span>
                        : <span className="badge-approval no"><i className="fa-solid fa-xmark"></i> Não</span>}
                      </td>
                      <td>{sala.maintenance_time > 0 ? `${sala.maintenance_time} min` : '—'}</td>
                      <td className="actions-cell">
                        {/* 3. BOTÃO DE AGENDA ADICIONADO AQUI */}
                        <button 
                          className="action-btn-icon" 
                          title="Ver Agenda" 
                          onClick={() => { setSalaParaAgenda(sala); setIsAgendaOpen(true); }}
                        >
                          <i className="fa-solid fa-calendar-days" style={{ color: '#007bff' }}></i>
                        </button>

                        <button className="action-btn-icon" title="Editar" onClick={() => { setSelectedSala(sala); setIsModalOpen(true); }}>
                          <i className="fa-regular fa-pen-to-square"></i>
                        </button>
                        
                        {sala.status === 'ATIVO' && (
                          <button className="action-btn-icon delete" title="Desativar" onClick={() => setConfirmDeactivate(sala)}>
                            <i className="fa-solid fa-ban"></i>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {totalPages > 1 && (
          <div className="pagination-row">
            <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}><i className="fa-solid fa-chevron-left"></i></button>
            <span>Página {page} de {totalPages}</span>
            <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}><i className="fa-solid fa-chevron-right"></i></button>
          </div>
        )}
      </main>

      <ModalNovaSala isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} sala={selectedSala} onSave={handleSave} />

      {isAgendaOpen && (
        <ModalAgenda 
          isOpen={isAgendaOpen} 
          onClose={() => {
            setIsAgendaOpen(false);
            setSalaParaAgenda(null);
          }} 
          sala={salaParaAgenda} 
        />
      )}

      {confirmDeactivate && (
        <div className="modal-overlay">
          <div className="confirm-dialog">
            <div className="confirm-icon"><i className="fa-solid fa-ban"></i></div>
            <h3>Desativar Sala</h3>
            <p>Tem certeza que deseja desativar <strong>"{confirmDeactivate.name}"</strong>? Esta ação impedirá novas reservas nesta sala.</p>
            <div className="confirm-actions">
              <button className="btn-text" onClick={() => setConfirmDeactivate(null)}>Cancelar</button>
              <button className="btn-danger" onClick={() => handleDeactivate(confirmDeactivate)}>
                <i className="fa-solid fa-ban"></i> Desativar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}