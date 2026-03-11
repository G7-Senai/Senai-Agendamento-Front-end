import { useState, useEffect } from 'react';
import './ModalNovaUnidade.css';

export function ModalNovaUnidade({ isOpen, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    nome: '',
    endereco: '',
    cnpj: '',
  });

  const [admins, setAdmins] = useState([]);
  const [selectedAdmins, setSelectedAdmins] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  // Buscar administradores disponíveis
  useEffect(() => {
    if (isOpen) {
      setError('');
      setSuccess('');
      setValidationErrors({});
      fetchAdmins();
    }
  }, [isOpen]);

  const fetchAdmins = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        setError('Token de autenticação não encontrado');
        return;
      }

      const response = await fetch('/api/users/all', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        // Filtrar apenas ADMINs
        const adminUsers = data.filter((user) => user.role === 'ADMIN');
        setAdmins(adminUsers);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Erro ao buscar administradores:', {
          status: response.status,
          statusText: response.statusText,
          error: errorData,
        });
        setError(`Erro ao buscar administradores: ${response.statusText}`);
      }
    } catch (err) {
      console.error('Erro ao conectar com o servidor:', err);
      setError('Erro ao conectar com o servidor. Verifique se o backend está rodando em http://localhost:3001');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Aplicar máscara de CNPJ se o campo for CNPJ
    let processedValue = value;
    if (name === 'cnpj') {
      processedValue = formatCNPJ(value);
    }
    
    setFormData((prev) => ({
      ...prev,
      [name]: processedValue,
    }));
    
    // Validar campo em tempo real
    validateField(name, processedValue);
  };

  const formatCNPJ = (value) => {
    // Remove caracteres não numéricos
    const numbers = value.replace(/\D/g, '');
    
    // Limita a 14 dígitos
    if (numbers.length > 14) {
      return numbers.slice(0, 14);
    }
    
    // Aplica máscara: XX.XXX.XXX/XXXX-XX
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 5) return `${numbers.slice(0, 2)}.${numbers.slice(2)}`;
    if (numbers.length <= 8) return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5)}`;
    if (numbers.length <= 12) return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5, 8)}/${numbers.slice(8)}`;
    return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5, 8)}/${numbers.slice(8, 12)}-${numbers.slice(12)}`;
  };

  const validateField = (name, value) => {
    const errors = { ...validationErrors };
    
    if (name === 'nome') {
      if (!value || value.trim() === '') {
        errors.nome = 'Nome é obrigatório';
      } else {
        delete errors.nome;
      }
    }
    
    if (name === 'endereco') {
      if (!value || value.trim() === '') {
        errors.endereco = 'Endereço é obrigatório';
      } else {
        delete errors.endereco;
      }
    }
    
    if (name === 'cnpj') {
      if (!value || value.trim() === '') {
        errors.cnpj = 'CNPJ é obrigatório';
      } else if (!isValidCNPJ(value)) {
        errors.cnpj = 'CNPJ deve ter 14 dígitos válidos';
      } else {
        delete errors.cnpj;
      }
    }
    
    setValidationErrors(errors);
  };

  const isValidCNPJ = (cnpj) => {
    // Aceita CNPJ com ou sem formatação
    const cnpjRegex = /^(\d{14}|\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})$/;
    return cnpjRegex.test(cnpj);
  };

  const handleAdminToggle = (adminId) => {
    setSelectedAdmins((prev) =>
      prev.includes(adminId)
        ? prev.filter((id) => id !== adminId)
        : [...prev, adminId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validar todos os campos antes de enviar
    const errors = {};
    if (!formData.nome || formData.nome.trim() === '') {
      errors.nome = 'Nome é obrigatório';
    }
    if (!formData.endereco || formData.endereco.trim() === '') {
      errors.endereco = 'Endereço é obrigatório';
    }
    if (!formData.cnpj || formData.cnpj.trim() === '') {
      errors.cnpj = 'CNPJ é obrigatório';
    } else if (!isValidCNPJ(formData.cnpj)) {
      errors.cnpj = 'CNPJ deve ter 14 dígitos válidos';
    }
    
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setError('Por favor, preencha todos os campos obrigatórios corretamente');
      return;
    }
    
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        setError('Token de autenticação não encontrado. Faça login novamente.');
        setLoading(false);
        return;
      }

      // Remover formatação do CNPJ para enviar ao backend
      const cnpjLimpo = formData.cnpj.replace(/\D/g, '');

      const payload = {
        nome: formData.nome.trim(),
        endereco: formData.endereco.trim(),
        cnpj: cnpjLimpo,
      };

      const response = await fetch('/api/unidades', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setFormData({
          nome: '',
          endereco: '',
          cnpj: '',
        });
        setSelectedAdmins([]);
        setValidationErrors({});

        // Mostrar feedback visual de sucesso
        setSuccess('Unidade criada com sucesso!');
        
        // Aguardar um pouco para mostrar a mensagem
        setTimeout(() => {
          if (onSuccess) onSuccess();
          onClose();
        }, 1500);
      } else {
        let errorMessage = 'Erro ao criar unidade';
        try {
          const errorData = await response.json();
          
          // Verificar se é erro de CNPJ duplicado
          if (response.status === 409 || 
              (errorData.message && errorData.message.includes('CNPJ'))) {
            errorMessage = 'CNPJ já cadastrado no sistema';
            setValidationErrors(prev => ({ ...prev, cnpj: 'CNPJ já existe' }));
          } else if (Array.isArray(errorData.message)) {
            errorMessage = errorData.message.join(', ');
          } else if (errorData.message) {
            errorMessage = errorData.message;
          }
        } catch {
          errorMessage = `Erro ${response.status}: ${response.statusText}`;
        }
        setError(errorMessage);
      }
    } catch (err) {
      console.error('Erro:', err);
      setError('Erro ao conectar com o servidor. Verifique se o backend está rodando em http://localhost:3001');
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
          <h2>Nova Unidade</h2>
          <button className="close-btn" onClick={onClose}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {/* Corpo com Scroll */}
        <div className="modal-body">
          <form onSubmit={handleSubmit}>

            {/* Nome da Unidade */}
            <div className="form-group full-width">
              <label>Nome da Unidade *</label>
              <input
                type="text"
                name="nome"
                value={formData.nome}
                onChange={handleInputChange}
                placeholder="Ex: SENAI - São Paulo"
                required
                className={validationErrors.nome ? 'input-error' : ''}
              />
              {validationErrors.nome && (
                <span className="error-text">{validationErrors.nome}</span>
              )}
            </div>

            {/* Endereço */}
            <div className="form-group full-width">
              <label>Endereço *</label>
              <input
                type="text"
                name="endereco"
                value={formData.endereco}
                onChange={handleInputChange}
                placeholder="Ex: Rua São Paulo, 123, São Paulo - SP"
                required
                className={validationErrors.endereco ? 'input-error' : ''}
              />
              {validationErrors.endereco && (
                <span className="error-text">{validationErrors.endereco}</span>
              )}
            </div>

            {/* CNPJ */}
            <div className="form-group full-width">
              <label>CNPJ *</label>
              <input
                type="text"
                name="cnpj"
                value={formData.cnpj}
                onChange={handleInputChange}
                placeholder="Ex: 12.345.678/0001-90"
                required
                className={validationErrors.cnpj ? 'input-error' : ''}
              />
              {validationErrors.cnpj && (
                <span className="error-text">{validationErrors.cnpj}</span>
              )}
            </div>

            {/* Administradores */}
            <div className="administrators-section">
              <h3 className="section-title">Administradores da Unidade</h3>
              <p className="section-description">
                Selecione os administradores que irão gerenciar esta unidade
              </p>

              <div className="admins-list">
                {admins.length > 0 ? (
                  admins.map((admin) => (
                    <label key={admin.id} className="admin-item">
                      <input
                        type="checkbox"
                        checked={selectedAdmins.includes(admin.id)}
                        onChange={() => handleAdminToggle(admin.id)}
                      />
                      <div className="admin-info">
                        <span className="admin-name">{admin.name}</span>
                        <span className="admin-email">{admin.email}</span>
                      </div>
                    </label>
                  ))
                ) : (
                  <p className="no-admins">Nenhum administrador disponível</p>
                )}
              </div>

              <div className="admins-count">
                <i className="fa-solid fa-users"></i>
                {selectedAdmins.length} administrador(es) selecionado(s)
              </div>
            </div>

            {success && <div className="success-message">{success}</div>}
            {error && <div className="error-message">{error}</div>}

          </form>
        </div>

        {/* Rodapé */}
        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>
            Cancelar
          </button>
          <button
            className="btn-confirm"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? 'Criando...' : 'Criar Unidade'}
          </button>
        </div>

      </div>
    </div>
  );
}
