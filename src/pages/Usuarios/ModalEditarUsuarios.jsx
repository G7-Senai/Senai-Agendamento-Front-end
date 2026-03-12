import { useState, useEffect } from 'react';
import './ModalDetalhesUsuarios.css';

const STATUS_OPTIONS = ['ATIVO', 'INATIVO'];

// Opções de cargo - apenas employee, student, temporary (sem admin)
const ROLE_OPTIONS = [
  { value: 'EMPLOYEE', label: 'Funcionário' },
  { value: 'STUDENT', label: 'Aluno' },
  { value: 'TEMPORARY', label: 'Convidado' },
];

// Função para obter o role e main_unit_id do usuário logado a partir do token JWT
const getCurrentUserInfo = () => {
  try {
    const token = localStorage.getItem('accessToken');
    if (!token) return null;
    
    const payload = JSON.parse(atob(token.split('.')[1]));
    return {
      role: payload.role || null,
      main_unit_id: payload.main_unit_id || null,
    };
  } catch {
    return null;
  }
};

// Validar se pode editar um usuário
const canEditUser = (targetUser, currentUserInfo) => {
  if (!currentUserInfo) return false;
  
  // SUPERADMIN pode editar qualquer usuário
  if (currentUserInfo.role === 'SUPERADMIN') {
    return true;
  }
  
  // ADMIN pode editar apenas usuários (USER) da sua unidade
  if (currentUserInfo.role === 'ADMIN') {
    // ADMIN não pode editar ADMIN ou SUPERADMIN
    if (targetUser?.role === 'ADMIN' || targetUser?.role === 'SUPERADMIN') {
      return false;
    }
    // ADMIN só pode editar usuários da mesma unidade
    if (targetUser?.main_unit_id === currentUserInfo.main_unit_id) {
      return true;
    }
    return false;
  }
  
  // USER não pode editar ninguém
  return false;
};

export function ModalEditarUsuarios({ isOpen, onClose, usuario, onSave, onError, token }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    identifier: '',
    role: 'EMPLOYEE',
    status: 'ATIVO',
    birthdate: '',
    password: '',
    main_unit_id: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [unitsError, setUnitsError] = useState('');
  const [currentUserInfo, setCurrentUserInfo] = useState(null);
  const [units, setUnits] = useState([]);
  const [permissionDenied, setPermissionDenied] = useState(false);

  useEffect(() => {
    const userInfo = getCurrentUserInfo();
    setCurrentUserInfo(userInfo);
  }, []);

  // Carregar unidades quando o modal abrir
  useEffect(() => {
    if (isOpen && currentUserInfo) {
      const fetchUnits = async () => {
        try {
          // Se for SUPERADMIN, carrega todas as unidades
          // Se for ADMIN, carrega apenas a unidade do admin
          const params = new URLSearchParams({
            limit: '100',
            status: 'ATIVO',
          });

          let url = `/api/unidades?${params.toString()}`;
          
          if (currentUserInfo?.role === 'ADMIN' && currentUserInfo?.main_unit_id) {
            url = `/api/unidades?${params.toString()}`;
          }

          console.log('Fetching units from:', url);
          console.log('Current user info:', currentUserInfo);

          const response = await fetch(url, {
            headers: {
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
          });

          console.log('Units response status:', response.status);

          if (response.ok) {
            const data = await response.json();
            console.log('Units data received:', data);
            
            // Se retornar um único objeto, envolver em array
            if (data.data && !Array.isArray(data.data)) {
              setUnits([data.data]);
            } else if (data.data && Array.isArray(data.data)) {
              setUnits(data.data);
            } else if (Array.isArray(data)) {
              setUnits(data);
            } else if (data.id) {
              // Se for um objeto com id, é uma unidade única
              setUnits([data]);
            } else {
              console.warn('Unexpected data format:', data);
              setUnits([]);
            }
          } else {
            console.error('Erro ao carregar unidades, status:', response.status);
            const errorData = await response.json().catch(() => ({}));
            console.error('Error data:', errorData);
            setUnitsError('Falha ao carregar unidades. Verifique suas permissões.');
          }
        } catch (error) {
          console.error('Erro ao carregar unidades:', error);
          setUnitsError('Erro ao carregar unidades: ' + error.message);
        }
      };

      fetchUnits();
    }
  }, [isOpen, token, currentUserInfo]);

  useEffect(() => {
    if (usuario) {
      // Verificar permissão para editar este usuário
      if (!canEditUser(usuario, currentUserInfo)) {
        setPermissionDenied(true);
        setErrorMessage('Você não tem permissão para editar este usuário.');
      } else {
        setPermissionDenied(false);
      }
      
      setFormData({
        name: usuario.name || '',
        email: usuario.email || '',
        identifier: usuario.identifier || '',
        role: usuario.role || 'EMPLOYEE',
        status: usuario.status || 'ATIVO',
        birthdate: usuario.birthdate ? usuario.birthdate.split('T')[0] : '',
        password: '',
        main_unit_id: usuario.main_unit_id || '',
      });
    } else {
      setPermissionDenied(false);
      setFormData({
        name: '',
        email: '',
        identifier: '',
        role: 'EMPLOYEE',
        status: 'ATIVO',
        birthdate: '',
        password: '',
        main_unit_id: '',
      });
    }
    setErrorMessage('');
    setUnitsError('');
  }, [usuario, isOpen, currentUserInfo]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');

    try {
      // Validação básica
      if (!formData.name.trim()) {
        throw new Error('Nome é obrigatório.');
      }
      if (!formData.email.trim()) {
        throw new Error('E-mail é obrigatório.');
      }
      if (!formData.identifier.trim()) {
        throw new Error('Identificador (CPF/CNPJ) é obrigatório.');
      }
      if (!formData.main_unit_id) {
        throw new Error('Unidade Principal é obrigatória.');
      }
      if (!usuario && !formData.password.trim()) {
        throw new Error('Senha é obrigatória para novos usuários.');
      }

      const birthdate = formData.birthdate
        ? new Date(formData.birthdate)
        : null;

      if (birthdate && Number.isNaN(birthdate.getTime())) {
        throw new Error('Data de nascimento inválida.');
      }

      const payload = {
        name: formData.name,
        email: formData.email,
        identifier: formData.identifier,
        role: formData.role,
        status: formData.status,
        birthdate,
        main_unit_id: formData.main_unit_id,
      };

      // Adicionar senha apenas na criação
      if (!usuario) {
        payload.password = formData.password;
      }

      if (usuario) {
        // PATCH - Atualizar usuário existente
        const response = await fetch(`/api/users/update/${usuario.id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const errorData = await response.json();
          if (response.status === 409) {
            throw new Error('Este e-mail ou identificador já está em uso.');
          }
          if (response.status === 403) {
            throw new Error('Você não tem permissão para editar este usuário.');
          }
          throw new Error(errorData.message || 'Falha ao atualizar usuário.');
        }
      } else {
        // POST - Criar novo usuário
        const response = await fetch('/api/users/create', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const errorData = await response.json();
          if (response.status === 409) {
            throw new Error('Este e-mail ou identificador já está em uso.');
          }
          if (response.status === 403) {
            throw new Error('Você não tem permissão para criar usuários.');
          }
          throw new Error(errorData.message || 'Falha ao criar usuário.');
        }
      }

      onSave({ action: usuario ? 'updated' : 'created' });
    } catch (error) {
      const message = error.message || 'Erro inesperado ao salvar usuário.';
      setErrorMessage(message);
      if (onError) {
        onError(message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-container-user-edit">
        
        <div className="modal-header-simple">
          <div>
            <h3>{usuario ? 'Editar Usuário' : 'Novo Usuário'}</h3>
            <p style={{fontSize: '12px', color:'#6B7280', margin:0}}>
              {usuario ? 'Atualize as informações do usuário' : 'Preencha os dados para cadastrar'}
            </p>
          </div>
          <button className="close-btn" onClick={onClose} disabled={isLoading}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {errorMessage && (
          <div style={{
            padding: '12px 16px',
            margin: '16px 16px 0 16px',
            backgroundColor: '#FEE2E2',
            borderLeft: '4px solid #DC2626',
            borderRadius: '4px',
            color: '#991B1B',
            fontSize: '14px'
          }}>
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            
            <div className="form-group full">
                <label>Nome Completo *</label>
                <input 
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Nome do usuário"
                    disabled={isLoading}
                />
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label>Identificador (CPF/CNPJ) *</label>
                    <input 
                        type="text" 
                        name="identifier"
                        value={formData.identifier}
                        onChange={handleInputChange}
                        placeholder="000.000.000-00"
                        disabled={isLoading}
                    />
                </div>
                <div className="form-group">
                    <label>Data de Nascimento</label>
                    <input 
                        type="date"
                        name="birthdate"
                        value={formData.birthdate}
                        onChange={handleInputChange}
                        disabled={isLoading}
                    />
                </div>
            </div>

            <div className="form-group full">
                <label>E-mail *</label>
                <input 
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="email@senai.br"
                    disabled={isLoading}
                />
            </div>

            {!usuario && (
              <div className="form-group full">
                  <label>Senha *</label>
                  <input 
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="Digite uma senha segura"
                      disabled={isLoading}
                  />
              </div>
            )}

            <div className="form-group full">
                <label>Unidade Principal *</label>
                {unitsError && (
                  <p style={{fontSize: '12px', color: '#DC2626', marginBottom: '8px'}}>
                    ⚠️ {unitsError}
                  </p>
                )}
                <select 
                    name="main_unit_id"
                    value={formData.main_unit_id}
                    onChange={handleInputChange}
                    disabled={isLoading || units.length === 0}
                >
                    <option value="">{units.length === 0 ? 'Nenhuma unidade disponível' : 'Selecione uma unidade'}</option>
                    {units.map(unit => (
                        <option key={unit.id} value={unit.id}>
                            {unit.name || unit.nome}
                        </option>
                    ))}
                </select>
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label>Cargo *</label>
                    <select 
                        name="role"
                        value={formData.role}
                        onChange={handleInputChange}
                        disabled={isLoading}
                    >
                        {ROLE_OPTIONS.map(roleOption => (
                            <option key={roleOption.value} value={roleOption.value}>
                                {roleOption.label}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="form-group">
                    <label>Status *</label>
                    <select 
                        name="status"
                        value={formData.status}
                        onChange={handleInputChange}
                        disabled={isLoading}
                    >
                        {STATUS_OPTIONS.map(status => (
                            <option key={status} value={status}>
                                {status === 'ATIVO' ? 'Ativo' : 'Inativo'}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

          </div>

          <div className="modal-footer-details">
              <button type="button" className="btn-text" onClick={onClose} disabled={isLoading}>
                  Cancelar
              </button>
              <button type="submit" className="btn-primary-dark" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <i className="fa-solid fa-spinner" style={{animation: 'spin 1s linear infinite', marginRight: '8px'}}></i>
                      Salvando...
                    </>
                  ) : (
                    <>
                      {usuario ? 'Salvar Alterações' : 'Cadastrar Usuário'}
                    </>
                  )}
              </button>
          </div>
        </form>

      </div>
    </div>
  );
}








