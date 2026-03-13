import { useCallback, useEffect, useState } from 'react';
import { Sidebar } from '../../components/Sidebar';
import { ModalEditarUnidade } from './ModalEditarUnidade';
import { ModalNovaUnidade } from './ModalNovaUnidade';
import './Unidades.css';

const PAGE_SIZE = 10;

const STATUS_LABELS = {
  ATIVO: 'Ativo',
  INATIVO: 'Inativo',
};

export function Unidades() {
  const [units, setUnits] = useState([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState(null);

  const [isModalNewOpen, setIsModalNewOpen] = useState(false);

  const token = localStorage.getItem('accessToken');

  const fetchUnits = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const params = new URLSearchParams({
        page: String(meta.page),
        limit: String(PAGE_SIZE),
      });

      if (search.trim()) {
        params.set('search', search.trim());
      }

      if (statusFilter) {
        params.set('status', statusFilter);
      }

      const response = await fetch(`/api/units?${params.toString()}`, {
        cache: 'no-store',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error('Acesso negado. Faça login com um usuário SUPERADMIN.');
        }

        throw new Error('Falha ao carregar unidades.');
      }

      const result = await response.json();
      setUnits(result.data || []);
      setMeta((previous) => ({
        ...previous,
        total: result.meta?.total ?? 0,
        totalPages: result.meta?.totalPages || 1,
      }));
    } catch (error) {
      setUnits([]);
      setErrorMessage(error.message || 'Erro inesperado ao buscar unidades.');
    } finally {
      setIsLoading(false);
    }
  }, [meta.page, search, statusFilter, token]);

  useEffect(() => {
    fetchUnits();
  }, [fetchUnits]);

  const handleEditUnit = (unit) => {
    setSelectedUnit(unit);
    setIsEditOpen(true);
  };

  const handleSaveEdit = async (data) => {
    if (!selectedUnit?.id) return;

    setIsSavingEdit(true);

    try {
      const response = await fetch(`/api/units/${selectedUnit.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Não foi possível atualizar a unidade.');
      }

      setIsEditOpen(false);
      setSelectedUnit(null);
      fetchUnits();
    } catch (error) {
      alert(error.message || 'Erro inesperado ao editar unidade.');
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleToggleUnitStatus = async (unit) => {
    const nextStatus = unit.status === 'INATIVO' ? 'ATIVO' : 'INATIVO';
    const actionLabel = nextStatus === 'ATIVO' ? 'ativar' : 'desativar';

    const confirmacao = window.confirm(
      `Tem certeza que deseja ${actionLabel} a unidade "${unit.nome}"?`
    );

    if (!confirmacao) {
      return;
    }

    try {
      const response = await fetch(`/api/units/${unit.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (!response.ok) {
        throw new Error('Não foi possível atualizar o status da unidade.');
      }

      fetchUnits();
    } catch (error) {
      alert(error.message || 'Erro inesperado ao atualizar status da unidade.');
    }
  };

  const handleDeleteUnit = async (unit) => {
    const confirmacao = window.confirm(
      `Tem certeza que deseja EXCLUIR PERMANENTEMENTE a unidade "${unit.nome}"?\n\nEsta ação não pode ser desfeita!`
    );

    if (!confirmacao) {
      return;
    }

    try {
      const response = await fetch(`/api/units/${unit.id}`, {
        method: 'DELETE',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Não foi possível excluir a unidade.');
      }

      fetchUnits();
    } catch (error) {
      alert(error.message || 'Erro inesperado ao excluir unidade.');
    }
  };

  const getStatusClass = (status) => {
    if (status === 'ATIVO') return 'active';
    if (status === 'INATIVO') return 'inactive';
    return '';
  };

  const handleChangePage = (nextPage) => {
    setMeta((previous) => ({
      ...previous,
      page: nextPage,
    }));
  };

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setMeta((previous) => ({ ...previous, page: 1 }));
  };

  const handleStatusFilterChange = (event) => {
    setStatusFilter(event.target.value);
    setMeta((previous) => ({ ...previous, page: 1 }));
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="content-area">
        
        {/* Cabeçalho */}
        <header className="page-header-row">
            <div>
                <h1>Gestão de Unidades</h1>
            <p>Gerencie todas as unidades SENAI e SESI</p>
            </div>
            <button className="btn-new-unit" onClick={() => setIsModalNewOpen(true)}>
                <i className="fa-solid fa-plus"></i> Nova Unidade
            </button>
        </header>

        {/* Filtros */}
        <section className="filter-card">
            <div className="filter-grid">
                <div className="filter-group">
                    <label>Buscar por Nome</label>
                    <div className="input-icon-wrapper">
                        <i className="fa-solid fa-magnifying-glass"></i>
                <input
                  type="text"
                  placeholder="Digite o nome da unidade..."
                  value={search}
                  onChange={handleSearchChange}
                />
                    </div>
                </div>
                <div className="filter-group">
                    <label>Filtrar por Status</label>
              <select value={statusFilter} onChange={handleStatusFilterChange}>
                      <option value="">Todos os Status</option>
                <option value="ATIVO">Ativo</option>
                <option value="INATIVO">Inativo</option>
                    </select>
                </div>
            </div>
        </section>

        {/* Tabela Dinâmica */}
        <section className="table-card">
            <div className="table-responsive">
                <table className="blue-header-table">
                    <thead>
                        <tr>
                            <th style={{ width: '35%' }}>NOME DA UNIDADE</th>
                            <th>ENDEREÇO</th>
                            <th>CNPJ</th>
                            <th>STATUS</th>
                            <th style={{ textAlign: 'right' }}>AÇÕES</th>
                        </tr>
                    </thead>
                    <tbody>

                        {isLoading && (
                          <tr>
                            <td colSpan="5" style={{ textAlign: 'center', padding: '30px' }}>
                              Carregando unidades...
                            </td>
                          </tr>
                        )}

                        {!isLoading && errorMessage && (
                          <tr>
                            <td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: '#B91C1C' }}>
                              {errorMessage}
                            </td>
                          </tr>
                        )}

                        {units.map((unit) => (
                            <tr key={unit.id}>
                                <td>
                                    <div className="unit-info-cell">
                                        <div className="unit-icon"><i className="fa-regular fa-building"></i></div>
                                        <div className="unit-text">
                                            <strong>{unit.nome}</strong>
                                            <span>{unit.id.slice(0, 8).toUpperCase()}</span>
                                        </div>
                                    </div>
                                </td>
                                <td><i className="fa-solid fa-location-dot map-icon"></i> {unit.endereco}</td>
                                <td>{unit.cnpj}</td>
                                <td>
                                    <span className={`status-pill ${getStatusClass(unit.status)}`}>
                                        {STATUS_LABELS[unit.status] || unit.status}
                                    </span>
                                </td>
                                <td className="actions-cell">
                                    <i className="fa-regular fa-pen-to-square action-btn"
                                       title="Editar"
                                       onClick={() => handleEditUnit(unit)}></i>

                                    {unit.status === 'INATIVO' ? (
                                      <i
                                        className="fa-regular fa-circle-check action-btn activate"
                                        title="Ativar"
                                        onClick={() => handleToggleUnitStatus(unit)}
                                      ></i>
                                    ) : (
                                      <i
                                        className="fa-regular fa-circle-xmark action-btn delete"
                                        title="Desativar"
                                        onClick={() => handleToggleUnitStatus(unit)}
                                      ></i>
                                    )}
                                </td>
                            </tr>
                        ))}

                        {!isLoading && !errorMessage && units.length === 0 && (
                            <tr>
                                <td colSpan="5" style={{ textAlign: 'center', padding: '30px' }}>
                                    Nenhuma unidade encontrada.
                                </td>
                            </tr>
                        )}

                    </tbody>
                </table>
            </div>

            <div className="pagination-row">
              <button
                className="btn-page"
                onClick={() => handleChangePage(meta.page - 1)}
                disabled={meta.page <= 1 || isLoading}
              >
                Anterior
              </button>

              <span>Página {meta.page} de {meta.totalPages || 1}</span>

              <button
                className="btn-page"
                onClick={() => handleChangePage(meta.page + 1)}
                disabled={meta.page >= (meta.totalPages || 1) || isLoading}
              >
                Próxima
              </button>
            </div>
        </section>

      </main>

      <ModalEditarUnidade
        key={selectedUnit?.id || 'new'}
        isOpen={isEditOpen}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedUnit(null);
        }}
        unidade={selectedUnit}
        onSave={handleSaveEdit}
        onDelete={async () => {
          if (selectedUnit) {
            await handleDeleteUnit(selectedUnit);
            setIsEditOpen(false);
            setSelectedUnit(null);
          }
        }}
        isSaving={isSavingEdit}
      />

      <ModalNovaUnidade
        isOpen={isModalNewOpen}
        onClose={() => setIsModalNewOpen(false)}
        onSuccess={() => {
          setMeta((previous) => ({ ...previous, page: 1 }));
          fetchUnits();
        }}
      />

    </div>
  );
}