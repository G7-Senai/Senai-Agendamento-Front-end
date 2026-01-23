import './ModalDispositivos.css';

export function ModalDetalhesDispositivo({ isOpen, onClose, dispositivo, onEdit }) {
  if (!isOpen) return null;

  const dados = dispositivo || {
    deviceId: "DEV-001-FAC",
    modelo: "SpeedFace-V5L",
    fabricante: "ZKTeco",
    sala: "Laboratório de Automação Industrial",
    status: "Online",
    firmware: "v2.4.1",
    sinal: "Forte",
    sinalPorcentagem: 92,
    lastSeen: "Agora mesmo",
    dataHora: "23/01/2026, 14:05:50"
  };

  // Helper para cor do sinal
  const getSignalColor = (porcentagem) => {
    if (porcentagem > 70) return '#F97316'; // Laranja forte (como na imagem)
    if (porcentagem > 30) return '#EAB308'; // Amarelo
    return '#EF4444'; // Vermelho
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container-device-details">
        
        {/* Header */}
        <div className="modal-header-simple">
          <h3>Detalhes do Dispositivo</h3>
          <button className="close-btn" onClick={onClose}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="modal-body">
            
            {/* Topo: Ícone + ID */}
            <div className="device-profile-header">
                <div className="device-icon-large">
                    <i className="fa-solid fa-wave-square"></i>
                </div>
                <div>
                    <h2 className="device-id-title">{dados.deviceId}</h2>
                    <span className="device-model-sub">{dados.fabricante} - {dados.modelo}</span>
                    <span className={`status-badge-pill ${dados.status === 'Online' ? 'online' : 'offline'}`}>
                        <span className="dot"></span> {dados.status}
                    </span>
                </div>
            </div>

            <div className="divider"></div>

            {/* Grid de Informações */}
            <div className="device-info-grid">
                
                <div className="info-item-row">
                    <div className="icon-box-purple"><i className="fa-solid fa-location-dot"></i></div>
                    <div>
                        <label>Sala Vinculada</label>
                        <strong>{dados.sala}</strong>
                    </div>
                </div>

                <div className="info-item-row">
                    <div className="icon-box-blue"><i className="fa-solid fa-cube"></i></div>
                    <div>
                        <label>Fabricante</label>
                        <strong>{dados.fabricante}</strong>
                    </div>
                </div>

                <div className="info-item-row">
                    <div className="icon-box-indigo"><i className="fa-solid fa-code"></i></div>
                    <div>
                        <label>Versão do Firmware</label>
                        <strong>{dados.firmware}</strong>
                    </div>
                </div>

                <div className="info-item-row">
                    <div className="icon-box-green"><i className="fa-solid fa-wifi"></i></div>
                    <div style={{width: '100%'}}>
                        <div style={{display:'flex', justifyContent:'space-between'}}>
                            <label>Saúde do Sinal</label>
                        </div>
                        <span className="signal-badge">{dados.sinal}</span>
                        {/* Barra de Progresso */}
                        <div className="signal-bar-bg">
                            <div 
                                className="signal-bar-fill" 
                                style={{
                                    width: `${dados.sinalPorcentagem}%`, 
                                    backgroundColor: getSignalColor(dados.sinalPorcentagem)
                                }}
                            ></div>
                        </div>
                        <span style={{fontSize:'10px', float:'right', marginTop:'2px'}}>
                            {dados.sinalPorcentagem}%
                        </span>
                    </div>
                </div>

            </div>

            {/* Caixa Inferior de Comunicação */}
            <div className="last-comm-box">
                <div className="comm-item">
                    <span className="comm-label">Última Comunicação</span>
                    <strong className="comm-value">{dados.lastSeen}</strong>
                </div>
                <div className="comm-item right-align">
                    <span className="comm-label">Data/Hora</span>
                    <span className="comm-value-mono">{dados.dataHora}</span>
                </div>
            </div>

        </div>

        <div className="modal-footer-details">
            <button className="btn-text" onClick={onClose}>Fechar</button>
            <button className="btn-primary-dark" onClick={() => onEdit(dados)}>
                <i className="fa-regular fa-pen-to-square"></i> Editar Dispositivo
            </button>
        </div>

      </div>
    </div>
  );
}