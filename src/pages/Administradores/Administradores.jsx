import { useCallback, useEffect, useState } from 'react';
import { Sidebar } from '../../components/Sidebar';
import { ModalNovoAdmin } from './ModalNovoAdmin';
import { ModalEditarAdmin } from './ModalEditarAdmin';
import './Administradores.css';

const PAGE_SIZE = 10;

const STATUS_LABELS = {
  ATIVO: 'Ativo',
  INATIVO: 'Inativo',
};

export function Administradores() {
  const [admins, setAdmins] = useState([]);
  const [meta, setMeta] = useState({ offset: 0, total: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Modal de Criação
  const [isModalNewOpen, setIsModalNewOpen] = useState(false);

  // Modal de Edição
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState(null);

  const token = localStorage.getItem('accessToken');

  const fetchAdmins = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const params = new URLSearchParams({
        offset: String(meta.offset),
        limit: String(PAGE_SIZE),
      });

      if (search.trim()) {
        params.set('name', search.trim());
      }

      if (statusFilter) {
        params.set('status', statusFilter);
      }

      const response = await fetch(`/api/admins?${params.toString()}`, {
        cache: 'no-store',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error('Acesso negado. Faça login com um usuário SUPERADMIN.');
        }

        throw new Error('Falha ao carregar administradores.');
      }

      const result = await response.json();
      
      // API retorna array direto ou com data/meta
      const data = Array.isArray(result) ? result : (result.data || []);
      setAdmins(data);
      setMeta((previous) => ({
        ...previous,
        total: result.meta?.total ?? data.length,
      }));
    } catch (error) {
      setAdmins([]);
      setErrorMessage(error.message || 'Erro inesperado ao buscar administradores.');
    } finally {
      setIsLoading(false);
    }
  }, [meta.offset, search, statusFilter, token]);

  useEffect(() => {
    fetchAdmins();
  }, [fetchAdmins]);

  const handleEditAdmin = (admin) => {
    setSelectedAdmin(admin);
    setIsEditOpen(true);
  };

  const handleDeactivate = async (admin) => {
    const confirmacao = window.confirm(
      `Tem certeza que deseja desativar o administrador "${admin.name}"?\n\nEsta ação irá remover o acesso dele ao sistema.`
    );

    if (!confirmacao) {
      return;
    }

    try {
      const response = await fetch(`/api/admins/${admin.id}/deactivate`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        if (response.status === 403) {
          throw new Error('Acesso negado.');
        }
        if (response.status === 404) {
          throw new Error('Administrador não encontrado.');
        }
        throw new Error('Não foi possível desativar o administrador.');
      }

      fetchAdmins();
    } catch (error) {
      alert(error.message || 'Erro inesperado ao desativar administrador.');
    }
  };

  const handleActivate = async (admin) => {
    const confirmacao = window.confirm(
      `Tem certeza que deseja reativar o administrador "${admin.name}"?\n\nEle voltará a ter acesso ao sistema.`
    );

    if (!confirmacao) {
      return;
    }

    try {
      const response = await fetch(`/api/admins/${admin.id}/activate`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        if (response.status === 403) {
          throw new Error('Acesso negado.');
        }
        if (response.status === 404) {
          throw new Error('Administrador não encontrado.');
        }
        throw new Error('Não foi possível reativar o administrador.');
      }

      fetchAdmins();
    } catch (error) {
      alert(error.message || 'Erro inesperado ao reativar administrador.');
    }
  };

  const handleDeleteAdmin = async (admin) => {
    const confirmacao = window.confirm(
      `Tem certeza que deseja EXCLUIR PERMANENTEMENTE o administrador "${admin.name}"?\n\nEsta ação não pode ser desfeita!`
    );

    if (!confirmacao) {
      return;
    }

    try {
      const response = await fetch(`/api/admins/${admin.id}`, {
        method: 'DELETE',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        if (response.status === 403) {
          throw new Error('Acesso negado.');
        }
        if (response.status === 404) {
          throw new Error('Administrador não encontrado.');
        }
        const error = await response.json();
        throw new Error(error.message || 'Não foi possível excluir o administrador.');
      }

      fetchAdmins();
    } catch (error) {
      alert(error.message || 'Erro inesperado ao excluir administrador.');
    }
  };

  const getStatusClass = (status) => {
    if (status === 'ATIVO') return 'badge-active';
    if (status === 'INATIVO') return 'badge-inactive';
    return '';
  };

  const getInitials = (name) => {
    if (!name) return '??';
    const parts = name.split(' ').filter(Boolean);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setMeta((previous) => ({ ...previous, offset: 0 }));
  };

  const handleStatusFilterChange = (event) => {
    setStatusFilter(event.target.value);
    setMeta((previous) => ({ ...previous, offset: 0 }));
  };

  const currentPage = Math.floor(meta.offset / PAGE_SIZE) + 1;
  const totalPages = Math.ceil(meta.total / PAGE_SIZE) || 1;

  const handleChangePage = (nextPage) => {
    const newOffset = (nextPage - 1) * PAGE_SIZE;
    setMeta((previous) => ({ ...previous, offset: newOffset }));
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="content-area">
        
        {/* Cabeçalho da Página */}
        <header className="page-header">
            <h1>Gestão de Administradores</h1>
            <p>Gerencie os perfis ADMIN de cada unidade</p>
        </header>

        {/* Card Principal */}
        <section className="main-card">
            
            <div className="card-header-row">
                <div>
                    <h2>Lista de Administradores</h2>
                    <p className="subtitle">Total: {meta.total} administrador(es)</p>
                </div>
                <button className="btn-primary" onClick={() => setIsModalNewOpen(true)}>
                    <i className="fa-solid fa-plus"></i> Novo Admin
                </button>
            </div>

            {/* Filtros */}
            <div className="filters-row" style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
                <div className="search-bar-full" style={{ flex: 1, marginBottom: 0 }}>
                    <i className="fa-solid fa-magnifying-glass"></i>
                    <input 
                      type="text" 
                      placeholder="Buscar por nome..." 
                      value={search}
                      onChange={handleSearchChange}
                    />
                </div>
                <select 
                  value={statusFilter} 
                  onChange={handleStatusFilterChange}
                  style={{ 
                    padding: '10px 14px', 
                    border: '1px solid #E5E7EB', 
                    borderRadius: '8px',
                    fontSize: '14px',
                    minWidth: '160px',
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                >
                    <option value="">Todos os Status</option>
                    <option value="ATIVO">Ativo</option>
                    <option value="INATIVO">Inativo</option>
                </select>
            </div>

            {/* Tabela */}
            <div className="table-responsive">
                <table className="custom-table">
                    <thead>
                        <tr>
                            <th>NOME</th>
                            <th>EMAIL</th>
                            <th>UNIDADE</th>
                            <th>PERFIL</th>
                            <th>STATUS</th>
                            <th style={{ textAlign: 'right' }}>AÇÕES</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading && (
                          <tr>
                            <td colSpan="6" style={{ textAlign: 'center', padding: '30px' }}>
                              <i className="fa-solid fa-spinner fa-spin" style={{ marginRight: '8px' }}></i>
                              Carregando administradores...
                            </td>
                          </tr>
                        )}

                        {!isLoading && errorMessage && (
                          <tr>
                            <td colSpan="6" style={{ textAlign: 'center', padding: '30px', color: '#B91C1C' }}>
                              <i className="fa-solid fa-circle-exclamation" style={{ marginRight: '8px' }}></i>
                              {errorMessage}
                            </td>
                          </tr>
                        )}

                        {!isLoading && !errorMessage && admins.map((admin) => (
                            <tr key={admin.id}>
                                <td>
                                    <div className="user-cell">
                                        <div className="avatar-small blue-bg">{getInitials(admin.name)}</div>
                                        <strong>{admin.name}</strong>
                                    </div>
                                </td>
                                <td className="text-muted">{admin.email}</td>
                                <td className="text-muted">
                                  {admin.main_unit?.name || admin.main_unit?.nome || '-'}
                                </td>
                                <td><span className="badge badge-admin">ADMIN</span></td>
                                <td>
                                  <span className={`badge ${getStatusClass(admin.status)}`}>
                                    {STATUS_LABELS[admin.status] || admin.status}
                                  </span>
                                </td>
                                <td className="actions-cell">
                                    <i 
                                      className="fa-solid fa-pencil" 
                                      title="Editar"
                                      onClick={() => handleEditAdmin(admin)}
                                    ></i>
                                    {admin.status === 'ATIVO' ? (
                                      <i 
                                        className="fa-regular fa-circle-xmark" 
                                        title="Desativar"
                                        onClick={() => handleDeactivate(admin)}
                                        style={{ color: '#EF4444' }}
                                      ></i>
                                    ) : (
                                      <i 
                                        className="fa-regular fa-circle-check" 
                                        title="Reativar"
                                        onClick={() => handleActivate(admin)}
                                        style={{ color: '#22C55E' }}
                                      ></i>
                                    )}
                                </td>
                            </tr>
                        ))}

                        {!isLoading && !errorMessage && admins.length === 0 && (
                            <tr>
                                <td colSpan="6" style={{ textAlign: 'center', padding: '30px' }}>
                                    Nenhum administrador encontrado.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Paginação */}
            <div className="card-footer-info" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Exibindo {admins.length} de {meta.total} administrador(es)</span>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <button 
                    onClick={() => handleChangePage(currentPage - 1)}
                    disabled={currentPage <= 1 || isLoading}
                    style={{
                      padding: '6px 12px',
                      border: '1px solid #E5E7EB',
                      borderRadius: '6px',
                      background: 'white',
                      cursor: currentPage <= 1 ? 'not-allowed' : 'pointer',
                      opacity: currentPage <= 1 ? 0.5 : 1
                    }}
                  >
                    Anterior
                  </button>
                  <span style={{ fontSize: '13px' }}>Página {currentPage} de {totalPages}</span>
                  <button 
                    onClick={() => handleChangePage(currentPage + 1)}
                    disabled={currentPage >= totalPages || isLoading}
                    style={{
                      padding: '6px 12px',
                      border: '1px solid #E5E7EB',
                      borderRadius: '6px',
                      background: 'white',
                      cursor: currentPage >= totalPages ? 'not-allowed' : 'pointer',
                      opacity: currentPage >= totalPages ? 0.5 : 1
                    }}
                  >
                    Próxima
                  </button>
                </div>
            </div>

        </section>
      </main>

      {/* Modais */}
      <ModalNovoAdmin
        isOpen={isModalNewOpen}
        onClose={() => setIsModalNewOpen(false)}
        onSuccess={() => {
          setMeta((previous) => ({ ...previous, offset: 0 }));
          fetchAdmins();
        }}
      />

      <ModalEditarAdmin
        key={selectedAdmin?.id || 'new'}
        isOpen={isEditOpen}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedAdmin(null);
        }}
        admin={selectedAdmin}
        onSuccess={() => {
          fetchAdmins();
        }}
        onDelete={async () => {
          if (selectedAdmin) {
            await handleDeleteAdmin(selectedAdmin);
            setIsEditOpen(false);
            setSelectedAdmin(null);
          }
        }}
      />
    </div>
  );
}