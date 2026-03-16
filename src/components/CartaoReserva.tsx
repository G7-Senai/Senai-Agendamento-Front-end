import React from 'react';
import { FaCheck, FaTimes, FaExclamationTriangle } from 'react-icons/fa';
import './CartaoReserva.css';
import type { Reserva } from '../types';

interface CartaoReservaProps {
  dados: Reserva;
  aoAprovar: (id: number) => void;
  aoReprovar: (id: number) => void;
}

const CartaoReserva: React.FC<CartaoReservaProps> = ({ dados, aoAprovar, aoReprovar }) => {
  return (
    <div className="cartao-reserva">
      <div className="cartao-header">
        <div className="user-info">
          <img src={dados.avatarUrl} alt={dados.nomeUsuario} className="avatar" />
          <div>
            <div className="name-row">
              <h3>{dados.nomeUsuario}</h3>
              <span className={`badge status-${dados.status.toLowerCase()}`}>
                {dados.status}
              </span>
              {dados.temConflito && (
                <span className="badge conflito">
                  <FaExclamationTriangle /> Conflito
                </span>
              )}
            </div>
            <p className="user-email">{dados.emailUsuario}</p>
          </div>
        </div>
      </div>

      <div className="cartao-body">
        <div className="info-item">
          <label>Sala Solicitada</label>
          <strong>{dados.sala}</strong>
        </div>
        <div className="info-item">
          <label>Unidade</label>
          <strong>{dados.unidade}</strong>
        </div>
        <div className="info-item">
          <label>Data</label>
          <strong>{dados.data}</strong>
        </div>
        <div className="info-item">
          <label>Horário</label>
          <strong>{dados.horario}</strong>
        </div>
        <div className="info-item full-width">
          <label>Finalidade</label>
          <p>{dados.finalidade}</p>
        </div>
      </div>

      <div className="cartao-footer">
        <button onClick={() => aoAprovar(dados.id)} className="btn-approve">
          <FaCheck /> Aprovar
        </button>
        <button onClick={() => aoReprovar(dados.id)} className="btn-reject">
          <FaTimes /> Reprovar
        </button>
      </div>
    </div>
  );
};

export default CartaoReserva;