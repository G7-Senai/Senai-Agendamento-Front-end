import './ModalNovaUnidade.css'; // Podemos reaproveitar o CSS do cadastro pois é IGUAL

export function ModalEditarUnidade({ isOpen, onClose, unidade }) {
  if (!isOpen) return null;

  // Dados de segurança caso a unidade venha vazia
  const dados = unidade || {
    nome: "", codigo: "", status: "Ativa", telefone: "", email: "", 
    cep: "", rua: "", numero: "", bairro: "", cidade: "", uf: "SP"
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        
        {/* Cabeçalho */}
        <div className="modal-header">
          <div>
            <h2>Editar Unidade</h2>
            <p>Atualize as informações da unidade</p>
          </div>
          <button className="close-btn" onClick={onClose}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {/* Corpo */}
        <div className="modal-body">
          
          <h3 className="section-title">Informações Básicas</h3>
          
          <div className="form-group full-width">
            <label>Nome da Unidade *</label>
            <input type="text" defaultValue={dados.nome} />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Identificador Único</label>
              {/* readOnly + fundo cinza para indicar que não muda */}
              <input 
                type="text" 
                defaultValue={dados.codigo} 
                readOnly 
                style={{ backgroundColor: '#F3F4F6', color: '#6B7280' }}
              />
              <small className="help-text">ID não pode ser alterado</small>
            </div>
            <div className="form-group">
              <label>Status *</label>
              <select defaultValue={dados.status}>
                <option value="Ativa">Ativa</option>
                <option value="Manutenção">Em Manutenção</option>
                <option value="Inativa">Inativa</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Telefone *</label>
              <input type="text" defaultValue={dados.telefone} />
            </div>
            <div className="form-group">
              <label>E-mail *</label>
              <input type="email" defaultValue={dados.email} />
            </div>
          </div>

          <div className="section-divider"></div>
          <h3 className="section-title icon-title">
            <i className="fa-solid fa-location-dot"></i> Endereço
          </h3>

          <div className="form-row">
            <div className="form-group small">
              <label>CEP *</label>
              <input type="text" defaultValue={dados.cep} />
            </div>
            <div className="form-group flex-grow">
              <label>Rua *</label>
              <input type="text" defaultValue={dados.rua} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group small">
              <label>Número *</label>
              <input type="text" defaultValue="71" /> {/* Exemplo fixo ou dados.numero */}
            </div>
            <div className="form-group flex-grow">
              <label>Complemento</label>
              <input type="text" placeholder="Bloco, sala..." />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Bairro *</label>
              <input type="text" defaultValue="Parque Imperador" /> {/* Exemplo ou dados.bairro */}
            </div>
            <div className="form-group">
              <label>Cidade *</label>
              <input type="text" defaultValue="Campinas" />
            </div>
            <div className="form-group x-small">
              <label>UF *</label>
              <select defaultValue="SP">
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
          <button className="btn-confirm">Salvar Alterações</button>
        </div>

      </div>
    </div>
  );
}