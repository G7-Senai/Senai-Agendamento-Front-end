import './ModalNovaUnidade.css';

export function ModalNovaUnidade({ isOpen, onClose }) {
  if (!isOpen) return null; // Se não estiver aberto, não renderiza nada

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        
        {/* Cabeçalho */}
        <div className="modal-header">
          <div>
            <h2>Nova Unidade SENAI</h2>
            <p>Preencha os dados para cadastrar uma nova unidade</p>
          </div>
          <button className="close-btn" onClick={onClose}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {/* Corpo com Scroll */}
        <div className="modal-body">
          
          {/* Seção 1: Informações Básicas */}
          <h3 className="section-title">Informações Básicas</h3>
          
          <div className="form-group full-width">
            <label>Nome da Unidade *</label>
            <input type="text" placeholder="Ex: SENAI Campinas" />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Identificador Único *</label>
              <input type="text" placeholder="SENAI-XXX-000" />
            </div>
            <div className="form-group">
              <label>Status *</label>
              <select>
                <option value="ativa">Ativa</option>
                <option value="manutencao">Em Manutenção</option>
                <option value="inativa">Inativa</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Telefone *</label>
              <input type="text" placeholder="(00) 0000-0000" />
            </div>
            <div className="form-group">
              <label>E-mail *</label>
              <input type="email" placeholder="unidade@sp.senai.br" />
            </div>
          </div>

          {/* Seção 2: Endereço */}
          <div className="section-divider"></div>
          <h3 className="section-title icon-title">
            <i className="fa-solid fa-location-dot"></i> Endereço
          </h3>

          <div className="form-row">
            <div className="form-group small">
              <label>CEP *</label>
              <input type="text" placeholder="00000-000" />
              <small className="help-text">Busca automática</small>
            </div>
            <div className="form-group flex-grow">
              <label>Rua *</label>
              <input type="text" placeholder="Nome da rua" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group small">
              <label>Número *</label>
              <input type="text" placeholder="Nº" />
            </div>
            <div className="form-group flex-grow">
              <label>Complemento</label>
              <input type="text" placeholder="Bloco, sala, andar..." />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Bairro *</label>
              <input type="text" placeholder="Nome do bairro" />
            </div>
            <div className="form-group">
              <label>Cidade *</label>
              <input type="text" placeholder="Cidade" />
            </div>
            <div className="form-group x-small">
              <label>UF *</label>
              <select>
                <option>SP</option>
                <option>RJ</option>
                <option>MG</option>
              </select>
            </div>
          </div>

        </div>

        {/* Rodapé */}
        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancelar</button>
          <button className="btn-confirm">Cadastrar Unidade</button>
        </div>

      </div>
    </div>
  );
}