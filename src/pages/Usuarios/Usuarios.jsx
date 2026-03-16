import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from '../../components/Sidebar';
import { ModalDetalhesUsuarios } from './ModalDetalhesUsuarios';
import { ModalEditarUsuarios } from './ModalEditarUsuarios';
import './Usuarios.css';

const PAGE_SIZE = 10;

const STATUS_LABELS = {
  ATIVO: 'Ativo',
  INATIVO: 'Inativo',
};

const ROLE_LABELS = {
  SUPERADMIN: 'Super Admin',
  ADMIN: 'Admin',
  USER: 'Usuário',
};

// Função para obter o role do usuário logado a partir do token JWT
const getCurrentUserInfo = () => {
  try {
    const token = localStorage.getItem('accessToken');
    if (!token) return null;

    const payload = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(token.split('.')[1]), c => c.charCodeAt(0))));
    return {
      role: payload.role || null,
      main_unit_id: payload.main_unit_id || null,
    };
  } catch {
    return null;
  }
};

const getCurrentUserRole = () => {
  try {
    const token = localStorage.getItem('accessToken');
    if (!token) return null;

    const payload = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(token.split('.')[1]), c => c.charCodeAt(0))));
    return payload.role || null;
  } catch {
    return null;
  }
};

export function Usuarios() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 1 });
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [toast, setToast] = useState(null);
  const toastTimeoutRef = useRef(null);

  // Estados dos Modals
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Modal Novo Usuario
  const [isNewUserOpen, setIsNewUserOpen] = useState(false);

  const token = localStorage.getItem('accessToken');

  const showToast = (message, type = 'success') => {
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    setToast({ message, type });
    toastTimeoutRef.current = setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) {
        clearTimeout(toastTimeoutRef.current);
      }
    };
  }, []);

  // Verificar acesso ao carregar o componente
  useEffect(() => {
    const userRole = getCurrentUserRole();
    if (userRole !== 'SUPERADMIN' && userRole !== 'ADMIN') {
      navigate('/dashboard');
    }
  }, [navigate]);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const params = new URLSearchParams({
        page: String(meta.page),
        limit: String(PAGE_SIZE),
      });

      if (searchTerm.trim()) {
        params.set('name', searchTerm.trim());
      }

      if (statusFilter) {
        params.set('status', statusFilter);
      }

      const response = await fetch(`/api/users/all?${params.toString()}`, {
        cache: 'no-store',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error('Acesso negado. Verifique suas permissions.');
        }

        throw new Error('Falha ao carregar usuários.');
      }

      const result = await response.json();

      const filterNonAdmins = (list) => list.filter((user) => user.role !== 'ADMIN' && user.role !== 'SUPERADMIN');
      const filterByUnitScope = (list) => {
        const currentUser = getCurrentUserInfo();
        if (!currentUser) return list;
        if (currentUser.role === 'SUPERADMIN') return list;
        if (currentUser.role === 'ADMIN' && currentUser.main_unit_id) {
          return list.filter((user) => user.main_unit_id === currentUser.main_unit_id);
        }
        return list;
      };
      const filterBySearch = (list) => {
        const term = searchTerm.trim().toLowerCase();
        if (!term) return list;
        return list.filter((user) => {
          const name = (user.name || '').toLowerCase();
          const email = (user.email || '').toLowerCase();
          return name.includes(term) || email.includes(term);
        });
      };

      if (Array.isArray(result)) {
        const filteredUsers = filterBySearch(filterByUnitScope(filterNonAdmins(result)));
        setUsers(filteredUsers);
        setMeta((previous) => ({
          ...previous,
          total: filteredUsers.length,
          totalPages: 1,
        }));
      } else {
        const filteredUsers = filterBySearch(filterByUnitScope(filterNonAdmins(result.data || [])));
        setUsers(filteredUsers);
        setMeta((previous) => ({
          ...previous,
          total: filteredUsers.length,
          totalPages: result.meta?.totalPages || 1,
        }));
      }
    } catch (error) {
      const message = error.message || 'Erro inesperado ao buscar usuários.';
      setUsers([]);
      setErrorMessage(message);
      showToast(message, 'error');
    } finally {
      setIsLoading(false);
    }
  }, [meta.page, searchTerm, statusFilter, token]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Validar se o usuário pode desativar outro usuário
  const canDeactivateUser = (targetUser) => {
    const currentUser = getCurrentUserInfo();
    
    // SUPERADMIN pode desativar qualquer usuário (admin e user)
    if (currentUser?.role === 'SUPERADMIN') {
      return true;
    }
    
    // ADMIN pode desativar apenas usuários (USER) da sua unidade
    if (currentUser?.role === 'ADMIN') {
      // ADMIN não pode desativar ADMIN ou SUPERADMIN
      if (targetUser.role === 'ADMIN' || targetUser.role === 'SUPERADMIN') {
        return false;
      }
      // ADMIN só pode desativar usuários da mesma unidade
      if (targetUser.main_unit_id === currentUser.main_unit_id) {
        return true;
      }
      return false;
    }
    
    // USER não pode desativar ninguém
    return false;
  };

  // Funções de Ação
  const handleDeactivate = (user) => {
    if (!canDeactivateUser(user)) {
      showToast('Você não tem permissão para desativar este usuário.', 'error');
      return;
    }

    if (
      window.confirm(
        `Tem certeza que deseja desativar ${user.name}? Esta ação não pode ser desfeita.`
      )
    ) {
      deactivateUser(user);
    }
  };

  const deactivateUser = async (user) => {
    try {
      const response = await fetch(`/api/users/deactivate/${user.id}`, {
        method: 'PATCH',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        throw new Error('Falha ao desativar usuário.');
      }

      setUsers(users.map(u => (u.id === user.id ? { ...u, status: 'INATIVO' } : u)));
      setErrorMessage('');
      showToast('Usuário desativado com sucesso.');
    } catch (error) {
      const message = error.message || 'Erro ao desativar usuário.';
      setErrorMessage(message);
      showToast(message, 'error');
    }
  };

  const handleOpenDetails = (user) => {
    setSelectedUser(user);
    setIsDetailsOpen(true);
    setIsEditOpen(false);
  };

  const handleOpenEdit = (user) => {
    setSelectedUser(user);
    setIsEditOpen(true);
    setIsDetailsOpen(false);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setMeta((previous) => ({ ...previous, page: 1 }));
  };

  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
    setMeta((previous) => ({ ...previous, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    setMeta((previous) => ({
      ...previous,
      page: newPage,
    }));
  };

  const handleUserSaved = (payload) => {
    setIsEditOpen(false);
    setIsNewUserOpen(false);
    setSelectedUser(null);
    fetchUsers();

    if (payload?.action === 'created') {
      showToast('Usuário cadastrado com sucesso.');
    }
    if (payload?.action === 'updated') {
      showToast('Usuário atualizado com sucesso.');
    }
  };

  // Helper de classe CSS
  const getRoleClass = (role) => {
    if (role === 'SUPERADMIN') return 'badge-role admin';
    if (role === 'ADMIN') return 'badge-role func';
    if (role === 'USER') return 'badge-role aluno';
    return 'badge-role convidado';
  };

  const getStatusClass = (status) => {
    if (status === 'ATIVO') return 'status-badge ativo';
    return 'status-badge inativo';
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="content-area">

        {toast && (
          <div className="toast-container">
            <div className={`toast ${toast.type}`}> 
              {toast.message}
            </div>
          </div>
        )}
        
        {/* Header */}
        <header className="page-header-row">
            <div>
                <h1>Gestão de Usuários</h1>
                <p>{meta.total} usuários cadastrados</p>
            </div>
            <button className="btn-primary-dark" onClick={() => setIsNewUserOpen(true)}>
                <i className="fa-solid fa-plus"></i> Novo Usuário
            </button>
        </header>

        {/* Filtros */}
        <section className="filter-card">
            <div className="filter-grid">
                <div className="filter-group">
                    <label>Buscar por Nome/Email</label>
                    <div className="input-icon-wrapper">
                        <i className="fa-solid fa-magnifying-glass"></i>
                <input 
                    type="text" 
                    placeholder="Digite o nome ou e-mail..." 
                    value={searchTerm}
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

        {/* Tabela */}
        <section className="table-card">
            <div className="table-responsive">
                <table className="blue-header-table">
                    <thead>
                        <tr>
                            <th style={{ width: '30%' }}>NOME</th>
                            <th>E-MAIL</th>
                            <th>IDENTIFICADOR</th>
                            <th>FUNÇÃO</th>
                            <th>STATUS</th>
                            <th style={{ textAlign: 'right' }}>AÇÕES</th>
                        </tr>
                    </thead>
                    <tbody>

                        {isLoading && (
                          <tr>
                            <td colSpan="6" style={{ textAlign: 'center', padding: '30px' }}>
                              Carregando usuários...
                            </td>
                          </tr>
                        )}

                        {!isLoading && errorMessage && (
                          <tr>
                            <td colSpan="6" style={{ textAlign: 'center', padding: '30px', color: '#B91C1C' }}>
                              {errorMessage}
                            </td>
                          </tr>
                        )}

                        {!isLoading && users.length === 0 && !errorMessage && (
                          <tr>
                            <td colSpan="6" style={{ textAlign: 'center', padding: '30px', color: '#6B7280' }}>
                              Nenhum usuário encontrado.
                            </td>
                          </tr>
                        )}

                        {users.map((user) => (
                            <tr key={user.id}>
                                <td>
                                    <div className="unit-info-cell">
                                        <div className="unit-icon"><i className="fa-regular fa-user"></i></div>
                                        <div className="unit-text">
                                            <strong>{user.name}</strong>
                                            <span style={{fontSize:'12px', color:'#6B7280'}}>{user.email}</span>
                                        </div>
                                    </div>
                                </td>
                                <td>{user.email}</td>
                                <td style={{fontFamily:'monospace', fontSize:'12px'}}>{user.identifier}</td>
                                <td>
                                    <span className={getRoleClass(user.role)}>
                                        {ROLE_LABELS[user.role] || user.role}
                                    </span>
                                </td>
                                <td>
                                    <span className={getStatusClass(user.status)}>
                                        {STATUS_LABELS[user.status] || user.status}
                                    </span>
                                </td>
                                <td className="actions-cell" style={{textAlign: 'right'}}>
                                    <i className="fa-regular fa-eye action-btn" title="Detalhes" onClick={() => handleOpenDetails(user)}></i>
                                    <i className="fa-regular fa-pen-to-square action-btn" title="Editar" onClick={() => handleOpenEdit(user)}></i>
                                    <i 
                                      className={`fa-regular fa-ban action-btn delete ${!canDeactivateUser(user) ? 'disabled' : ''}`}
                                      title={canDeactivateUser(user) ? 'Desativar' : 'Você não tem permissão para desativar este usuário'}
                                      onClick={() => canDeactivateUser(user) && handleDeactivate(user)}
                                      style={{cursor: canDeactivateUser(user) ? 'pointer' : 'not-allowed', opacity: canDeactivateUser(user) ? 1 : 0.5}}
                                    ></i>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>

        {/* Paginação */}
        <div className="pagination-row">
          <button
            className="btn-page"
            onClick={() => handlePageChange(meta.page - 1)}
            disabled={meta.page <= 1 || isLoading}
          >
            Anterior
          </button>

          <span>Página {meta.page} de {meta.totalPages || 1}</span>

          <button
            className="btn-page"
            onClick={() => handlePageChange(meta.page + 1)}
            disabled={meta.page >= (meta.totalPages || 1) || isLoading}
          >
            Próxima
          </button>
        </div>

      </main>

      {/* Modais */}
      <ModalDetalhesUsuarios
        isOpen={isDetailsOpen} 
        onClose={() => setIsDetailsOpen(false)} 
        usuario={selectedUser}
        onEdit={handleOpenEdit}
      />

      <ModalEditarUsuarios
        isOpen={isEditOpen} 
        onClose={() => setIsEditOpen(false)} 
        usuario={selectedUser}
        onSave={handleUserSaved}
        onError={(message) => showToast(message, 'error')}
        token={token}
      />

      {/* Reutilizando Modal de Edição para Novo Usuário (vazio) */}
      <ModalEditarUsuarios 
        isOpen={isNewUserOpen} 
        onClose={() => setIsNewUserOpen(false)} 
        usuario={null}
        onSave={handleUserSaved}
        onError={(message) => showToast(message, 'error')}
        token={token}
      />

    </div>
  );
}
