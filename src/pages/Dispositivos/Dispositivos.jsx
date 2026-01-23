import { useState } from 'react';
import { Sidebar } from '../../components/Sidebar';
// Imports Corrigidos (Singular)
import { ModalNovoDispositivo } from './ModalNovoDispositivo';
import { ModalDetalhesDispositivo } from './ModalDetalhesDispositivo';
import './Dispositivos.css';

export function Dispositivos() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("Todos os Status");
  
  // Estados dos Modais
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState(null);

  // Dados Mockados
  const [devices, setDevices] = useState([
    { id: 1, deviceId: "DEV-001-FAC", modelo: "SpeedFace-V5L", fabricante: "ZKTeco", sala: "Laboratório de Automação Industrial", status: "Online", lastSeen: "Agora mesmo", firmware: "v2.4.1", sinal: "Forte", sinalPorcentagem: 92, dataHora: "23/01/2026, 14:05" },
    { id: 2, deviceId: "DEV-002-FAC", modelo: "DS-K1T671MF", fabricante: "Hikvision", sala: "Sala de Soldagem", status: "Online", lastSeen: "Agora mesmo", firmware: "v1.0.9", sinal: "Médio", sinalPorcentagem: 65, dataHora: "23/01/2026, 14:04" },
    { id: 3, deviceId: "DEV-003-FAC", modelo: "Face Access Pro", fabricante: "Henry", sala: "Oficina de Mecânica", status: "Offline", lastSeen: "1h atrás", firmware: "v3.0.0", sinal: "Sem sinal", sinalPorcentagem: 0, dataHora: "23/01/2026, 13:00" },
    { id: 4, deviceId: "DEV-004-FAC", modelo: "ProFace X", fabricante: "ZKTeco", sala: "Laboratório de Informática", status: "Online", lastSeen: "Agora mesmo", firmware: "v2.5.0", sinal: "Forte", sinalPorcentagem: 88, dataHora: "23/01/2026, 14:05" },
    { id: 5, deviceId: "DEV-005-FAC", modelo: "FaceDeep 5", fabricante: "Anviz", sala: "Sala de Usinagem CNC", status: "Online", lastSeen: "Agora mesmo", firmware: "v1.2.1", sinal: "Forte", sinalPorcentagem: 90, dataHora: "23/01/2026, 14:05" },
    { id: 6, deviceId: "DEV-006-FAC", modelo: "DS-K1T341AMF", fabricante: "Hikvision", sala: "Auditório Principal", status: "Offline", lastSeen: "2h atrás", firmware: "v1.1.0", sinal: "Sem sinal", sinalPorcentagem: 0, dataHora: "23/01/2026, 12:00" },
  ]);

  // Filtro
  const filteredDevices = devices.filter(dev => {
    const matchesSearch = dev.deviceId.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          dev.sala.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          dev.fabricante.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "Todos os Status" || dev.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // Ações
  const handleOpenCreate = () => {
    setSelectedDevice(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (dev) => {
    setSelectedDevice(dev);
    setIsModalOpen(true);
    setIsDetailsOpen(false);
  };

  const handleOpenDetails = (dev) => {
    setSelectedDevice(dev);
    setIsDetailsOpen(true);
  };

  const handleDelete = (dev) => {
    if(window.confirm(`Tem certeza que deseja excluir o dispositivo "${dev.deviceId}"?`)) {
      setDevices(devices.filter(d => d.id !== dev.id));
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="content-area">
        
        {/* Header */}
        <header className="page-header-row">
            <div>
                <h1>Gestão de Dispositivos de Biometria</h1>
                <p className="sub-header-text">{devices.length} dispositivos cadastrados</p>
            </div>
            <button className="btn-primary-dark" onClick={handleOpenCreate}>
                <i className="fa-solid fa-plus"></i> Cadastrar Novo Dispositivo
            </button>
        </header>

        {/* Cards Resumo */}
        <section className="device-summary-row">
            <div className="dev-summary-card">
                <div className="dev-icon-circle bg-green-light">
                    <i className="fa-solid fa-wifi"></i>
                </div>
                <div className="dev-card-content">
                    <span>Online</span>
                    <h3 className="text-green">{devices.filter(d => d.status === 'Online').length}</h3>
                </div>
            </div>
            <div className="dev-summary-card">
                <div className="dev-icon-circle bg-red-light">
                    <i className="fa-solid fa-wifi" style={{opacity:0.5, textDecoration:'line-through'}}></i>
                </div>
                <div className="dev-card-content">
                    <span>Offline</span>
                    <h3 className="text-red">{devices.filter(d => d.status === 'Offline').length}</h3>
                </div>
            </div>
            <div className="dev-summary-card">
                <div className="dev-icon-circle bg-purple-light">
                    <i className="fa-solid fa-chart-line"></i>
                </div>
                <div className="dev-card-content">
                    <span>Taxa de Disponibilidade</span>
                    <h3 className="text-purple">67%</h3>
                </div>
            </div>
        </section>

        {/* Filtros */}
        <section className="filters-row">
            <div className="search-input-box full-width">
                <i className="fa-solid fa-magnifying-glass"></i>
                <input 
                    type="text" 
                    placeholder="ID, fabricante ou sala..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <div className="filter-select-box">
                <i className="fa-solid fa-filter"></i>
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                    <option>Todos os Status</option>
                    <option>Online</option>
                    <option>Offline</option>
                </select>
            </div>
        </section>

        {/* Tabela */}
        <section className="table-card">
            <div className="table-responsive">
                <table className="clean-table">
                    <thead>
                        <tr>
                            <th>ID DO DISPOSITIVO</th>
                            <th>MODELO / FABRICANTE</th>
                            <th>SALA VINCULADA</th>
                            <th>STATUS DE CONEXÃO</th>
                            <th style={{textAlign:'right'}}>AÇÕES</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredDevices.map(dev => (
                            <tr key={dev.id} style={{backgroundColor: dev.status === 'Offline' ? '#FEF2F2' : 'white'}}>
                                <td>
                                    <div className="device-row-icon">
                                        <i className="fa-solid fa-bolt"></i> {dev.deviceId}
                                    </div>
                                </td>
                                <td>
                                    <div className="user-text-group">
                                        <strong>{dev.modelo}</strong>
                                        <span>{dev.fabricante}</span>
                                    </div>
                                </td>
                                <td>{dev.sala}</td>
                                <td>
                                    <div className="status-text-cell">
                                        <span className={`pill-sm ${dev.status === 'Online' ? 'on' : 'off'}`}>
                                            <span className="dot"></span> {dev.status}
                                        </span>
                                        <span className="time-ago">{dev.lastSeen}</span>
                                    </div>
                                </td>
                                <td className="actions-cell">
                                    <i className="fa-regular fa-eye action-btn" onClick={() => handleOpenDetails(dev)}></i>
                                    <i className="fa-regular fa-pen-to-square action-btn" onClick={() => handleOpenEdit(dev)}></i>
                                    <i className="fa-regular fa-trash-can action-btn delete" onClick={() => handleDelete(dev)}></i>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>

      </main>

      {/* --- AQUI ESTAVAM FALTANDO OS MODAIS --- */}
      
      <ModalNovoDispositivo 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        dispositivo={selectedDevice}
      />

      <ModalDetalhesDispositivo
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        dispositivo={selectedDevice}
        onEdit={handleOpenEdit}
      />

    </div>
  );
}