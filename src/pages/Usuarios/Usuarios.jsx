import React, { useState, useEffect } from 'react';
import { Sidebar } from '../../components/Sidebar'; // Mantenha se o App.jsx NÃO tiver a Sidebar global
import { ModalDetalhesUsuarios } from './ModalDetalhesUsuarios';
import { ModalEditarUsuarios } from './ModalEditarUsuarios';
import './Usuarios.css';

export function Usuarios() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterUnit, setFilterUnit] = useState("Todas as Unidades");
  const [filterStatus, setFilterStatus] = useState("Todos os Status");

  // Estados da API
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  // Estados dos Modals
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isNewUserOpen, setIsNewUserOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // --- INTEGRAÇÃO COM A API ---
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      const token = localStorage.getItem('accessToken');
      
      // Ajuste a URL para a rota real do seu Back-end que lista os usuários
      const response = await fetch('http://localhost:8080/api/users', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Falha ao buscar dados do servidor.');
      }

      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error(error);
      setErrorMsg("Não foi possível carregar os usuários. Verifique se a API está online.");
    } finally {
      setIsLoading(false);
    }
  };

  // --- LÓGICA DE FILTRO ---
  const filteredUsers = users.filter(user => {
    // Usamos fallback (|| '') para evitar erros caso a API devolva algum campo nulo
    const nome = user.nome || '';
    const email = user.email || '';
    const cpf = user.cpf || '';
    const unidade = user.unidade || 'SENAI Campinas'; // Default caso não venha da API
    
    // Adaptando o status da biometria da API (que costuma ser true/false) para o seu texto
    const statusBio = user.biometria ? "Cadastrada" : "Pendente"; 

    const matchesSearch = nome.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          cpf.includes(searchTerm);
                          
    const matchesUnit = filterUnit === "Todas as Unidades" || unidade === filterUnit;
    
    let matchesStatus = true;
    if (filterStatus === "Biometria Cadastrada") matchesStatus = statusBio === "Cadastrada";
    if (filterStatus === "Biometria Pendente") matchesStatus = statusBio === "Pendente";
    if (filterStatus === "Biometria Não Cadastrada") matchesStatus = statusBio === "Não Cadastrada";

    return matchesSearch && matchesUnit && matchesStatus;
  });

  // --- FUNÇÕES DE AÇÃO ---
  const handleDelete = async (user) => {
    if (window.confirm(`Tem certeza que deseja remover ${user.nome}?`)) {
      try {
        const token = localStorage.getItem('accessToken');
        // Exemplo de chamada de exclusão na API
        const response = await fetch(`http://localhost:8080/api/users/${user.id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
          setUsers(users.filter(u => u.id !== user.id)); // Atualiza a tela após deletar no banco
        } else {
          alert('Erro ao excluir usuário no servidor.');
        }
      } catch (error) {
        alert('Erro de conexão ao tentar excluir.');
      }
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

  // --- HELPERS CSS ---
  const getCargoClass = (role) => {
    // Adaptando para os roles reais que vêm da API (em uppercase geralmente)
    const cargoNormalizado = role?.toUpperCase() || '';
    if (cargoNormalizado === 'ADMIN' || cargoNormalizado === 'SUPERADMIN') return 'badge-role admin';
    if (cargoNormalizado === 'EMPLOYEE') return 'badge-role func';
    if (cargoNormalizado === 'STUDENT') return 'badge-role aluno';
    return 'badge-role convidado';
  };

  const getBioClass = (biometriaBool) => {
    if (biometriaBool) return 'badge-bio cadastrada';
    return 'badge-bio pendente';
  };

  return (
    <div className="dashboard-layout">
      {/* ⚠️ Se a Sidebar estiver duplicada, APAGUE a linha abaixo! */}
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

        {/* MENSAGEM DE ERRO (Se a API falhar) */}
        {errorMsg && (
          <div style={{ padding: '15px', backgroundColor: '#FEF2F2', color: '#DC2626', borderRadius: '8px', marginBottom: '20px' }}>
            <i className="fa-solid fa-triangle-exclamation"></i> {errorMsg}
          </div>
        )}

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
                        {isLoading ? (
                            <tr><td colSpan="6" style={{textAlign: 'center', padding: '20px'}}>Carregando usuários...</td></tr>
                        ) : filteredUsers.length === 0 ? (
                            <tr><td colSpan="6" style={{textAlign: 'center', padding: '20px'}}>Nenhum usuário encontrado.</td></tr>
                        ) : (
                            filteredUsers.map(user => (
                                <tr key={user.id}>
                                    <td>
                                        <div className="user-info-cell">
                                            <div className="avatar-circle-sm">
                                                {user.nome ? user.nome.substring(0,2).toUpperCase() : 'US'}
                                            </div>
                                            <div className="user-text-group">
                                                <strong>{user.nome || 'Usuário'}</strong>
                                                <span>{user.unidade || 'SENAI Campinas'}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{fontFamily:'monospace', fontSize:'12px'}}>{user.cpf || 'Não informado'}</td>
                                    <td>{user.email}</td>
                                    <td>
                                        <span className={getCargoClass(user.role || user.cargo)}>
                                            {/* Traduz o role do banco para a tela */}
                                            {user.role === 'SUPERADMIN' || user.role === 'ADMIN' ? 'Administrador' : 
                                             user.role === 'EMPLOYEE' ? 'Funcionário' : 
                                             user.role === 'STUDENT' ? 'Aluno' : 'Convidado'}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={getBioClass(user.biometria)}>
                                            {user.biometria ? 'Cadastrada' : 'Pendente'}
                                        </span>
                                    </td>
                                    <td className="actions-cell" style={{textAlign: 'right'}}>
                                        <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end' }}>
                                            <i className="fa-regular fa-eye action-btn" style={{cursor: 'pointer', color: '#6B7280'}} onClick={() => handleOpenDetails(user)}></i>
                                            <i className="fa-regular fa-pen-to-square action-btn" style={{cursor: 'pointer', color: '#6B7280'}} onClick={() => handleOpenEdit(user)}></i>
                                            <i className="fa-regular fa-trash-can action-btn delete" style={{cursor: 'pointer', color: '#EF4444'}} onClick={() => handleDelete(user)}></i>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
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
                {/* Considerando user.biometria como boolean vindo da API */}
                <h3 className="green">{users.filter(u => u.biometria).length}</h3>
            </div>
            <div className="summary-box">
                <span>Pendentes / Não Cadastradas</span>
                <h3 className="orange">{users.filter(u => !u.biometria).length}</h3>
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

      <ModalEditarUsuarios 
        isOpen={isNewUserOpen} 
        onClose={() => setIsNewUserOpen(false)} 
        usuario={null} 
      />

    </div>
  );
}