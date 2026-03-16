import React from 'react';
import type { Unit } from '../../types';
import './ModalDetalhesUnidade.css';

interface ModalDetalhesUnidadeProps {
  isOpen: boolean;
  onClose: () => void;
  unidade: Unit | null;
  onEdit: (unit: Unit) => void;
}

interface UnidadeDetalhes {
  nome: string;
  codigo: string;
  status: string;
  telefone: string;
  email: string;
  rua: string;
  bairro: string;
  cep: string;
}

export function ModalDetalhesUnidade({ isOpen, onClose, unidade, onEdit }: ModalDetalhesUnidadeProps): React.JSX.Element | null {
  if (!isOpen) return null;

  const dados: UnidadeDetalhes = unidade
    ? { nome: unidade.nome, codigo: unidade.id?.slice(0, 8).toUpperCase() ?? '', status: unidade.status === 'ATIVO' ? 'Ativa' : 'Inativa', telefone: '', email: '', rua: unidade.endereco ?? '', bairro: '', cep: '' }
    : { nome: 'SENAI Campinas', codigo: 'SENAI-CAM-001', status: 'Ativa', telefone: '(19) 3707-5000', email: 'campinas@sp.senai.br', rua: 'Rua Pastor Cícero Canuto de Lima, 71', bairro: 'Parque Imperador - Campinas/SP', cep: '13040-084' };

  return (
    <div className="modal-overlay">
      <div className="modal-container-details">
        <div className="modal-header-simple">
          <h3>Detalhes da Unidade</h3>
          <button className="close-btn" onClick={onClose}><i className="fa-solid fa-xmark"></i></button>
        </div>
        <div className="modal-body">
          <div className="unit-profile-header">
            <div className="big-icon-box"><i className="fa-regular fa-building"></i></div>
            <div className="unit-profile-info">
              <h2>{dados.nome}</h2>
              <span className="unit-code">{dados.codigo}</span>
              <span className={`status-badge ${dados.status === 'Ativa' ? 'active' : 'inactive'}`}>{dados.status}</span>
            </div>
          </div>
          <div className="divider"></div>
          <div className="info-grid-row">
            <div className="info-item">
              <div className="icon-circle blue-light"><i className="fa-solid fa-phone"></i></div>
              <div><label>Telefone</label><strong>{dados.telefone || '—'}</strong></div>
            </div>
            <div className="info-item">
              <div className="icon-circle green-light"><i className="fa-regular fa-envelope"></i></div>
              <div><label>E-mail</label><strong>{dados.email || '—'}</strong></div>
            </div>
          </div>
          <div className="info-item address-item">
            <div className="icon-circle purple-light"><i className="fa-solid fa-location-dot"></i></div>
            <div>
              <label>Endereço Completo</label>
              <strong>{dados.rua || '—'}</strong>
              {dados.bairro && <span>{dados.bairro}</span>}
              {dados.cep && <span>CEP: {dados.cep}</span>}
            </div>
          </div>
        </div>
        <div className="modal-footer-details">
          <button className="btn-text" onClick={onClose}>Fechar</button>
          <button className="btn-edit" onClick={() => unidade && onEdit(unidade)}>
            <i className="fa-regular fa-pen-to-square"></i> Editar Unidade
          </button>
        </div>
      </div>
    </div>
  );
}