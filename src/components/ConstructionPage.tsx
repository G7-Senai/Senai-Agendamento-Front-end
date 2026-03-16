import React from 'react';
import { useNavigate } from 'react-router-dom';
import logoAzul from '../assets/senai-logo-azul.png';

interface ConstructionPageProps {
  title?: string;
  icon?: string;
  description?: string;
}

export function ConstructionPage({ title, icon, description }: ConstructionPageProps): React.JSX.Element {
  const navigate = useNavigate();

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      backgroundColor: '#f4f6f8',
      fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif',
      padding: '20px',
      textAlign: 'center',
    }}>
      <img src={logoAzul} alt="SENAI" style={{ width: '150px', height: 'auto', marginBottom: '2rem' }} />

      <i
        className={`fa-solid ${icon ?? 'fa-person-digging'}`}
        style={{ fontSize: '5rem', color: '#00458e', marginBottom: '1rem' }}
      ></i>

      <h1 style={{ color: '#111827', fontSize: '28px', fontWeight: 'bold', marginBottom: '0.5rem', marginTop: 0 }}>
        {title ?? 'Página em Construção'}
      </h1>

      <p style={{ color: '#6b7280', fontSize: '16px', marginBottom: '2rem', maxWidth: '400px' }}>
        {description ?? 'Esta funcionalidade estará disponível em breve. Estamos trabalhando para trazer novidades para você!'}
      </p>

      <button
        onClick={() => navigate(-1)}
        style={{
          padding: '12px 24px',
          backgroundColor: '#00458e',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          fontWeight: 'bold',
          fontSize: '14px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          transition: 'background-color 0.2s',
          textTransform: 'uppercase',
        }}
        onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#003366')}
        onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#00458e')}
      >
        <i className="fa-solid fa-arrow-left"></i>
        Voltar
      </button>
    </div>
  );
}