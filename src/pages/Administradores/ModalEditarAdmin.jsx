import { useState, useEffect } from 'react';
import './ModalNovoAdmin.css';

export function ModalEditarAdmin({ isOpen, onClose, admin, onSuccess, onDelete }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    identifier: '',
    password: '',
    birthdate: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  const token = localStorage.getItem('accessToken');

  // Preencher form quando admin mudar
  useEffect(() => {
    if (isOpen && admin) {
      setFormData({
        name: admin.name || '',
        email: admin.email || '',
        identifier: admin.identifier || '',
        password: '',
        birthdate: admin.birthdate ? admin.birthdate.split('T')[0] : '',
      });
      setError('');
      setValidationErrors({});
    }
  }, [isOpen, admin]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    let processedValue = value;
    
    // Aplicar máscara de CPF
    if (name === 'identifier') {
      processedValue = formatCPF(value);
    }
    
    setFormData((prev) => ({
      ...prev,
      [name]: processedValue,
    }));
    
    // Limpar erro do campo
    if (validationErrors[name]) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const formatCPF = (value) => {
    const numbers = value.replace(/\D/g, '');
    
    if (numbers.length > 11) {
      return numbers.slice(0, 11);
    }
    
    if (numbers.length <= 3) return numbers;
    if (numbers.length <= 6) return `${numbers.slice(0, 3)}.${numbers.slice(3)}`;
    if (numbers.length <= 9) return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6)}`;
    return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6, 9)}-${numbers.slice(9)}`;
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = 'Nome é obrigatório';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email é obrigatório';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Email inválido';
    }

    if (!formData.identifier.trim()) {
      errors.identifier = 'CPF é obrigatório';
    }

    // Senha é opcional na edição, mas se preenchida deve ter mínimo de 8
    if (formData.password && formData.password.length < 8) {
      errors.password = 'Senha deve ter no mínimo 8 caracteres';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        identifier: formData.identifier.trim(),
      };

      // Adicionar senha apenas se preenchida
      if (formData.password) {
        payload.password = formData.password;
      }

      // Adicionar birthdate se preenchido
      if (formData.birthdate) {
        payload.birthdate = new Date(formData.birthdate).toISOString();
      }

      const response = await fetch(`/api/admins/${admin.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        
        if (response.status === 409) {
          throw new Error('Email ou CPF já cadastrado no sistema.');
        }
        
        if (response.status === 403) {
          throw new Error('Acesso negado. Você não tem permissão para editar administradores.');
        }

        if (response.status === 404) {
          throw new Error('Administrador não encontrado.');
        }
        
        throw new Error(errorData.message || 'Erro ao atualizar administrador.');
      }

      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err.message || 'Erro inesperado ao atualizar administrador.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        
        {/* Cabeçalho */}
        <div className="modal-header">
          <div>
            <h2>Editar Administrador</h2>
            <p>Atualize os dados do administrador</p>
          </div>
          <button className="close-btn" onClick={onClose} disabled={loading}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            
            {error && (
              <div className="alert alert-error">
                <i className="fa-solid fa-circle-exclamation"></i> {error}
              </div>
            )}

            <h3 className="section-title">Informações Pessoais</h3>
            
            <div className="form-group full-width">
              <label>Nome Completo *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Ex: Maria Oliveira"
                className={validationErrors.name ? 'input-error' : ''}
                disabled={loading}
              />
              {validationErrors.name && <span className="error-text">{validationErrors.name}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="admin@senai.br"
                  className={validationErrors.email ? 'input-error' : ''}
                  disabled={loading}
                />
                {validationErrors.email && <span className="error-text">{validationErrors.email}</span>}
              </div>

              <div className="form-group">
                <label>CPF *</label>
                <input
                  type="text"
                  name="identifier"
                  value={formData.identifier}
                  onChange={handleInputChange}
                  placeholder="000.000.000-00"
                  className={validationErrors.identifier ? 'input-error' : ''}
                  disabled={loading}
                />
                {validationErrors.identifier && <span className="error-text">{validationErrors.identifier}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Nova Senha (deixe em branco para manter)</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Mínimo 8 caracteres"
                  className={validationErrors.password ? 'input-error' : ''}
                  disabled={loading}
                />
                {validationErrors.password && <span className="error-text">{validationErrors.password}</span>}
              </div>

              <div className="form-group">
                <label>Data de Nascimento</label>
                <input
                  type="date"
                  name="birthdate"
                  value={formData.birthdate}
                  onChange={handleInputChange}
                  disabled={loading}
                />
              </div>
            </div>

            {/* Info da Unidade (somente leitura) */}
            {admin?.main_unit && (
              <>
                <h3 className="section-title" style={{ marginTop: '24px' }}>Unidade Principal</h3>
                <div className="form-group full-width">
                  <label>Unidade Vinculada</label>
                  <input
                    type="text"
                    value={admin.main_unit.name || admin.main_unit.nome || '-'}
                    disabled
                    style={{ backgroundColor: '#F3F4F6' }}
                  />
                  <span className="error-text" style={{ color: '#6B7280' }}>
                    A unidade não pode ser alterada por aqui.
                  </span>
                </div>
              </>
            )}

          </div>

          {/* Rodapé */}
          <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
            <button 
              type="button" 
              className="btn-cancel" 
              onClick={() => {
                const confirmacao = window.confirm(
                  `Tem certeza que deseja EXCLUIR PERMANENTEMENTE o administrador "${admin?.name}"?\n\nEsta ação não pode ser desfeita!`
                );
                if (confirmacao) {
                  onDelete?.();
                }
              }} 
              disabled={loading}
              style={{ background: '#B91C1C', color: 'white', borderColor: '#B91C1C' }}
            >
              <i className="fa-regular fa-trash-can" style={{ marginRight: '6px' }}></i>
              Excluir
            </button>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button type="button" className="btn-cancel" onClick={onClose} disabled={loading}>
                Cancelar
              </button>
              <button type="submit" className="btn-confirm" disabled={loading}>
                {loading ? 'Salvando...' : 'Salvar Alterações'}
              </button>
            </div>
          </div>
        </form>

      </div>
    </div>
  );
}
