import './ModalDetalhesUnidade.css';

export function ModalDetalhesUnidade({ isOpen, onClose, unidade, onEdit }) {
  if (!isOpen) return null;

  // Dados de exemplo caso não venha nada (para evitar erro visual)
  const dados = unidade || {
    nome: "SENAI Campinas",
    codigo: "SENAI-CAM-001",
    status: "Ativa",
    telefone: "(19) 3707-5000",
    email: "campinas@sp.senai.br",
    rua: "Rua Pastor Cícero Canuto de Lima, 71",
    bairro: "Parque Imperador - Campinas/SP",
    cep: "13040-084"
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container-details">
        
        {/* Cabeçalho Simples */}
        <div className="modal-header-simple">
          <h3>Detalhes da Unidade</h3>
          <button className="close-btn" onClick={onClose}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {/* Corpo do Modal */}
        <div className="modal-body">
          
          {/* Topo: Ícone Grande + Nome + Status */}
          <div className="unit-profile-header">
            <div className="big-icon-box">
                <i className="fa-regular fa-building"></i>
            </div>
            <div className="unit-profile-info">
                <h2>{dados.nome}</h2>
                <span className="unit-code">{dados.codigo}</span>
                <span className={`status-badge ${dados.status === 'Ativa' ? 'active' : 'inactive'}`}>
                    {dados.status}
                </span>
            </div>
          </div>

          <div className="divider"></div>

          {/* Grid de Informações */}
          <div className="info-grid-row">
             {/* Telefone */}
             <div className="info-item">
                <div className="icon-circle blue-light">
                    <i className="fa-solid fa-phone"></i>
                </div>
                <div>
                    <label>Telefone</label>
                    <strong>{dados.telefone}</strong>
                </div>
             </div>

             {/* E-mail */}
             <div className="info-item">
                <div className="icon-circle green-light">
                    <i className="fa-regular fa-envelope"></i>
                </div>
                <div>
                    <label>E-mail</label>
                    <strong>{dados.email}</strong>
                </div>
             </div>
          </div>

          {/* Endereço Completo */}
          <div className="info-item address-item">
            <div className="icon-circle purple-light">
                <i className="fa-solid fa-location-dot"></i>
            </div>
            <div>
                <label>Endereço Completo</label>
                <strong>{dados.rua}</strong>
                <span>{dados.bairro}</span>
                <span>CEP: {dados.cep}</span>
            </div>
          </div>

        </div>

        {/* Rodapé */}
        <div className="modal-footer-details">
            <button className="btn-text" onClick={onClose}>Fechar</button>
            <button className="btn-edit" onClick={() => {
                onEdit(dados); // Passa os dados para a edição
            }}>
                <i className="fa-regular fa-pen-to-square"></i> Editar Unidade
            </button>  
        </div>

      </div>
    </div>
  );
}

