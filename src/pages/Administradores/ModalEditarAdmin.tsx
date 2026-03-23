import React, { useState, useEffect } from 'react';
import type { Admin, Unit } from '../../types';
import './ModalNovoAdmin.css';

interface AdminEditFormData {
  name: string;
  email: string;
  identifier: string;
  password: string;
  birthdate: string;
  unit_ids: string[];
}

interface ValidationErrors {
  [key: string]: string;
}

interface ModalEditarAdminProps {
  isOpen: boolean;
  onClose: () => void;
  admin: Admin | null;
  onSuccess: () => void;
  onDelete: () => Promise<void>;
}

const formatCPF = (value: string): string => {
  const numbers = value.replace(/\D/g, '').slice(0, 11);
  if (numbers.length <= 3) return numbers;
  if (numbers.length <= 6) return `${numbers.slice(0, 3)}.${numbers.slice(3)}`;
  if (numbers.length <= 9) return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6)}`;
  return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6, 9)}-${numbers.slice(9)}`;
};

export function ModalEditarAdmin({ isOpen, onClose, admin, onSuccess, onDelete }: ModalEditarAdminProps): React.JSX.Element | null {
  const [formData, setFormData] = useState<AdminEditFormData>({
    name: '', email: '', identifier: '', password: '', birthdate: '', unit_ids: [],
  });
  const [units, setUnits] = useState<Unit[]>([]);
  const [loadingUnits, setLoadingUnits] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});

  const token = localStorage.getItem('accessToken');

  useEffect(() => {
    if (isOpen && admin) {
      const membershipUnitIds = admin.user_memberships?.map((m) => m.unit_id) ?? [];
      const initialUnitIds = membershipUnitIds.length > 0
        ? membershipUnitIds
        : admin.main_unit ? [admin.main_unit.id] : [];

      setFormData({
        name: admin.name ?? '',
        email: admin.email ?? '',
        identifier: admin.identifier ?? '',
        password: '',
        birthdate: admin.birthdate ? admin.birthdate.split('T')[0] : '',
        unit_ids: initialUnitIds,
      });
      setError('');
      setValidationErrors({});
      fetchUnits();
    }
  }, [isOpen, admin]);

  const fetchUnits = async (): Promise<void> => {
    setLoadingUnits(true);
    try {
      const response = await fetch('/api/units?limit=100', {
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      });
      if (!response.ok) throw new Error('Erro ao buscar unidades');
      const result = await response.json();
      setUnits(result.data ?? result ?? []);
    } catch {
      setError('Não foi possível carregar as unidades.');
    } finally {
      setLoadingUnits(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = e.target;
    const processedValue = name === 'identifier' ? formatCPF(value) : value;
    setFormData((prev) => ({ ...prev, [name]: processedValue }));
    if (validationErrors[name]) {
      setValidationErrors((prev) => { const n = { ...prev }; delete n[name]; return n; });
    }
  };

  const toggleUnit = (unitId: string): void => {
    setFormData((prev) => {
      const isSelected = prev.unit_ids.includes(unitId);
      const newUnitIds = isSelected
        ? prev.unit_ids.filter((id) => id !== unitId)
        : [...prev.unit_ids, unitId];
      return { ...prev, unit_ids: newUnitIds };
    });
    if (validationErrors.unit_ids) {
      setValidationErrors((prev) => { const n = { ...prev }; delete n.unit_ids; return n; });
    }
  };

  const validateForm = (): boolean => {
    const errors: ValidationErrors = {};
    if (!formData.name.trim()) errors.name = 'Nome é obrigatório';
    if (!formData.email.trim()) errors.email = 'Email é obrigatório';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) errors.email = 'Email inválido';
    if (!formData.identifier.trim()) errors.identifier = 'CPF é obrigatório';
    else if (formData.identifier.replace(/\D/g, '').length !== 11) errors.identifier = 'CPF deve ter 11 dígitos';
    if (formData.password && formData.password.length < 8) errors.password = 'Senha deve ter no mínimo 8 caracteres';
    if (formData.unit_ids.length === 0) errors.unit_ids = 'Selecione pelo menos uma unidade';
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    setError('');
    try {
      const payload: Record<string, unknown> = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        identifier: formData.identifier.trim(),
        unit_ids: formData.unit_ids,
      };
      if (formData.password) payload.password = formData.password;
      if (formData.birthdate) payload.birthdate = new Date(formData.birthdate).toISOString();

      const response = await fetch(`/api/admins/${admin!.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        if (response.status === 409) throw new Error('Email ou CPF já cadastrado no sistema.');
        if (response.status === 403) throw new Error('Acesso negado. Você não tem permissão para editar administradores.');
        if (response.status === 404) throw new Error('Administrador não encontrado.');
        throw new Error((errorData as { message?: string }).message ?? 'Erro ao atualizar administrador.');
      }

      onSuccess?.();
      onClose();
    } catch (err) {
      setError((err as Error).message ?? 'Erro inesperado ao atualizar administrador.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const activeUnits = units.filter((u) => u.status === 'ATIVO');

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <div><h2>Editar Administrador</h2><p>Atualize os dados do administrador</p></div>
          <button className="close-btn" onClick={onClose} disabled={loading}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-error"><i className="fa-solid fa-circle-exclamation"></i> {error}</div>}

            <h3 className="section-title">Informações Pessoais</h3>

            <div className="form-group full-width">
              <label>Nome Completo *</label>
              <input type="text" name="name" value={formData.name} onChange={handleInputChange} placeholder="Ex: Maria Oliveira" className={validationErrors.name ? 'input-error' : ''} disabled={loading} />
              {validationErrors.name && <span className="error-text">{validationErrors.name}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Email *</label>
                <input type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="admin@senai.br" className={validationErrors.email ? 'input-error' : ''} disabled={loading} />
                {validationErrors.email && <span className="error-text">{validationErrors.email}</span>}
              </div>
              <div className="form-group">
                <label>CPF *</label>
                <input type="text" name="identifier" value={formData.identifier} onChange={handleInputChange} placeholder="000.000.000-00" className={validationErrors.identifier ? 'input-error' : ''} disabled={loading} />
                {validationErrors.identifier && <span className="error-text">{validationErrors.identifier}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Nova Senha (deixe em branco para manter)</label>
                <input type="password" name="password" value={formData.password} onChange={handleInputChange} placeholder="Mínimo 8 caracteres" className={validationErrors.password ? 'input-error' : ''} disabled={loading} />
                {validationErrors.password && <span className="error-text">{validationErrors.password}</span>}
              </div>
              <div className="form-group">
                <label>Data de Nascimento</label>
                <input type="date" name="birthdate" value={formData.birthdate} onChange={handleInputChange} max={new Date().toISOString().split('T')[0]} min="1900-01-01" disabled={loading} />
              </div>
            </div>

            <h3 className="section-title" style={{ marginTop: '24px' }}>Unidades Vinculadas *</h3>
            <div className="form-group full-width">
              <label>Selecione as unidades onde este admin terá acesso</label>
              {loadingUnits ? (
                <div className="loading-units">Carregando unidades...</div>
              ) : (
                <div
                  style={{
                    border: `1px solid ${validationErrors.unit_ids ? '#EF4444' : '#D1D5DB'}`,
                    borderRadius: '6px',
                    maxHeight: '180px',
                    overflowY: 'auto',
                    padding: '4px 0',
                  }}
                >
                  {activeUnits.length === 0 && (
                    <div style={{ padding: '12px', textAlign: 'center', color: '#6B7280', fontSize: '13px' }}>
                      Nenhuma unidade ativa encontrada.
                    </div>
                  )}
                  {activeUnits.map((unit) => {
                    const isChecked = formData.unit_ids.includes(unit.id);
                    return (
                      <label
                        key={unit.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '8px 12px',
                          cursor: loading ? 'not-allowed' : 'pointer',
                          backgroundColor: isChecked ? '#EFF6FF' : 'transparent',
                          borderBottom: '1px solid #F3F4F6',
                          fontSize: '14px',
                          color: '#111827',
                          transition: 'background-color 0.15s',
                        }}
                        onMouseEnter={(e) => { if (!isChecked) (e.currentTarget as HTMLElement).style.backgroundColor = '#F9FAFB'; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = isChecked ? '#EFF6FF' : 'transparent'; }}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleUnit(unit.id)}
                          disabled={loading}
                          style={{ accentColor: '#00458E', width: '16px', height: '16px', cursor: loading ? 'not-allowed' : 'pointer' }}
                        />
                        <span>{unit.nome ?? unit.name}</span>
                      </label>
                    );
                  })}
                </div>
              )}
              {formData.unit_ids.length > 0 && (
                <span style={{ color: '#6B7280', fontSize: '12px', marginTop: '4px' }}>
                  {formData.unit_ids.length} unidade(s) selecionada(s)
                </span>
              )}
              {validationErrors.unit_ids && <span className="error-text">{validationErrors.unit_ids}</span>}
            </div>
          </div>

          <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
            <button
              type="button"
              className="btn-cancel"
              onClick={() => {
                const confirmacao = window.confirm(`Tem certeza que deseja EXCLUIR PERMANENTEMENTE o administrador "${admin?.name}"?\n\nEsta ação não pode ser desfeita!`);
                if (confirmacao) onDelete?.();
              }}
              disabled={loading}
              style={{ background: '#B91C1C', color: 'white', borderColor: '#B91C1C' }}
            >
              <i className="fa-regular fa-trash-can" style={{ marginRight: '6px' }}></i>
              Excluir
            </button>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button type="button" className="btn-cancel" onClick={onClose} disabled={loading}>Cancelar</button>
              <button type="submit" className="btn-confirm" disabled={loading || loadingUnits}>
                {loading ? 'Salvando...' : 'Salvar Alterações'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
