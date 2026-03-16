import { useState, useEffect, useCallback } from 'react';
import { Sidebar } from '../../components/Sidebar';
import { ModalNovaSala } from './ModalNovaSala';
import { useAuth } from '../../contexts/AuthContext';
import './Salas.css';

const STATUS_OPTIONS = ['ATIVO', 'INATIVO', 'MANUTENCAO'];
const STATUS_LABELS = { ATIVO: 'Ativo', INATIVO: 'Inativo', MANUTENCAO: 'Manutenção' };
const STATUS_CLASS = { ATIVO: 'badge-status green', INATIVO: 'badge-status gray', MANUTENCAO: 'badge-status orange' };

export function Salas() {
  const { user } = useAuth();

  // --- ESTADO ---
  const [salas, setSalas] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const limit = 10;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSala, setSelectedSala] = useState(null);
  const [confirmDeactivate, setConfirmDeactivate] = useState(null); // sala a desativar

  const totalPages = Math.ceil(total / limit);

  // --- HELPERS ---
  const authHeader = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${user?.token}`,
  });

  // --- BUSCAR SALAS ---
  const fetchSalas = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ page, limit });
      if (statusFilter) params.append('status', statusFilter);
      // Filtrar por unidades do admin (trailing comma força o split no query builder)
      if (user?.adminUnitIds?.length) {
        params.append('unit_ids', user.adminUnitIds.join(',') + ',');
      } else if (user?.unit_id) {
        params.append('unit_ids', user.unit_id + ',');
      }

      const res = await fetch(`/api/spaces/all?${params.toString()}`, {
        headers: authHeader(),
      });

      if (res.status === 403) {
        setError('Você não tem permissão para visualizar as salas.');
        return;
      }
      if (!res.ok) throw new Error('Erro ao carregar salas.');

      const data = await res.json();
      // Suporta tanto { data, total } quanto array direto
      if (Array.isArray(data)) {
        setSalas(data);
        setTotal(data.length);
      } else {
        setSalas(data.data ?? data.spaces ?? []);
        setTotal(data.total ?? 0);
      }
    } catch (err) {
      setError(err.message || 'Erro desconhecido.');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, user?.token]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchSalas();
  }, [fetchSalas]);

  // Resetar página ao mudar filtro
  useEffect(() => { setPage(1); }, [statusFilter]);

  // --- FILTRO LOCAL POR NOME ---
  const filteredSalas = salas.filter(sala =>
    sala.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --- CRIAR / EDITAR ---
  const handleSave = async (formData, salaId) => {
    const isEdit = !!salaId;
    const url = isEdit ? `/api/spaces/update/${salaId}` : '/api/spaces/create';
    const method = isEdit ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: authHeader(),
      body: JSON.stringify(formData),
    });

    if (res.status === 409) throw new Error('Já existe uma sala com esse nome nesta unidade.');
    if (res.status === 403) throw new Error('Você não tem permissão para realizar esta ação.');
    if (!res.ok) throw new Error('Erro ao salvar sala.');

    await fetchSalas();
    setIsModalOpen(false);
  };

  // --- DESATIVAR ---
  const handleDeactivate = async (sala) => {
    try {
      const res = await fetch(`/api/spaces/deactivate/${sala.id}`, {
        method: 'PATCH',
        headers: authHeader(),
      });

      if (res.status === 403) {
        setError('Você não tem permissão para desativar salas.');
        return;
      }
      if (!res.ok) throw new Error('Erro ao desativar sala.');

      setConfirmDeactivate(null);
      await fetchSalas();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (sala) => {
    setSelectedSala(sala);
    setIsModalOpen(true);
  };

  const handleCreate = () => {
    setSelectedSala(null);
    setIsModalOpen(true);
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="content-area">

        {/* Header */}
        <header className="page-header-row">
          <div>
            <h1>Gerenciar Salas</h1>
            <p className="sub-header-text">{total} sala{total !== 1 ? 's' : ''} cadastrada{total !== 1 ? 's' : ''}</p>
          </div>
          <button className="btn-primary-dark" onClick={handleCreate}>
            <i className="fa-solid fa-plus"></i> Nova Sala
          </button>
        </header>

        {/* Erro global */}
        {error && (
          <div className="error-banner">
            <i className="fa-solid fa-circle-exclamation"></i> {error}
            <button onClick={() => setError('')}><i className="fa-solid fa-xmark"></i></button>
          </div>
        )}

        {/* Filtros */}
        <section className="filters-row">
          <div className="search-input-box">
            <i className="fa-solid fa-magnifying-glass"></i>
            <input
              type="text"
              placeholder="Buscar por nome da sala..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">Todos os status</option>
            {STATUS_OPTIONS.map(s => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
        </section>

        {/* Tabela */}
        <section className="table-card">
          {loading ? (
            <div className="loading-state">
              <i className="fa-solid fa-spinner fa-spin"></i> Carregando salas...
            </div>
          ) : filteredSalas.length === 0 ? (
            <div className="empty-state">
              <i className="fa-solid fa-door-open"></i>
              <p>Nenhuma sala encontrada.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="clean-table">
                <thead>
                  <tr>
                    <th>NOME DA SALA</th>
                    <th>CAPACIDADE</th>
                    <th>STATUS</th>
                    <th>APROVAÇÃO</th>
                    <th>TEMPO MANUTENÇÃO</th>
                    <th style={{ textAlign: 'right' }}>AÇÕES</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSalas.map(sala => (
                    <tr key={sala.id}>
                      <td>
                        <div className="user-info-cell">
                          <div className="room-avatar">{sala.name?.charAt(0).toUpperCase()}</div>
                          <strong>{sala.name}</strong>
                        </div>
                      </td>
                      <td><span className="badge-capacity">{sala.capacity} pessoas</span></td>
                      <td><span className={STATUS_CLASS[sala.status] || 'badge-status gray'}>{STATUS_LABELS[sala.status] || sala.status}</span></td>
                      <td>
                        {sala.approval_needed
                          ? <span className="badge-approval yes"><i className="fa-solid fa-check"></i> Sim</span>
                          : <span className="badge-approval no"><i className="fa-solid fa-xmark"></i> Não</span>
                        }
                      </td>
                      <td>{sala.maintenance_time > 0 ? `${sala.maintenance_time} min` : '—'}</td>
                      <td className="actions-cell">
                        <button className="action-btn-icon" title="Editar" onClick={() => handleEdit(sala)}>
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

        {/* Paginação */}
        {totalPages > 1 && (
          <div className="pagination-row">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)}>
              <i className="fa-solid fa-chevron-left"></i>
            </button>
            <span>Página {page} de {totalPages}</span>
            <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>
              <i className="fa-solid fa-chevron-right"></i>
            </button>
          </div>
        )}

      </main>

      {/* Modal Criar/Editar */}
      <ModalNovaSala
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        sala={selectedSala}
        onSave={handleSave}
      />

      {/* Dialog Confirmar Desativação */}
      {confirmDeactivate && (
        <div className="modal-overlay">
          <div className="confirm-dialog">
            <div className="confirm-icon">
              <i className="fa-solid fa-ban"></i>
            </div>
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