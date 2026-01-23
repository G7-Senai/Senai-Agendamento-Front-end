import './ModalDetalhesUsuarios.css';

export function ModalEditarUsuarios({ isOpen, onClose, usuario }) {
  if (!isOpen) return null;

  // Se vier usuário (Edição), usa os dados dele. Se for null (Novo), fica vazio.
  const dados = usuario || {
    nome: "", 
    cpf: "", 
    telefone: "", 
    email: "", 
    cargo: "Funcionário", 
    unidade: "SENAI Campinas", 
    departamento: "", 
    statusBiometria: "Pendente"
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container-user-edit">
        
        <div className="modal-header-simple">
          <div>
            {/* Muda o título dinamicamente */}
            <h3>{usuario ? 'Editar Usuário' : 'Novo Usuário'}</h3>
            <p style={{fontSize: '12px', color:'#6B7280', margin:0}}>
              {usuario ? 'Atualize as informações do usuário' : 'Preencha os dados para cadastrar'}
            </p>
          </div>
          <button className="close-btn" onClick={onClose}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="modal-body">
            
            <div className="form-group full">
                <label>Nome Completo *</label>
                <input type="text" defaultValue={dados.nome} placeholder="Nome do usuário" />
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label>CPF/CNPJ *</label>
                    {/* --- CAMPO DESBLOQUEADO AQUI --- */}
                    <input 
                        type="text" 
                        defaultValue={dados.cpf} 
                        placeholder="000.000.000-00" 
                        // Removi o readOnly e o background cinza
                    />
                </div>
                <div className="form-group">
                    <label>Telefone</label>
                    <input type="text" defaultValue={dados.telefone} placeholder="(00) 00000-0000" />
                </div>
            </div>

            <div className="form-group full">
                <label>E-mail *</label>
                <input type="email" defaultValue={dados.email} placeholder="email@senai.br" />
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label>Cargo *</label>
                    <select defaultValue={dados.cargo}>
                        <option>Administrador</option>
                        <option>Funcionário</option>
                        <option>Aluno</option>
                        <option>Convidado</option>
                    </select>
                </div>
                <div className="form-group">
                    <label>Unidade SENAI *</label>
                    <select defaultValue={dados.unidade}>
                        <option>SENAI Campinas</option>
                        <option>SENAI São Paulo</option>
                        <option>SENAI Jundiaí</option>
                    </select>
                </div>
            </div>

            <div className="form-group full">
                <label>Departamento / Curso</label>
                <input type="text" defaultValue={dados.departamento} placeholder="Ex: TI, Mecatrônica..." />
            </div>

            <div className="form-group full">
                <label>Status da Biometria</label>
                <select defaultValue={dados.statusBiometria}>
                    <option value="Cadastrada">Cadastrada</option>
                    <option value="Pendente">Pendente</option>
                    <option value="Não Cadastrada">Não Cadastrada</option>
                </select>
            </div>

        </div>

        <div className="modal-footer-details">
            <button className="btn-text" onClick={onClose}>Cancelar</button>
            <button className="btn-primary-dark">
                {usuario ? 'Salvar Alterações' : 'Cadastrar Usuário'}
            </button>
        </div>

      </div>
    </div>
  );
}