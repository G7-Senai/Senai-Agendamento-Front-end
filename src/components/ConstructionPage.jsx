import React from 'react';
import { useNavigate } from 'react-router-dom';

// Importando a logo para manter a identidade visual
import logoAzul from '../assets/senai-logo-azul.png';

export function ConstructionPage() {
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
      textAlign: 'center'
    }}>
      
      {/* LOGO SENAI AZUL */}
      <img src={logoAzul} alt="SENAI" style={{
        width: '150px',
        height: 'auto',
        marginBottom: '2rem'
      }} />

      {/* Ícone de Construção do FontAwesome */}
      <i className="fa-solid fa-person-digging" style={{
        fontSize: '5rem',
        color: '#00458e', // Cor azul padrão do SENAI
        marginBottom: '1rem'
      }}></i>
      
      {/* TÍTULO */}
      <h1 style={{
        color: '#111827',
        fontSize: '28px',
        fontWeight: 'bold',
        marginBottom: '0.5rem',
        marginTop: 0
      }}>
        Página em Construção
      </h1>
      
      {/* DESCRIÇÃO */}
      <p style={{
        color: '#6b7280',
        fontSize: '16px',
        marginBottom: '2rem',
        maxWidth: '400px'
      }}>
        Esta funcionalidade estará disponível em breve. Estamos trabalhando para trazer novidades para você!
      </p>
      
      {/* BOTÃO VOLTAR */}
      <button 
        onClick={() => navigate(-1)} // O navigate(-1) funciona como o botão "Voltar" do navegador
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
          textTransform: 'uppercase'
        }}
        onMouseOver={(e) => e.target.style.backgroundColor = '#003366'}
        onMouseOut={(e) => e.target.style.backgroundColor = '#00458e'}
      >
        <i className="fa-solid fa-arrow-left"></i>
        Voltar
      </button>
    </div>
  );
}