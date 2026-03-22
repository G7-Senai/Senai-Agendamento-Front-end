import React from 'react';
import { Link } from 'react-router-dom';
import logoAzul from '../../assets/senai-logo-azul.png';

export function Unauthorized(): React.JSX.Element {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', backgroundColor: '#f4f6f8' }}>
      <img src={logoAzul} alt="SENAI" style={{ width: '150px', marginBottom: '2rem' }} />
      <h1 style={{ color: '#00458e', fontSize: '3rem', marginBottom: '1rem' }}>403</h1>
      <h2 style={{ color: '#333', marginBottom: '1rem' }}>Acesso Negado</h2>
      <p style={{ color: '#666', marginBottom: '2rem' }}>Seu perfil não tem permissão para acessar esta área do sistema.</p>
      <Link
        to="/dashboard"
        style={{ backgroundColor: '#00458e', color: 'white', padding: '10px 20px', borderRadius: '5px', textDecoration: 'none', fontWeight: 'bold' }}
      >
        Voltar para o Dashboard
      </Link>
    </div>
  );
}