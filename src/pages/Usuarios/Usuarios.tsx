import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from '../../components/Sidebar';
import { ModalDetalhesUsuarios } from './ModalDetalhesUsuarios';
import { ModalEditarUsuarios } from './ModalEditarUsuarios';
import type { AppUser, PaginationMeta } from '../../types';
import './Usuarios.css';

const PAGE_SIZE = 10;
const STATUS_LABELS: Record<string, string> = { ATIVO: 'Ativo', INATIVO: 'Inativo' };
const ROLE_LABELS: Record<string, string> = { SUPERADMIN: 'Super Admin', ADMIN: 'Admin', USER: 'Usuário' };

interface CurrentUserInfo {
  role: string | null;
  main_unit_id: string | null;
  adminUnitIds: string[];
}

interface Toast {
  message: string;
  type: 'success' | 'error';
}

const getCurrentUserInfo = (): CurrentUserInfo | null => {
  try {
    const token = localStorage.getItem('accessToken');
    if (!token) return null;
    const b64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)))) as { role?: string; main_unit_id?: string; adminUnitIds?: string[] };
    return { role: payload.role ?? null, main_unit_id: payload.main_unit_id ?? null, adminUnitIds: payload.adminUnitIds ?? [] };
  } catch { return null; }
};

const getCurrentUserRole = (): string | null => {
  try {
    const token = localStorage.getItem('accessToken');
    if (!token) return null;
    const b64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)))) as { role?: string };
    return payload.role ?? null;
  } catch { return null; }
};

export function Usuarios(): React.JSX.Element {
  const navigate = useNavigate();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, total: 0, totalPages: 1 });
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);
  const [isEditOpen, setIsEditOpen] = useState<boolean>(false);
  const [isNewUserOpen, setIsNewUserOpen] = useState<boolean>(false);
  const [selectedUser, setSelectedUser] = useState<AppUser | null>(null);

  const token = localStorage.getItem('accessToken');

  const showToast = (message: string, type: 'success' | 'error' = 'success'): void => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToast({ message, type });
    toastTimeoutRef.current = setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    return () => { if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current); };
  }, []);

  useEffect(() => {
    const userRole = getCurrentUserRole();
    if (userRole !== 'SUPERADMIN' && userRole !== 'ADMIN') navigate('/dashboard');
  }, [navigate]);

  const fetchUsers = useCallback(async (): Promise<void> => {
    setIsLoading(true); setErrorMessage('');
    try {
      const params = new URLSearchParams({ page: String(meta.page), limit: String(PAGE_SIZE) });
      if (searchTerm.trim()) params.set('name', searchTerm.trim());
      if (statusFilter) params.set('status', statusFilter);

      const response = await fetch(`/api/users/all?${params.toString()}`, {
        cache: 'no-store',
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) throw new Error('Acesso negado. Verifique suas permissões.');
        throw new Error('Falha ao carregar usuários.');
      }

      const result = await response.json();

      const filterNonAdmins = (list: AppUser[]): AppUser[] => list.filter((u) => u.role !== 'ADMIN' && u.role !== 'SUPERADMIN');
      const filterByUnitScope = (list: AppUser[]): AppUser[] => {
        const currentUser = getCurrentUserInfo();
        if (!currentUser) return list;
        if (currentUser.role === 'SUPERADMIN') return list;
        if (currentUser.role === 'ADMIN' && currentUser.adminUnitIds.length > 0) {
          return list.filter((u) => currentUser.adminUnitIds.includes(u.main_unit_id));
        }
        return list;
      };
      const filterBySearch = (list: AppUser[]): AppUser[] => {
        const term = searchTerm.trim().toLowerCase();
        if (!term) return list;
        return list.filter((u) => (u.name ?? '').toLowerCase().includes(term) || (u.email ?? '').toLowerCase().includes(term));
      };

      if (Array.isArray(result)) {
        const filtered = filterBySearch(filterByUnitScope(filterNonAdmins(result)));
        setUsers(filtered);
        setMeta((prev) => ({ ...prev, total: filtered.length, totalPages: 1 }));
      } else {
        const filtered = filterBySearch(filterByUnitScope(filterNonAdmins(result.data ?? [])));
        setUsers(filtered);
        setMeta((prev) => ({ ...prev, total: filtered.length, totalPages: result.meta?.totalPages ?? 1 }));
      }
    } catch (error) {
      const message = (error as Error).message ?? 'Erro inesperado ao buscar usuários.';
      setUsers([]); setErrorMessage(message); showToast(message, 'error');
    } finally { setIsLoading(false); }
  }, [meta.page, searchTerm, statusFilter, token]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const canDeactivateUser = (targetUser: AppUser): boolean => {
    const currentUser = getCurrentUserInfo();
    if (currentUser?.role === 'SUPERADMIN') return true;
    if (currentUser?.role === 'ADMIN') {
      if (targetUser.role === 'ADMIN' || targetUser.role === 'SUPERADMIN') return false;
      return !!targetUser.main_unit_id && currentUser.adminUnitIds.includes(targetUser.main_unit_id);
    }
    return false;
  };

  const handleToggleStatus = (user: AppUser): void => {
    if (!canDeactivateUser(user)) { showToast('Você não tem permissão para alterar o status deste usuário.', 'error'); return; }
    const isActive = user.status === 'ATIVO';
    const action = isActive ? 'desativar' : 'reativar';
    if (window.confirm(`Tem certeza que deseja ${action} ${user.name}?`)) {
      toggleUserStatus(user);
    }
  };

  const toggleUserStatus = async (user: AppUser): Promise<void> => {
    const isActive = user.status === 'ATIVO';
    const newStatus = isActive ? 'INATIVO' : 'ATIVO';
    try {
      const url = isActive
        ? `/api/users/deactivate/${user.id}`
        : `/api/users/update/${user.id}`;
      const options: RequestInit = {
        method: 'PATCH',
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), 'Content-Type': 'application/json' },
        ...(isActive ? {} : { body: JSON.stringify({ status: newStatus }) }),
      };
      const response = await fetch(url, options);
      if (!response.ok) throw new Error(`Falha ao ${isActive ? 'desativar' : 'reativar'} usuário.`);
      setUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, status: newStatus } : u));
      setErrorMessage(''); showToast(`Usuário ${isActive ? 'desativado' : 'reativado'} com sucesso.`);
    } catch (error) {
      const message = (error as Error).message ?? 'Erro ao alterar status do usuário.';
      setErrorMessage(message); showToast(message, 'error');
    }
  };

  const handleUserSaved = (payload: { action: string }): void => {
    setIsEditOpen(false); setIsNewUserOpen(false); setSelectedUser(null); fetchUsers();
    if (payload?.action === 'created') showToast('Usuário cadastrado com sucesso.');
    if (payload?.action === 'updated') showToast('Usuário atualizado com sucesso.');
  };

  const getRoleClass = (role: string): string => {
    if (role === 'SUPERADMIN') return 'badge-role admin';
    if (role === 'ADMIN') return 'badge-role func';
    if (role === 'USER') return 'badge-role aluno';
    return 'badge-role convidado';
  };

  const getStatusClass = (status: string): string =>
    status === 'ATIVO' ? 'status-badge ativo' : 'status-badge inativo';

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="content-area">

        {toast && (
          <div className="toast-container">
            <div className={`toast ${toast.type}`}>{toast.message}</div>
          </div>
        )}

        <header className="page-header-row">
          <div>
            <h1>Gestão de Usuários</h1>
            <p>{meta.total} usuários cadastrados</p>
          </div>
          <button className="btn-primary-dark" onClick={() => setIsNewUserOpen(true)}>
            <i className="fa-solid fa-plus"></i> Novo Usuário
          </button>
        </header>

        <section className="filter-card">
          <div className="filter-grid">
            <div className="filter-group">
              <label>Buscar por Nome/Email</label>
              <div className="input-icon-wrapper">
                <i className="fa-solid fa-magnifying-glass"></i>
                <input type="text" placeholder="Digite o nome ou e-mail..." value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setMeta((p) => ({ ...p, page: 1 })); }} />
              </div>
            </div>
            <div className="filter-group">
              <label>Filtrar por Status</label>
              <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setMeta((p) => ({ ...p, page: 1 })); }}>
                <option value="">Todos os Status</option>
                <option value="ATIVO">Ativo</option>
                <option value="INATIVO">Inativo</option>
              </select>
            </div>
          </div>
        </section>

        <section className="table-card">
          <div className="table-responsive">
            <table className="blue-header-table">
              <thead>
                <tr>
                  <th style={{ width: '30%' }}>NOME</th>
                  <th>E-MAIL</th><th>IDENTIFICADOR</th><th>FUNÇÃO</th><th>STATUS</th>
                  <th style={{ textAlign: 'right' }}>AÇÕES</th>
                </tr>
              </thead>
              <tbody>
                {isLoading && <tr><td colSpan={6} style={{ textAlign: 'center', padding: '30px' }}>Carregando usuários...</td></tr>}
                {!isLoading && errorMessage && <tr><td colSpan={6} style={{ textAlign: 'center', padding: '30px', color: '#B91C1C' }}>{errorMessage}</td></tr>}
                {!isLoading && users.length === 0 && !errorMessage && (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: '30px', color: '#6B7280' }}>Nenhum usuário encontrado.</td></tr>
                )}
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="unit-info-cell">
                        <div className="unit-icon"><i className="fa-regular fa-user"></i></div>
                        <div className="unit-text">
                          <strong>{user.name}</strong>
                          <span style={{ fontSize: '12px', color: '#6B7280' }}>{user.email}</span>
                        </div>
                      </div>
                    </td>
                    <td>{user.email}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>{user.identifier}</td>
                    <td><span className={getRoleClass(user.role)}>{ROLE_LABELS[user.role] ?? user.role}</span></td>
                    <td><span className={getStatusClass(user.status)}>{STATUS_LABELS[user.status] ?? user.status}</span></td>
                    <td className="actions-cell" style={{ textAlign: 'right' }}>
                      <i className="fa-regular fa-eye action-btn view" title="Detalhes"
                        onClick={() => { setSelectedUser(user); setIsDetailsOpen(true); setIsEditOpen(false); }}></i>
                      <i className="fa-regular fa-pen-to-square action-btn" title="Editar"
                        onClick={() => { setSelectedUser(user); setIsEditOpen(true); setIsDetailsOpen(false); }}></i>
                      <i
                        className={`fa-regular ${user.status === 'ATIVO' ? 'fa-trash-can action-btn delete' : 'fa-circle-check action-btn reactivate'} ${!canDeactivateUser(user) ? 'disabled' : ''}`}
                        title={!canDeactivateUser(user) ? 'Sem permissão' : user.status === 'ATIVO' ? 'Desativar' : 'Reativar'}
                        onClick={() => canDeactivateUser(user) && handleToggleStatus(user)}
                        style={{ cursor: canDeactivateUser(user) ? 'pointer' : 'not-allowed', opacity: canDeactivateUser(user) ? 1 : 0.5 }}
                      ></i>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="pagination-row">
          <button className="btn-page" onClick={() => setMeta((p) => ({ ...p, page: p.page - 1 }))} disabled={meta.page <= 1 || isLoading}>Anterior</button>
          <span>Página {meta.page} de {meta.totalPages || 1}</span>
          <button className="btn-page" onClick={() => setMeta((p) => ({ ...p, page: p.page + 1 }))} disabled={meta.page >= (meta.totalPages || 1) || isLoading}>Próxima</button>
        </div>
      </main>

      <ModalDetalhesUsuarios isOpen={isDetailsOpen} onClose={() => setIsDetailsOpen(false)} usuario={selectedUser}
        onEdit={(user) => { setSelectedUser(user); setIsEditOpen(true); setIsDetailsOpen(false); }} />

      <ModalEditarUsuarios isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} usuario={selectedUser}
        onSave={handleUserSaved} onError={(message) => showToast(message, 'error')} token={token} />

      <ModalEditarUsuarios isOpen={isNewUserOpen} onClose={() => setIsNewUserOpen(false)} usuario={null}
        onSave={handleUserSaved} onError={(message) => showToast(message, 'error')} token={token} />
    </div>
  );
}