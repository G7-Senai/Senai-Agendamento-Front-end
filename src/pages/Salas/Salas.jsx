import { useState } from 'react';
import { Sidebar } from '../../components/Sidebar';
import { ModalNovaSala } from './ModalNovaSala';
import './Salas.css';

export function Salas() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSala, setSelectedSala] = useState(null);

  // Dados Mockados (Baseados na sua imagem 1)
  const [salas, setSalas] = useState([
    { id: 1, nome: "Laboratório de Automação Industrial", unidade: "SENAI Campinas", capacidade: "30 pessoas", dispositivo: "DEV-001-FAC", dias:['Segunda', 'Quarta'], requerAprovacao: true },
    { id: 2, nome: "Sala de Soldagem", unidade: "SENAI Campinas", capacidade: "20 pessoas", dispositivo: "DEV-002-FAC", dias:['Terça', 'Quinta'], requerAprovacao: false },
    { id: 3, nome: "Oficina de Mecânica", unidade: "SENAI São Paulo", capacidade: "25 pessoas", dispositivo: "DEV-003-FAC", dias:['Sexta'], requerAprovacao: false },
    { id: 4, nome: "Laboratório de Informática", unidade: "SENAI São Paulo", capacidade: "40 pessoas", dispositivo: "DEV-004-FAC", dias:['Segunda', 'Terça'], requerAprovacao: true },
    { id: 5, nome: "Sala de Usinagem CNC", unidade: "SENAI Jundiaí", capacidade: "15 pessoas", dispositivo: "DEV-005-FAC", dias:['Quarta'], requerAprovacao: false },
    { id: 6, nome: "Auditório Principal", unidade: "SENAI Campinas", capacidade: "100 pessoas", dispositivo: null, dias:['Sábado'], requerAprovacao: true },
  ]);

  // Filtro
  const filteredSalas = salas.filter(sala => 
    sala.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sala.unidade.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Ações
  const handleEdit = (sala) => {
    setSelectedSala(sala);
    setIsModalOpen(true);
  };

  const handleDelete = (sala) => {
    if(window.confirm(`Tem certeza que deseja excluir a sala "${sala.nome}"?`)) {
      setSalas(salas.filter(s => s.id !== sala.id));
    }
  };

  const handleCreate = () => {
    setSelectedSala(null); // Limpa para criar nova
    setIsModalOpen(true);
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="content-area">
        
        {/* Header */}
        <header className="page-header-row">
            <div>
                <h1>Gerenciar Salas</h1>
                <p className="sub-header-text">{salas.length} salas cadastradas</p>
            </div>
            <button className="btn-primary-dark" onClick={handleCreate}>
                <i className="fa-solid fa-plus"></i> Nova Sala
            </button>
        </header>

        {/* Busca */}
        <section className="filters-row">
            <div className="search-input-box full-width">
                <i className="fa-solid fa-magnifying-glass"></i>
                <input 
                    type="text" 
                    placeholder="Buscar por nome da sala ou unidade..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
        </section>

        {/* Tabela */}
        <section className="table-card">
            <div className="table-responsive">
                <table className="clean-table">
                    <thead>
                        <tr>
                            <th>NOME DA SALA</th>
                            <th>UNIDADE SENAI</th>
                            <th>CAPACIDADE</th>
                            <th>DISPOSITIVO FACIAL VINCULADO</th>
                            <th style={{textAlign:'right'}}>AÇÕES</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredSalas.map(sala => (
                            <tr key={sala.id}>
                                <td>
                                    <div className="user-info-cell">
                                        <div className="room-avatar">
                                            {sala.nome.charAt(0).toUpperCase()}
                                        </div>
                                        <strong>{sala.nome}</strong>
                                    </div>
                                </td>
                                <td>{sala.unidade}</td>
                                <td><span className="badge-capacity">{sala.capacidade}</span></td>
                                <td>
                                    {sala.dispositivo ? (
                                        <div className="device-link">
                                            <i className="fa-solid fa-wifi"></i> {sala.dispositivo}
                                        </div>
                                    ) : (
                                        <span className="device-none">Não vinculado</span>
                                    )}
                                </td>
                                <td className="actions-cell">
                                    <i className="fa-regular fa-pen-to-square action-btn" onClick={() => handleEdit(sala)}></i>
                                    <i className="fa-regular fa-trash-can action-btn delete" onClick={() => handleDelete(sala)}></i>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>

        {/* Cards Resumo */}
        <section className="summary-row">
            <div className="summary-box">
                <span>Total de Salas</span>
                <h3>{salas.length}</h3>
            </div>
            <div className="summary-box">
                <span>Dispositivos Vinculados</span>
                <h3 className="green">{salas.filter(s => s.dispositivo).length}</h3>
            </div>
            <div className="summary-box">
                <span>Capacidade Total</span>
                <h3 className="blue">230</h3>
            </div>
        </section>

      </main>

      {/* Modal Nova/Editar Sala */}
      <ModalNovaSala 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        sala={selectedSala}
      />

    </div>
  );
}