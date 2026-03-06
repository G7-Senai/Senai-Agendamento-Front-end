import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Unauthorized.css';

export function Unauthorized() {
  const navigate = useNavigate();

  return (
    <div className="unauthorized-container">
      {/* Usando o ícone de escudo/alerta do FontAwesome */}
      <i className="fa-solid fa-shield-halved icon-403"></i>
      
      <h1>Acesso Restrito</h1>
      <p>
        Ops! Parece que você tentou acessar uma área reservada apenas para cargos específicos. 
        Se você acredita que isso é um erro, entre em contato com o suporte.
      </p>

      <button onClick={() => navigate('/dashboard')} className="btn-back">
        <i className="fa-solid fa-house"></i> Voltar para o Início
      </button>
    </div>
  );
}