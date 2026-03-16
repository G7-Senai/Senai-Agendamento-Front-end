import React from 'react';
import type { Device } from '../../types';
import './ModalDispositivos.css';

interface ModalDetalhesDispositivoProps {
  isOpen: boolean;
  onClose: () => void;
  dispositivo: Device | null;
  onEdit: (dev: Device) => void;
}

export function ModalDetalhesDispositivo({ isOpen, onClose, dispositivo, onEdit }: ModalDetalhesDispositivoProps): React.JSX.Element | null {
  if (!isOpen) return null;

  const dados: Device = dispositivo ?? {
    id: 0,
    deviceId: 'DEV-001-FAC',
    modelo: 'SpeedFace-V5L',
    fabricante: 'ZKTeco',
    sala: 'Laboratório de Automação Industrial',
    status: 'Online',
    firmware: 'v2.4.1',
    sinal: 'Forte',
    sinalPorcentagem: 92,
    lastSeen: 'Agora mesmo',
    dataHora: '23/01/2026, 14:05:50',
  };

  const getSignalColor = (porcentagem: number): string => {
    if (porcentagem > 70) return '#F97316';
    if (porcentagem > 30) return '#EAB308';
    return '#EF4444';
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container-device-details">
        <div className="modal-header-simple">
          <h3>Detalhes do Dispositivo</h3>
          <button className="close-btn" onClick={onClose}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="modal-body">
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

          <div className="device-info-grid">
            <div className="info-item-row">
              <div className="icon-box-purple"><i className="fa-solid fa-location-dot"></i></div>
              <div><label>Sala Vinculada</label><strong>{dados.sala}</strong></div>
            </div>
            <div className="info-item-row">
              <div className="icon-box-blue"><i className="fa-solid fa-cube"></i></div>
              <div><label>Fabricante</label><strong>{dados.fabricante}</strong></div>
            </div>
            <div className="info-item-row">
              <div className="icon-box-indigo"><i className="fa-solid fa-code"></i></div>
              <div><label>Versão do Firmware</label><strong>{dados.firmware}</strong></div>
            </div>
            <div className="info-item-row">
              <div className="icon-box-green"><i className="fa-solid fa-wifi"></i></div>
              <div style={{ width: '100%' }}>
                <label>Saúde do Sinal</label>
                <span className="signal-badge">{dados.sinal}</span>
                <div className="signal-bar-bg">
                  <div
                    className="signal-bar-fill"
                    style={{ width: `${dados.sinalPorcentagem}%`, backgroundColor: getSignalColor(dados.sinalPorcentagem) }}
                  ></div>
                </div>
                <span style={{ fontSize: '10px', float: 'right', marginTop: '2px' }}>{dados.sinalPorcentagem}%</span>
              </div>
            </div>
          </div>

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