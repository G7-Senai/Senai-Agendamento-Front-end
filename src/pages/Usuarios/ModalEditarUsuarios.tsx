import React, { useState, useEffect } from 'react';
import type { AppUser, UserFormData, ApiUserRole, UserStatus, Unit } from '../../types';
import './ModalDetalhesUsuarios.css';

const STATUS_OPTIONS: UserStatus[] = ['ATIVO', 'INATIVO'];

const formatCPFOrCNPJ = (value: string): string => {
  const numbers = value.replace(/\D/g, '').slice(0, 14);
  if (numbers.length <= 11) {
    // Formata como CPF: 000.000.000-00
    if (numbers.length <= 3) return numbers;
    if (numbers.length <= 6) return `${numbers.slice(0, 3)}.${numbers.slice(3)}`;
    if (numbers.length <= 9) return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6)}`;
    return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6, 9)}-${numbers.slice(9)}`;
  }
  // Formata como CNPJ: 00.000.000/0000-00
  return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5, 8)}/${numbers.slice(8, 12)}-${numbers.slice(12)}`;
};

const ROLE_OPTIONS: { value: ApiUserRole; label: string }[] = [
  { value: 'EMPLOYEE', label: 'Funcionário' },
  { value: 'STUDENT', label: 'Aluno' },
  { value: 'TEMPORARY', label: 'Convidado' },
];

interface CurrentUserInfo {
  role: string | null;
  main_unit_id: string | null;
  adminUnitIds: string[];
  adminUnits: { id: string; name?: string; nome?: string }[];
}

const getCurrentUserInfo = (): CurrentUserInfo | null => {
  try {
    const token = localStorage.getItem('accessToken');
    if (!token) return null;
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const payload = JSON.parse(new TextDecoder().decode(bytes)) as {
      role?: string;
      unit_id?: string;
      main_unit_id?: string;
      adminUnitIds?: string[];
      adminUnits?: { id: string; name?: string; nome?: string }[];
    };
    const adminUnitIds = payload.adminUnitIds ?? [];
    const adminUnits = payload.adminUnits ?? [];
    return {
      role: payload.role ?? null,
      main_unit_id: payload.unit_id ?? adminUnitIds[0] ?? null,
      adminUnitIds,
      adminUnits,
    };
  } catch { return null; }
};

const canEditUser = (targetUser: AppUser | null, currentUserInfo: CurrentUserInfo | null): boolean => {
  if (!currentUserInfo) return false;
  if (currentUserInfo.role === 'SUPERADMIN') return true;
  if (currentUserInfo.role === 'ADMIN') {
    if (targetUser?.role === 'ADMIN' || targetUser?.role === 'SUPERADMIN') return false;
    const adminIds = currentUserInfo.adminUnitIds ?? [];
    if (adminIds.includes(targetUser?.main_unit_id ?? '') || targetUser?.main_unit_id === currentUserInfo.main_unit_id) {
      return true;
    }
    return false;
  }
  return false;
};

interface ModalEditarUsuariosProps {
  isOpen: boolean;
  onClose: () => void;
  usuario: AppUser | null;
  onSave: (payload: { action: string }) => void;
  onError?: (message: string) => void;
  token: string | null;
}

export function ModalEditarUsuarios({ isOpen, onClose, usuario, onSave, onError, token }: ModalEditarUsuariosProps): React.JSX.Element | null {
  const [formData, setFormData] = useState<UserFormData>({
    name: '', email: '', identifier: '', role: 'EMPLOYEE', status: 'ATIVO',
    birthdate: '', password: '', main_unit_id: '',
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [unitsError, setUnitsError] = useState<string>('');
  const [currentUserInfo, setCurrentUserInfo] = useState<CurrentUserInfo | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [, setPermissionDenied] = useState(false);

  useEffect(() => { setCurrentUserInfo(getCurrentUserInfo()); }, []);

  useEffect(() => {
    if (isOpen && currentUserInfo) {
      const fetchUnits = async (): Promise<void> => {
        try {
          if (currentUserInfo.role === 'ADMIN') {
            const adminUnits = currentUserInfo.adminUnits ?? [];
            if (adminUnits.length > 0) {
              setUnits(adminUnits as Unit[]);
              setFormData((prev) => ({ ...prev, main_unit_id: prev.main_unit_id || adminUnits[0].id }));
            } else if (currentUserInfo.main_unit_id) {
              setUnits([{ id: currentUserInfo.main_unit_id, nome: 'Minha unidade', endereco: '', cnpj: '', status: 'ATIVO' }]);
              setFormData((prev) => ({ ...prev, main_unit_id: prev.main_unit_id || currentUserInfo.main_unit_id! }));
            }
            return;
          }
          const params = new URLSearchParams({ limit: '100', status: 'ATIVO' });
          const response = await fetch(`/api/units?${params.toString()}`, {
            headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          });
          if (response.ok) {
            const data = await response.json();
            if (data.data && Array.isArray(data.data)) setUnits(data.data);
            else if (Array.isArray(data)) setUnits(data);
            else setUnits([]);
          } else {
            setUnitsError('Falha ao carregar unidades. Verifique suas permissões.');
          }
        } catch (error) {
          setUnitsError('Erro ao carregar unidades: ' + (error as Error).message);
        }
      };
      fetchUnits();
    }
  }, [isOpen, token, currentUserInfo]);

  useEffect(() => {
    if (usuario) {
      if (!canEditUser(usuario, currentUserInfo)) {
        setPermissionDenied(true);
        setErrorMessage('Você não tem permissão para editar este usuário.');
      } else {
        setPermissionDenied(false);
      }
      setFormData({
        name: usuario.name ?? '', email: usuario.email ?? '', identifier: usuario.identifier ?? '',
        role: usuario.role ?? 'EMPLOYEE', status: usuario.status ?? 'ATIVO',
        birthdate: usuario.birthdate ? usuario.birthdate.split('T')[0] : '',
        password: '', main_unit_id: usuario.main_unit_id ?? '',
      });
    } else {
      setPermissionDenied(false);
      const defaultUnitId = currentUserInfo?.adminUnitIds?.[0] ?? currentUserInfo?.main_unit_id ?? '';
      setFormData({
        name: '', email: '', identifier: '', role: 'EMPLOYEE', status: 'ATIVO',
        birthdate: '', password: '', main_unit_id: defaultUnitId,
      });
    }
    setErrorMessage('');
    setUnitsError('');
  }, [usuario, isOpen, currentUserInfo]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>): void => {
    const { name, value } = e.target;
    const processedValue = name === 'identifier' ? formatCPFOrCNPJ(value) : value;
    setFormData((prev) => ({ ...prev, [name]: processedValue }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');
    try {
      if (!formData.name.trim()) throw new Error('Nome é obrigatório.');
      if (!formData.email.trim()) throw new Error('E-mail é obrigatório.');
      if (!formData.identifier.trim()) throw new Error('Identificador (CPF/CNPJ) é obrigatório.');
      const idDigits = formData.identifier.replace(/\D/g, '').length;
      if (idDigits !== 11 && idDigits !== 14) throw new Error('Informe um CPF (11 dígitos) ou CNPJ (14 dígitos) válido.');
      if (!formData.main_unit_id) throw new Error('Unidade Principal é obrigatória.');
      if (!usuario && !formData.password.trim()) throw new Error('Senha é obrigatória para novos usuários.');

      const birthdate = formData.birthdate ? new Date(formData.birthdate) : null;
      if (birthdate && Number.isNaN(birthdate.getTime())) throw new Error('Data de nascimento inválida.');

      const payload: Record<string, unknown> = {
        name: formData.name, email: formData.email, identifier: formData.identifier,
        role: formData.role, status: formData.status, birthdate,
        main_unit_id: formData.main_unit_id,
      };
      if (!usuario) payload.password = formData.password;

      if (usuario) {
        const response = await fetch(`/api/users/update/${usuario.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          body: JSON.stringify(payload),
        });
        if (!response.ok) {
          const errorData = await response.json();
          if (response.status === 409) throw new Error('Este e-mail ou identificador já está em uso.');
          if (response.status === 403) throw new Error('Você não tem permissão para editar este usuário.');
          throw new Error((errorData as { message?: string }).message ?? 'Falha ao atualizar usuário.');
        }
      } else {
        const response = await fetch('/api/users/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          body: JSON.stringify(payload),
        });
        if (!response.ok) {
          const errorData = await response.json();
          if (response.status === 409) throw new Error('Este e-mail ou identificador já está em uso.');
          if (response.status === 403) throw new Error('Você não tem permissão para criar usuários.');
          throw new Error((errorData as { message?: string }).message ?? 'Falha ao criar usuário.');
        }
      }

      onSave({ action: usuario ? 'updated' : 'created' });
    } catch (error) {
      const message = (error as Error).message ?? 'Erro inesperado ao salvar usuário.';
      setErrorMessage(message);
      onError?.(message);
    } finally { setIsLoading(false); }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-container-user-edit">
        <div className="modal-header-simple">
          <div>
            <h3>{usuario ? 'Editar Usuário' : 'Novo Usuário'}</h3>
            <p style={{ fontSize: '12px', color: '#6B7280', margin: 0 }}>
              {usuario ? 'Atualize as informações do usuário' : 'Preencha os dados para cadastrar'}
            </p>
          </div>
          <button className="close-btn" onClick={onClose} disabled={isLoading}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {errorMessage && (
          <div style={{ padding: '12px 16px', margin: '16px 16px 0 16px', backgroundColor: '#FEE2E2', borderLeft: '4px solid #DC2626', borderRadius: '4px', color: '#991B1B', fontSize: '14px' }}>
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group full">
              <label>Nome Completo *</label>
              <input type="text" name="name" value={formData.name} onChange={handleInputChange} placeholder="Nome do usuário" disabled={isLoading} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Identificador (CPF/CNPJ) *</label>
                <input type="text" name="identifier" value={formData.identifier} onChange={handleInputChange} placeholder="CPF ou CNPJ" disabled={isLoading} />
              </div>
              <div className="form-group">
                <label>Data de Nascimento</label>
                <input type="date" name="birthdate" value={formData.birthdate} onChange={handleInputChange} max={new Date().toISOString().split('T')[0]} min="1900-01-01" disabled={isLoading} />
              </div>
            </div>
            <div className="form-group full">
              <label>E-mail *</label>
              <input type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="email@senai.br" disabled={isLoading} />
            </div>
            {!usuario && (
              <div className="form-group full">
                <label>Senha *</label>
                <input type="password" name="password" value={formData.password} onChange={handleInputChange} placeholder="Digite uma senha segura" disabled={isLoading} />
              </div>
            )}
            <div className="form-group full">
              <label>Unidade Principal *</label>
              {unitsError && <p style={{ fontSize: '12px', color: '#DC2626', marginBottom: '8px' }}>⚠️ {unitsError}</p>}
              <select name="main_unit_id" value={formData.main_unit_id} onChange={handleInputChange} disabled={isLoading || units.length === 0}>
                <option value="">{units.length === 0 ? 'Nenhuma unidade disponível' : 'Selecione uma unidade'}</option>
                {units.map((unit) => (
                  <option key={unit.id} value={unit.id}>{unit.name ?? unit.nome}</option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Cargo *</label>
                <select name="role" value={formData.role} onChange={handleInputChange} disabled={isLoading}>
                  {ROLE_OPTIONS.map((roleOption) => (
                    <option key={roleOption.value} value={roleOption.value}>{roleOption.label}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Status *</label>
                <select name="status" value={formData.status} onChange={handleInputChange} disabled={isLoading}>
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>{status === 'ATIVO' ? 'Ativo' : 'Inativo'}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="modal-footer-details">
            <button type="button" className="btn-text" onClick={onClose} disabled={isLoading}>Cancelar</button>
            <button type="submit" className="btn-primary-dark" disabled={isLoading}>
              {isLoading
                ? <><i className="fa-solid fa-spinner" style={{ animation: 'spin 1s linear infinite', marginRight: '8px' }}></i>Salvando...</>
                : usuario ? 'Salvar Alterações' : 'Cadastrar Usuário'
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}