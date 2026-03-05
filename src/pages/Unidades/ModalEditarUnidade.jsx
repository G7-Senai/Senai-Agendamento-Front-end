import './ModalNovaUnidade.css'; // Podemos reaproveitar o CSS do cadastro pois é IGUAL

export function ModalEditarUnidade({ isOpen, onClose, unidade, onSave, isSaving }) {
  if (!isOpen) return null;

  const dados = unidade || { nome: '', endereco: '', cnpj: '' };

  const handleSubmit = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    onSave?.({
      nome: String(form.get('nome') || ''),
      endereco: String(form.get('endereco') || ''),
      cnpj: String(form.get('cnpj') || ''),
    });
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

        <form onSubmit={handleSubmit}>
        <div className="modal-body">
          
          <h3 className="section-title">Informações Básicas</h3>
          
          <div className="form-group full-width">
            <label>Nome da Unidade *</label>
            <input
              type="text"
              name="nome"
              defaultValue={dados.nome}
              required
            />
          </div>

          <div className="form-group full-width">
            <label>Endereço *</label>
            <input
              type="text"
              name="endereco"
              defaultValue={dados.endereco}
              required
            />
          </div>

          <div className="form-group full-width">
            <label>CNPJ *</label>
            <input
              type="text"
              name="cnpj"
              defaultValue={dados.cnpj}
              placeholder="00.000.000/0000-00"
              required
            />
          </div>

        </div>

        {/* Rodapé */}
        <div className="modal-footer">
          <button type="button" className="btn-cancel" onClick={onClose} disabled={isSaving}>Cancelar</button>
          <button type="submit" className="btn-confirm" disabled={isSaving}>
            {isSaving ? 'Salvando...' : 'Salvar Alterações'}
          </button>
        </div>
        </form>

      </div>
    </div>
  );
}