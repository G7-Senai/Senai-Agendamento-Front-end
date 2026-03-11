import './ModalDetalhesUsuarios.css';

const ROLE_LABELS = {
  SUPERADMIN: 'Super Admin',
  ADMIN: 'Admin',
  USER: 'Usuário',
};

const STATUS_LABELS = {
  ATIVO: 'Ativo',
  INATIVO: 'Inativo',
};

export function ModalDetalhesUsuarios({ isOpen, onClose, usuario, onEdit }) {
  if (!isOpen || !usuario) return null;

  // Helper para cor da função no modal
  const getRoleBadgeClass = (role) => {
    if (role === 'SUPERADMIN') return 'badge-role admin';
    if (role === 'ADMIN') return 'badge-role func';
    if (role === 'USER') return 'badge-role aluno';
    return 'badge-role convidado';
  };

  // Helper para cor do status
  const getStatusBadgeClass = (status) => {
    if (status === 'ATIVO') return 'status-badge ativo';
    return 'status-badge inativo';
  };

    // Formatar data de nascimento (data sem fuso)
  const formatDate = (dateString) => {
    if (!dateString) return 'Não informado';

    const datePart = String(dateString).split('T')[0];
    const match = datePart.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) {
      const [, year, month, day] = match;
      return day + '/' + month + '/' + year;
    }

    const brMatch = datePart.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (brMatch) {
      return datePart;
    }

    try {
      return new Date(dateString).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
    } catch {
      return dateString;
    }
  };

  // Formatar data de criação
  const formatCreatedAt = (dateString) => {
    if (!dateString) return 'Não informado';
    try {
      return new Date(dateString).toLocaleDateString('pt-BR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  const getInitials = (name) => {
    if (!name) return 'US';
    return name
      .split(' ')
      .slice(0, 2)
      .map(part => part[0])
      .join('')
      .toUpperCase();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container-user-details">
        
        {/* Cabeçalho */}
        <div className="modal-header-simple">
          <h3>Detalhes do Usuário</h3>
          <button className="close-btn" onClick={onClose}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {/* Corpo */}
        <div className="modal-body">
          
          {/* Perfil Topo */}
          <div className="user-profile-header">
            <div className="user-avatar-large">
                {getInitials(usuario.name)}
            </div>
            <div>
                <h2 className="user-name-large">{usuario.name}</h2>
                <span className="user-cpf-large">{usuario.identifier}</span>
                <span className={getRoleBadgeClass(usuario.role)}>
                  {ROLE_LABELS[usuario.role] || usuario.role}
                </span>
            </div>
          </div>

          <div className="divider"></div>

          {/* Grid de Informações */}
          <div className="user-info-grid">
             
             <div className="info-box">
                <div className="icon-square blue-bg"><i className="fa-regular fa-envelope"></i></div>
                <div>
                    <label>E-mail</label>
                    <strong>{usuario.email}</strong>
                </div>
             </div>

             <div className="info-box">
                <div className="icon-square green-bg"><i className="fa-solid fa-id-card"></i></div>
                <div>
                    <label>Identificador</label>
                    <strong style={{fontFamily: 'monospace', fontSize: '14px'}}>{usuario.identifier}</strong>
                </div>
             </div>

             <div className="info-box">
                <div className="icon-square purple-bg"><i className="fa-solid fa-briefcase"></i></div>
                <div>
                    <label>Função</label>
                    <strong>{ROLE_LABELS[usuario.role] || usuario.role}</strong>
                </div>
             </div>

             <div className="info-box">
                <div className="icon-square orange-bg"><i className="fa-solid fa-toggle-on"></i></div>
                <div>
                    <label>Status</label>
                    <span className={getStatusBadgeClass(usuario.status)}>
                        {STATUS_LABELS[usuario.status] || usuario.status}
                    </span>
                </div>
             </div>

             <div className="info-box">
                <div className="icon-square cyan-bg"><i className="fa-regular fa-calendar"></i></div>
                <div>
                    <label>Data de Nascimento</label>
                    <strong>{formatDate(usuario.birthdate)}</strong>
                </div>
             </div>

             <div className="info-box">
                <div className="icon-square violet-bg"><i className="fa-regular fa-calendar-check"></i></div>
                <div>
                    <label>Data de Cadastro</label>
                    <strong>{formatCreatedAt(usuario.createdAt)}</strong>
                </div>
             </div>

          </div>

        </div>

        {/* Rodapé */}
        <div className="modal-footer-details">
            <button className="btn-text" onClick={onClose}>Fechar</button>
            <button className="btn-primary-dark" onClick={() => onEdit(usuario)}>
                <i className="fa-regular fa-pen-to-square"></i> Editar Usuário
            </button>
        </div>

      </div>
    </div>
  );
}

