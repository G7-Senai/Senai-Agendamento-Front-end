import { useState, useEffect } from 'react';
import './ModalNovoAdmin.css';

export function ModalNovoAdmin({ isOpen, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    identifier: '',
    password: '',
    main_unit_id: '',
    birthdate: '',
  });

  const [units, setUnits] = useState([]);
  const [loadingUnits, setLoadingUnits] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  const token = localStorage.getItem('accessToken');

  // Buscar unidades ao abrir modal
  useEffect(() => {
    if (isOpen) {
      resetForm();
      fetchUnits();
    }
  }, [isOpen]);

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      identifier: '',
      password: '',
      main_unit_id: '',
      birthdate: '',
    });
    setError('');
    setValidationErrors({});
  };

  const fetchUnits = async () => {
    setLoadingUnits(true);
    try {
      const response = await fetch('/api/unidades?limit=100', {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        throw new Error('Erro ao buscar unidades');
      }

      const result = await response.json();
      setUnits(result.data || result || []);
    } catch (err) {
      console.error('Erro ao buscar unidades:', err);
      setError('Não foi possível carregar as unidades.');
    } finally {
      setLoadingUnits(false);
    }
  };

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

    if (!formData.password) {
      errors.password = 'Senha é obrigatória';
    } else if (formData.password.length < 8) {
      errors.password = 'Senha deve ter no mínimo 8 caracteres';
    }

    if (!formData.main_unit_id) {
      errors.main_unit_id = 'Selecione uma unidade';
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
        password: formData.password,
        main_unit_id: formData.main_unit_id,
      };

      // Adicionar birthdate se preenchido
      if (formData.birthdate) {
        payload.birthdate = new Date(formData.birthdate).toISOString();
      }

      const response = await fetch('/api/admins', {
        method: 'POST',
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
          throw new Error('Acesso negado. Você não tem permissão para criar administradores.');
        }
        
        throw new Error(errorData.message || 'Erro ao criar administrador.');
      }

      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err.message || 'Erro inesperado ao criar administrador.');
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
            <h2>Novo Administrador</h2>
            <p>Preencha os dados para criar um novo admin</p>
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
                <label>Senha *</label>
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

            <h3 className="section-title" style={{ marginTop: '24px' }}>Unidade Principal</h3>

            <div className="form-group full-width">
              <label>Selecione a Unidade *</label>
              {loadingUnits ? (
                <div className="loading-units">Carregando unidades...</div>
              ) : (
                <select
                  name="main_unit_id"
                  value={formData.main_unit_id}
                  onChange={handleInputChange}
                  className={validationErrors.main_unit_id ? 'input-error' : ''}
                  disabled={loading}
                >
                  <option value="">Selecione uma unidade</option>
                  {units.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.nome || unit.name}
                    </option>
                  ))}
                </select>
              )}
              {validationErrors.main_unit_id && <span className="error-text">{validationErrors.main_unit_id}</span>}
            </div>

          </div>

          {/* Rodapé */}
          <div className="modal-footer">
            <button type="button" className="btn-cancel" onClick={onClose} disabled={loading}>
              Cancelar
            </button>
            <button type="submit" className="btn-confirm" disabled={loading || loadingUnits}>
              {loading ? 'Criando...' : 'Criar Administrador'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
