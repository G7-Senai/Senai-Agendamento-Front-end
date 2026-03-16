import React, { useState, useEffect } from 'react';
import './ModalNovaUnidade.css';

interface UnitFormData {
  nome: string;
  endereco: string;
  cnpj: string;
}

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface ValidationErrors {
  [key: string]: string;
}

interface ModalNovaUnidadeProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const formatCNPJ = (value: string): string => {
  const numbers = value.replace(/\D/g, '');
  if (numbers.length > 14) return numbers.slice(0, 14);
  if (numbers.length <= 2) return numbers;
  if (numbers.length <= 5) return `${numbers.slice(0, 2)}.${numbers.slice(2)}`;
  if (numbers.length <= 8) return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5)}`;
  if (numbers.length <= 12) return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5, 8)}/${numbers.slice(8)}`;
  return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5, 8)}/${numbers.slice(8, 12)}-${numbers.slice(12)}`;
};

const isValidCNPJ = (cnpj: string): boolean => {
  const cnpjRegex = /^(\d{14}|\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})$/;
  return cnpjRegex.test(cnpj);
};

export function ModalNovaUnidade({ isOpen, onClose, onSuccess }: ModalNovaUnidadeProps): React.JSX.Element | null {
  const [formData, setFormData] = useState<UnitFormData>({ nome: '', endereco: '', cnpj: '' });
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [selectedAdmins, setSelectedAdmins] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});

  useEffect(() => {
    if (isOpen) {
      setError(''); setSuccess(''); setValidationErrors({});
      fetchAdmins();
    }
  }, [isOpen]);

  const fetchAdmins = async (): Promise<void> => {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) { setError('Token de autenticação não encontrado'); return; }

      const response = await fetch('/api/users/all', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data: AdminUser[] = await response.json();
        setAdmins(data.filter((user) => user.role === 'ADMIN'));
      } else {
        setError(`Erro ao buscar administradores: ${response.statusText}`);
      }
    } catch (err) {
      setError('Erro ao conectar com o servidor. Verifique se o backend está rodando em http://localhost:3001');
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = e.target;
    const processedValue = name === 'cnpj' ? formatCNPJ(value) : value;
    setFormData((prev) => ({ ...prev, [name]: processedValue }));
    validateField(name, processedValue);
  };

  const validateField = (name: string, value: string): void => {
    const errors = { ...validationErrors };
    if (name === 'nome') { if (!value.trim()) errors.nome = 'Nome é obrigatório'; else delete errors.nome; }
    if (name === 'endereco') { if (!value.trim()) errors.endereco = 'Endereço é obrigatório'; else delete errors.endereco; }
    if (name === 'cnpj') {
      if (!value.trim()) errors.cnpj = 'CNPJ é obrigatório';
      else if (!isValidCNPJ(value)) errors.cnpj = 'CNPJ deve ter 14 dígitos válidos';
      else delete errors.cnpj;
    }
    setValidationErrors(errors);
  };

  const handleAdminToggle = (adminId: string): void => {
    setSelectedAdmins((prev) => prev.includes(adminId) ? prev.filter((id) => id !== adminId) : [...prev, adminId]);
  };

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    const errors: ValidationErrors = {};
    if (!formData.nome.trim()) errors.nome = 'Nome é obrigatório';
    if (!formData.endereco.trim()) errors.endereco = 'Endereço é obrigatório';
    if (!formData.cnpj.trim()) errors.cnpj = 'CNPJ é obrigatório';
    else if (!isValidCNPJ(formData.cnpj)) errors.cnpj = 'CNPJ deve ter 14 dígitos válidos';
    if (Object.keys(errors).length > 0) { setValidationErrors(errors); setError('Por favor, preencha todos os campos obrigatórios corretamente'); return; }

    setLoading(true); setError(''); setSuccess('');
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) { setError('Token de autenticação não encontrado. Faça login novamente.'); setLoading(false); return; }

      const payload = {
        nome: formData.nome.trim(),
        endereco: formData.endereco.trim(),
        cnpj: formData.cnpj.replace(/\D/g, ''),
      };

      const response = await fetch('/api/units', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setFormData({ nome: '', endereco: '', cnpj: '' });
        setSelectedAdmins([]); setValidationErrors({});
        setSuccess('Unidade criada com sucesso!');
        setTimeout(() => { onSuccess(); onClose(); }, 1500);
      } else {
        let errorMessage = 'Erro ao criar unidade';
        try {
          const errorData = await response.json();
          if (response.status === 409 || (errorData.message && errorData.message.includes('CNPJ'))) {
            errorMessage = 'CNPJ já cadastrado no sistema';
            setValidationErrors((prev) => ({ ...prev, cnpj: 'CNPJ já existe' }));
          } else if (Array.isArray(errorData.message)) errorMessage = errorData.message.join(', ');
          else if (errorData.message) errorMessage = errorData.message;
        } catch { errorMessage = `Erro ${response.status}: ${response.statusText}`; }
        setError(errorMessage);
      }
    } catch { setError('Erro ao conectar com o servidor.'); } finally { setLoading(false); }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h2>Nova Unidade</h2>
          <button className="close-btn" onClick={onClose}><i className="fa-solid fa-xmark"></i></button>
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group full-width">
              <label>Nome da Unidade *</label>
              <input type="text" name="nome" value={formData.nome} onChange={handleInputChange} placeholder="Ex: SENAI - São Paulo" required className={validationErrors.nome ? 'input-error' : ''} />
              {validationErrors.nome && <span className="error-text">{validationErrors.nome}</span>}
            </div>
            <div className="form-group full-width">
              <label>Endereço *</label>
              <input type="text" name="endereco" value={formData.endereco} onChange={handleInputChange} placeholder="Ex: Rua São Paulo, 123, São Paulo - SP" required className={validationErrors.endereco ? 'input-error' : ''} />
              {validationErrors.endereco && <span className="error-text">{validationErrors.endereco}</span>}
            </div>
            <div className="form-group full-width">
              <label>CNPJ *</label>
              <input type="text" name="cnpj" value={formData.cnpj} onChange={handleInputChange} placeholder="Ex: 12.345.678/0001-90" required className={validationErrors.cnpj ? 'input-error' : ''} />
              {validationErrors.cnpj && <span className="error-text">{validationErrors.cnpj}</span>}
            </div>
            <div className="administrators-section">
              <h3 className="section-title">Administradores da Unidade</h3>
              <p className="section-description">Selecione os administradores que irão gerenciar esta unidade</p>
              <div className="admins-list">
                {admins.length > 0 ? admins.map((admin) => (
                  <label key={admin.id} className="admin-item">
                    <input type="checkbox" checked={selectedAdmins.includes(admin.id)} onChange={() => handleAdminToggle(admin.id)} />
                    <div className="admin-info">
                      <span className="admin-name">{admin.name}</span>
                      <span className="admin-email">{admin.email}</span>
                    </div>
                  </label>
                )) : <p className="no-admins">Nenhum administrador disponível</p>}
              </div>
              <div className="admins-count"><i className="fa-solid fa-users"></i> {selectedAdmins.length} administrador(es) selecionado(s)</div>
            </div>
            {success && <div className="success-message">{success}</div>}
            {error && <div className="error-message">{error}</div>}
          </form>
        </div>
        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancelar</button>
          <button className="btn-confirm" onClick={handleSubmit} disabled={loading}>{loading ? 'Criando...' : 'Criar Unidade'}</button>
        </div>
      </div>
    </div>
  );
}