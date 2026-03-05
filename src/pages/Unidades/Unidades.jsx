import { useState } from 'react';
import { Sidebar } from '../../components/Sidebar';
import { ModalNovaUnidade } from './ModalNovaUnidade';
import { ModalDetalhesUnidade } from './ModalDetalhesUnidade';
import { ModalEditarUnidade } from './ModalEditarUnidade';
import './Unidades.css';

export function Unidades() {
  // --- ESTADOS DOS MODAIS ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState(null);

  // --- DADOS INICIAIS (SIMULANDO O BANCO DE DADOS) ---
  const initialUnits = [
    {
      id: 1,
      nome: "SENAI Campinas",
      codigo: "SENAI-CAM-001",
      status: "Ativa",
      telefone: "(19) 3707-5000",
      email: "campinas@sp.senai.br",
      bairro: "Parque Imperador",
      rua: "Rua Pastor Cícero Canuto de Lima, 71",
      cidade: "Campinas",
      cep: "13040-084",
      uf: "SP"
    },
    {
      id: 2,
      nome: "SENAI São Paulo",
      codigo: "SENAI-SP-001",
      status: "Ativa",
      telefone: "(11) 3528-2000",
      email: "saopaulo@sp.senai.br",
      bairro: "Bela Vista",
      rua: "Av. Paulista, 1000",
      cidade: "São Paulo",
      cep: "01310-100",
      uf: "SP"
    },
    {
      id: 3,
      nome: "SENAI Jundiaí",
      codigo: "SENAI-JUN-001",
      status: "Ativa",
      telefone: "(11) 4586-4800",
      email: "jundiai@sp.senai.br",
      bairro: "Centro",
      rua: "Rua do Rosário, 300",
      cidade: "Jundiaí",
      cep: "13201-003",
      uf: "SP"
    },
    {
      id: 4,
      nome: "SENAI Sorocaba",
      codigo: "SENAI-SOR-001",
      status: "Em Manutenção",
      telefone: "(15) 3228-3000",
      email: "sorocaba@sp.senai.br",
      bairro: "Jardim Vergueiro",
      rua: "Praça Roberto Mange, 30",
      cidade: "Sorocaba",
      cep: "18030-015",
      uf: "SP"
    },
    {
      id: 5,
      nome: "SENAI Santos",
      codigo: "SENAI-SAN-001",
      status: "Inativa",
      telefone: "(13) 3202-5800",
      email: "santos@sp.senai.br",
      bairro: "Vila Nova",
      rua: "Av. Senador Feijó, 400",
      cidade: "Santos",
      cep: "11015-502",
      uf: "SP"
    }
  ];

  // Estado que guarda a lista atual (para podermos excluir itens)
  const [units, setUnits] = useState(initialUnits);

  // --- FUNÇÕES ---

  // 1. Abrir Detalhes
  const handleViewDetails = (unit) => {
    setSelectedUnit(unit);
    setIsDetailsOpen(true);
    setIsEditOpen(false);
  };

  // 2. Abrir Edição
  const handleEditUnit = (unit) => {
    setSelectedUnit(unit);
    setIsEditOpen(true);
    setIsDetailsOpen(false);
  };

  // 3. EXCLUIR UNIDADE (NOVA FUNÇÃO)
  const handleDeleteUnit = (unit) => {
    // Exibe o alerta nativo do navegador (igual ao seu print)
    const confirmacao = window.confirm(
      `Tem certeza que deseja excluir a unidade "${unit.nome}"?\n\nEsta ação não pode ser desfeita.`
    );

    if (confirmacao) {
      // Filtra a lista removendo o item que tem o ID selecionado
      const novaLista = units.filter((u) => u.id !== unit.id);
      setUnits(novaLista); // Atualiza a tela
    }
  };

  // Helper para cor do status
  const getStatusClass = (status) => {
    if (status === 'Ativa') return 'active';
    if (status === 'Em Manutenção') return 'warning';
    if (status === 'Inativa') return 'inactive';
    return '';
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="content-area">
        
        {/* Cabeçalho */}
        <header className="page-header-row">
            <div>
                <h1>Gestão de Unidades SENAI</h1>
                <p>{units.length} unidades cadastradas</p>
            </div>
            <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
                <i className="fa-solid fa-plus"></i> Nova Unidade
            </button>
        </header>

        {/* Filtros */}
        <section className="filter-card">
            <div className="filter-grid">
                <div className="filter-group">
                    <label>Buscar por Nome</label>
                    <div className="input-icon-wrapper">
                        <i className="fa-solid fa-magnifying-glass"></i>
                        <input type="text" placeholder="Digite o nome da unidade..." />
                    </div>
                </div>
                <div className="filter-group">
                    <label>Filtrar por Status</label>
                    <select>
                        <option>Todos os Status</option>
                        <option>Ativa</option>
                        <option>Em Manutenção</option>
                        <option>Inativa</option>
                    </select>
                </div>
            </div>
        </section>

        {/* Tabela Dinâmica */}
        <section className="table-card">
            <div className="table-responsive">
                <table className="blue-header-table">
                    <thead>
                        <tr>
                            <th style={{ width: '25%' }}>NOME DA UNIDADE</th>
                            <th>FONE</th>
                            <th>E-MAIL</th>
                            <th>BAIRRO</th>
                            <th>STATUS</th>
                            <th style={{ textAlign: 'right' }}>AÇÕES</th>
                        </tr>
                    </thead>
                    <tbody>
                        
                        {/* AQUI A MÁGICA ACONTECE: Geramos as linhas baseadas na lista 'units' */}
                        {units.map((unit) => (
                            <tr key={unit.id}>
                                <td>
                                    <div className="unit-info-cell">
                                        <div className="unit-icon"><i className="fa-regular fa-building"></i></div>
                                        <div className="unit-text">
                                            <strong>{unit.nome}</strong>
                                            <span>{unit.codigo}</span>
                                        </div>
                                    </div>
                                </td>
                                <td>{unit.telefone}</td>
                                <td>{unit.email}</td>
                                <td><i className="fa-solid fa-location-dot map-icon"></i> {unit.bairro}</td>
                                <td>
                                    <span className={`status-pill ${getStatusClass(unit.status)}`}>
                                        {unit.status}
                                    </span>
                                </td>
                                <td className="actions-cell">
                                    <i className="fa-regular fa-eye action-btn" 
                                       title="Ver Detalhes"
                                       onClick={() => handleViewDetails(unit)}></i>
                                    
                                    <i className="fa-regular fa-pen-to-square action-btn"
                                       title="Editar"
                                       onClick={() => handleEditUnit(unit)}></i>
                                    
                                    {/* Botão de Excluir Conectado */}
                                    <i className="fa-regular fa-trash-can action-btn delete"
                                       title="Excluir"
                                       onClick={() => handleDeleteUnit(unit)}></i>
                                </td>
                            </tr>
                        ))}

                        {/* Mensagem caso não tenha unidades */}
                        {units.length === 0 && (
                            <tr>
                                <td colSpan="6" style={{ textAlign: 'center', padding: '30px' }}>
                                    Nenhuma unidade encontrada.
                                </td>
                            </tr>
                        )}

                    </tbody>
                </table>
            </div>
        </section>

        {/* Cards de Resumo */}
        <section className="summary-cards-row">
            <div className="summary-card">
                <span>Unidades Ativas</span>
                <h3 className="text-green">
                    {units.filter(u => u.status === 'Ativa').length}
                </h3>
            </div>
            <div className="summary-card">
                <span>Em Manutenção</span>
                <h3 className="text-orange">
                    {units.filter(u => u.status === 'Em Manutenção').length}
                </h3>
            </div>
            <div className="summary-card">
                <span>Inativas</span>
                <h3 className="text-red">
                    {units.filter(u => u.status === 'Inativa').length}
                </h3>
            </div>
        </section>

      </main>

      {/* Modais */}
      <ModalNovaUnidade 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />

      <ModalDetalhesUnidade
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        unidade={selectedUnit}
        onEdit={handleEditUnit} 
      />

      <ModalEditarUnidade
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        unidade={selectedUnit}
      />

    </div>
  );
}