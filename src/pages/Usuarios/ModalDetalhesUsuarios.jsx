import './ModalDetalhesUsuarios.css';

export function ModalDetalhesUsuarios({ isOpen, onClose, usuario, onEdit }) {
  if (!isOpen) return null;

  // Dados de segurança
  const dados = usuario || {
    nome: "Carlos Silva",
    cpf: "123.456.789-00",
    cargo: "Administrador",
    email: "carlos.silva@senai.br",
    telefone: "(19) 98765-4321",
    unidade: "SENAI Campinas",
    departamento: "TI",
    dataCadastro: "14 de janeiro de 2022",
    statusBiometria: "Cadastrada"
  };

  // Helper para cor do cargo no modal
  const getCargoBadgeClass = (cargo) => {
    if (cargo === 'Administrador') return 'badge-role admin';
    if (cargo === 'Funcionário') return 'badge-role func';
    if (cargo === 'Aluno') return 'badge-role aluno';
    return 'badge-role convidado';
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
                {dados.nome.substring(0,2).toUpperCase()}
            </div>
            <div>
                <h2 className="user-name-large">{dados.nome}</h2>
                <span className="user-cpf-large">{dados.cpf}</span>
                <span className={getCargoBadgeClass(dados.cargo)}>{dados.cargo}</span>
            </div>
          </div>

          <div className="divider"></div>

          {/* Grid de Informações */}
          <div className="user-info-grid">
             
             <div className="info-box">
                <div className="icon-square blue-bg"><i className="fa-regular fa-envelope"></i></div>
                <div>
                    <label>E-mail</label>
                    <strong>{dados.email}</strong>
                </div>
             </div>

             <div className="info-box">
                <div className="icon-square green-bg"><i className="fa-solid fa-phone"></i></div>
                <div>
                    <label>Telefone</label>
                    <strong>{dados.telefone}</strong>
                </div>
             </div>

             <div className="info-box">
                <div className="icon-square purple-bg"><i className="fa-regular fa-building"></i></div>
                <div>
                    <label>Unidade</label>
                    <strong>{dados.unidade}</strong>
                </div>
             </div>

             <div className="info-box">
                <div className="icon-square orange-bg"><i className="fa-solid fa-briefcase"></i></div>
                <div>
                    <label>Departamento / Curso</label>
                    <strong>{dados.departamento}</strong>
                </div>
             </div>

             <div className="info-box">
                <div className="icon-square cyan-bg"><i className="fa-regular fa-calendar"></i></div>
                <div>
                    <label>Data de Cadastro</label>
                    <strong>{dados.dataCadastro}</strong>
                </div>
             </div>

             <div className="info-box">
                <div className="icon-square violet-bg"><i className="fa-solid fa-fingerprint"></i></div>
                <div>
                    <label>Status da Biometria</label>
                    <span className={`badge-bio ${dados.statusBiometria === 'Cadastrada' ? 'cadastrada' : 'pendente'}`}>
                        {dados.statusBiometria}
                    </span>
                </div>
             </div>

          </div>

        </div>

        {/* Rodapé */}
        <div className="modal-footer-details">
            <button className="btn-text" onClick={onClose}>Fechar</button>
            <button className="btn-primary-dark" onClick={() => onEdit(dados)}>
                <i className="fa-regular fa-pen-to-square"></i> Editar Usuário
            </button>
        </div>

      </div>
    </div>
  );
}