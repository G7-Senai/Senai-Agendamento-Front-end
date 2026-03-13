import { useState } from 'react';
import { Sidebar } from '../../components/Sidebar';
import { ModalDetalhesUsuarios } from './ModalDetalhesUsuarios';
import { ModalEditarUsuarios } from './ModalEditarUsuarios';
// Podemos reutilizar o ModalEditar para criar novo (passando usuario=null)
import './Usuarios.css';

export function Usuarios() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterUnit, setFilterUnit] = useState("Todas as Unidades");
  const [filterStatus, setFilterStatus] = useState("Todos os Status");

  // Estados dos Modals
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  // Modal Novo Usuario (usa o mesmo de Editar)
  const [isNewUserOpen, setIsNewUserOpen] = useState(false);

  // Dados Mockados (Baseado na sua imagem)
  const initialUsers = [
    { id: 1, nome: "Carlos Silva", cpf: "123.456.789-00", email: "carlos.silva@senai.br", cargo: "Administrador", unidade: "SENAI Campinas", departamento: "TI", statusBiometria: "Cadastrada", telefone: "(19) 98765-4321", dataCadastro: "14/01/2022" },
    { id: 2, nome: "Ana Paula Santos", cpf: "987.654.321-00", email: "ana.santos@senai.br", cargo: "Funcionário", unidade: "SENAI Campinas", departamento: "RH", statusBiometria: "Cadastrada", telefone: "(19) 91234-5678", dataCadastro: "20/03/2023" },
    { id: 3, nome: "Pedro Oliveira", cpf: "456.789.123-00", email: "pedro.oliveira@aluno.senai.br", cargo: "Aluno", unidade: "SENAI São Paulo", departamento: "Mecatrônica", statusBiometria: "Pendente", telefone: "(11) 99888-7777", dataCadastro: "10/02/2024" },
    { id: 4, nome: "Maria Fernandes", cpf: "321.654.987-00", email: "maria.fernandes@aluno.senai.br", cargo: "Aluno", unidade: "SENAI Campinas", departamento: "Logística", statusBiometria: "Não Cadastrada", telefone: "(19) 95555-4444", dataCadastro: "05/05/2024" },
    { id: 5, nome: "João Costa", cpf: "654.321.987-00", email: "joao.costa@senai.br", cargo: "Funcionário", unidade: "SENAI Jundiaí", departamento: "Manutenção", statusBiometria: "Cadastrada", telefone: "(11) 94444-3333", dataCadastro: "15/08/2023" },
    { id: 6, nome: "Empresa Tech Solutions", cpf: "12.345.678/0001-90", email: "contato@techsolutions.com.br", cargo: "Funcionário", unidade: "SENAI São Paulo", departamento: "Terceirizado", statusBiometria: "Não Cadastrada", telefone: "(11) 3333-2222", dataCadastro: "01/01/2024" },
    { id: 7, nome: "Visitante Externo", cpf: "987.654.321-00", email: "visitante.externo@senai.br", cargo: "Convidado", unidade: "SENAI Campinas", departamento: "Visita", statusBiometria: "Cadastrada", telefone: "(19) 91111-2222", dataCadastro: "Hoje" },
  ];

  const [users, setUsers] = useState(initialUsers);

  // Lógica de Filtro
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.nome.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          user.cpf.includes(searchTerm);
    const matchesUnit = filterUnit === "Todas as Unidades" || user.unidade === filterUnit;
    
    // Mapeando o filtro de status para o texto exato
    let matchesStatus = true;
    if (filterStatus === "Biometria Cadastrada") matchesStatus = user.statusBiometria === "Cadastrada";
    if (filterStatus === "Biometria Pendente") matchesStatus = user.statusBiometria === "Pendente";
    if (filterStatus === "Biometria Não Cadastrada") matchesStatus = user.statusBiometria === "Não Cadastrada";

    return matchesSearch && matchesUnit && matchesStatus;
  });

  // Funções de Ação
  const handleDelete = (user) => {
    if (window.confirm(`Tem certeza que deseja remover ${user.nome}?`)) {
      setUsers(users.filter(u => u.id !== user.id));
    }
  };

  const handleOpenDetails = (user) => {
    setSelectedUser(user);
    setIsDetailsOpen(true);
    setIsEditOpen(false);
  };

  const handleOpenEdit = (user) => {
    setSelectedUser(user);
    setIsEditOpen(true);
    setIsDetailsOpen(false);
  };

  // Helper de classe CSS
  const getCargoClass = (cargo) => {
    if (cargo === 'Administrador') return 'badge-role admin';
    if (cargo === 'Funcionário') return 'badge-role func';
    if (cargo === 'Aluno') return 'badge-role aluno';
    return 'badge-role convidado';
  };

  const getBioClass = (status) => {
    if (status === 'Cadastrada') return 'badge-bio cadastrada';
    if (status === 'Pendente') return 'badge-bio pendente';
    return 'badge-bio nao-cadastrada';
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="content-area">
        
        {/* Header */}
        <header className="page-header-row">
            <div>
                <h1>Gerenciar Usuários</h1>
                <p>{users.length} usuários cadastrados</p>
            </div>
            <button className="btn-primary-dark" onClick={() => setIsNewUserOpen(true)}>
                <i className="fa-solid fa-plus"></i> Novo Usuário
            </button>
        </header>

        {/* Filtros */}
        <section className="filters-row">
            <div className="search-input-box">
                <i className="fa-solid fa-magnifying-glass"></i>
                <input 
                    type="text" 
                    placeholder="Buscar por nome, e-mail ou CPF/CNPJ..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            
            <div className="filter-select-box">
                <i className="fa-solid fa-filter"></i>
                <select value={filterUnit} onChange={(e) => setFilterUnit(e.target.value)}>
                    <option>Todas as Unidades</option>
                    <option>SENAI Campinas</option>
                    <option>SENAI São Paulo</option>
                    <option>SENAI Jundiaí</option>
                </select>
            </div>

            <div className="filter-select-box">
                <i className="fa-solid fa-filter"></i>
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                    <option>Todos os Status</option>
                    <option>Biometria Cadastrada</option>
                    <option>Biometria Pendente</option>
                    <option>Biometria Não Cadastrada</option>
                </select>
            </div>
        </section>

        {/* Tabela */}
        <section className="table-card" style={{border: '1px solid #E5E7EB', borderRadius:'8px', overflow:'hidden'}}>
            <div className="table-responsive">
                <table className="clean-table">
                    <thead>
                        <tr>
                            <th>USUÁRIO</th>
                            <th>CPF/CNPJ</th>
                            <th>E-MAIL</th>
                            <th>CARGO</th>
                            <th>STATUS BIOMETRIA</th>
                            <th style={{textAlign:'right'}}>AÇÕES</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.map(user => (
                            <tr key={user.id}>
                                <td>
                                    <div className="user-info-cell">
                                        <div className="avatar-circle-sm">
                                            {user.nome.substring(0,2).toUpperCase()}
                                        </div>
                                        <div className="user-text-group">
                                            <strong>{user.nome}</strong>
                                            <span>{user.unidade}</span>
                                        </div>
                                    </div>
                                </td>
                                <td style={{fontFamily:'monospace', fontSize:'12px'}}>{user.cpf}</td>
                                <td>{user.email}</td>
                                <td>
                                    <span className={getCargoClass(user.cargo)}>{user.cargo}</span>
                                </td>
                                <td>
                                    <span className={getBioClass(user.statusBiometria)}>{user.statusBiometria}</span>
                                </td>
                                <td className="actions-cell">
                                    <i className="fa-regular fa-eye action-btn" onClick={() => handleOpenDetails(user)}></i>
                                    <i className="fa-regular fa-pen-to-square action-btn" onClick={() => handleOpenEdit(user)}></i>
                                    <i className="fa-regular fa-trash-can action-btn delete" onClick={() => handleDelete(user)}></i>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>

        {/* Cards Rodapé */}
        <section className="summary-row">
            <div className="summary-box">
                <span>Total de Usuários</span>
                <h3>{users.length}</h3>
            </div>
            <div className="summary-box">
                <span>Biometrias Cadastradas</span>
                <h3 className="green">{users.filter(u => u.statusBiometria === 'Cadastrada').length}</h3>
            </div>
            <div className="summary-box">
                <span>Pendentes</span>
                <h3 className="orange">{users.filter(u => u.statusBiometria === 'Pendente').length}</h3>
            </div>
            <div className="summary-box">
                <span>Não Cadastradas</span>
                <h3 className="red">{users.filter(u => u.statusBiometria === 'Não Cadastrada').length}</h3>
            </div>
        </section>

      </main>

      {/* Modais */}
      <ModalDetalhesUsuarios
        isOpen={isDetailsOpen} 
        onClose={() => setIsDetailsOpen(false)} 
        usuario={selectedUser}
        onEdit={handleOpenEdit}
      />

      <ModalEditarUsuarios
        isOpen={isEditOpen} 
        onClose={() => setIsEditOpen(false)} 
        usuario={selectedUser} 
      />

      {/* Reutilizando Modal de Edição para Novo Usuário (vazio) */}
      <ModalEditarUsuarios 
        isOpen={isNewUserOpen} 
        onClose={() => setIsNewUserOpen(false)} 
        usuario={null} 
      />

    </div>
  );
}
