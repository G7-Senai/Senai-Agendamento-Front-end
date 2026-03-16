import React from 'react';
import type { Device } from '../../types';
import './ModalDispositivos.css';

interface ModalNovoDispositivoProps {
  isOpen: boolean;
  onClose: () => void;
  dispositivo: Device | null;
}

export function ModalNovoDispositivo({ isOpen, onClose, dispositivo }: ModalNovoDispositivoProps): React.JSX.Element | null {
  if (!isOpen) return null;

  const dados = dispositivo ?? {
    id: 0,
    deviceId: '',
    modelo: '',
    fabricante: '',
    sala: '',
    status: 'Online' as const,
    lastSeen: '',
    firmware: '',
    sinal: '',
    sinalPorcentagem: 0,
    dataHora: '',
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container-device-edit">
        <div className="modal-header-simple">
          <div>
            <h3>{dispositivo ? 'Editar Dispositivo' : 'Cadastrar Novo Dispositivo'}</h3>
            <p className="sub-header-text">Preencha os dados do dispositivo de biometria</p>
          </div>
          <button className="close-btn" onClick={onClose}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="modal-body">
          <div className="form-group full">
            <label>ID do Dispositivo *</label>
            <input type="text" defaultValue={dados.deviceId} placeholder="DEV-XXX-FAC" />
            <p className="help-text">Formato sugerido: DEV-XXX-FAC (será convertido para maiúsculas)</p>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Fabricante *</label>
              <select defaultValue={dados.fabricante}>
                <option value="">Selecione um fabricante</option>
                <option>ZKTeco</option>
                <option>Hikvision</option>
                <option>Intelbras</option>
                <option>Anviz</option>
              </select>
            </div>
            <div className="form-group">
              <label>Modelo *</label>
              <input type="text" defaultValue={dados.modelo} placeholder="Ex: SpeedFace-V5L" />
            </div>
          </div>

          <div className="form-group full">
            <label>Sala Vinculada (opcional)</label>
            <select defaultValue={dados.sala}>
              <option value="">Selecione uma sala</option>
              <option>Laboratório de Automação Industrial</option>
              <option>Sala de Soldagem</option>
              <option>Oficina de Mecânica</option>
              <option>Auditório Principal</option>
            </select>
            <p className="help-text">2 sala(s) disponível(is) para vinculação</p>
          </div>

          <div className="form-group full">
            <label>Versão do Firmware (opcional)</label>
            <input type="text" defaultValue={dados.firmware} placeholder="Ex: v2.4.1" />
          </div>

          <div className="info-box-blue">
            <i className="fa-solid fa-bolt"></i>
            <div>
              <strong>Importante sobre vinculação</strong>
              <p>Cada sala pode ter apenas um dispositivo de biometria vinculado. Após o cadastro, o dispositivo será automaticamente marcado como "Online" e começará a monitorar a saúde da conexão.</p>
            </div>
          </div>
        </div>

        <div className="modal-footer-details">
          <button className="btn-text" onClick={onClose}>Cancelar</button>
          <button className="btn-primary-dark">
            {dispositivo ? 'Salvar Alterações' : 'Cadastrar Dispositivo'}
          </button>
        </div>
      </div>
    </div>
  );
}