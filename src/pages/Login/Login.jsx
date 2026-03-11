import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';

// IMPORTANTE: Importando as imagens da pasta assets
// O caminho '../../assets/' sobe duas pastas (de Login para pages, de pages para src) e entra em assets
import logoAzul from '../../assets/senai-logo-azul.png';
import logoBranco from '../../assets/senai-logo-branco.png';

export function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !senha) {
      alert("Preencha os campos para entrar");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: senha }),
      });

      if (!response.ok) {
        throw new Error('Credenciais inválidas');
      }

      const data = await response.json();
      const payload = JSON.parse(atob(data.accessToken.split('.')[1]));
      const roleMap = {
        'SUPERADMIN': 'superadmin',
        'ADMIN': 'admin',
        'EMPLOYEE': 'aluno',
        'STUDENT': 'aluno',
        'TEMPORARY': 'aluno',
      };
      const role = roleMap[payload.role] || 'aluno';

      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('userRole', role);
      navigate('/dashboard');
    } catch {
      alert('Não foi possível autenticar. Verifique suas credenciais e se a API está ativa.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      
      {/* --- LADO ESQUERDO --- */}
      <div className="login-left">
        <div className="login-form-container">
          
          {/* LOGO SENAI AZUL (Imagem) */}
          <img src={logoAzul} alt="SENAI" className="logo-image-blue" />

          <h1 className="login-title">Bem-vindo</h1>
          <p className="login-subtitle">Faça login para continuar</p>

          <form onSubmit={handleLogin}>
            
            <div className="input-group">
              <label className="input-label">E-mail</label>
              <div className="input-wrapper">
                <i className="fa-regular fa-envelope input-icon"></i>
                <input 
                  type="email" 
                  className="input-field" 
                  placeholder="seu.email@senai.br"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="input-group">
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <label className="input-label">Senha</label>
                <a href="#" className="forgot-link">Esqueceu?</a>
              </div>
              <div className="input-wrapper">
                <i className="fa-solid fa-lock input-icon"></i>
                <input 
                  type={showPassword ? "text" : "password"} 
                  className="input-field" 
                  placeholder="Digite sua senha"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                />
                <i 
                  className={`fa-regular ${showPassword ? 'fa-eye-slash' : 'fa-eye'} toggle-password`}
                  onClick={() => setShowPassword(!showPassword)}
                ></i>
              </div>
            </div>

            <button type="submit" className="btn-login">
              {isLoading ? 'Entrando...' : <>Entrar <i className="fa-solid fa-arrow-right"></i></>}
            </button>

          </form>

          <div className="tip-box">
            <i className="fa-solid fa-lightbulb" style={{ marginRight: 5 }}></i>
            <strong>Dica para teste:</strong>
            Use <span className="tip-email" onClick={() => setEmail('superadmin@senai.br')}>superadmin@senai.br</span> para acesso SUPERADMIN
          </div>

          <div className="login-footer">
            Precisa de ajuda? <a href="#" className="support-link">Fale com o suporte</a>
          </div>

        </div>
      </div>

      {/* --- LADO DIREITO --- */}
      <div className="login-right">
        {/* Círculos de Fundo */}
        <div className="circle-bg c1"></div>
        <div className="circle-bg c2"></div>

        <div className="brand-content">
            
            {/* LOGO SENAI BRANCO (Imagem) */}
            <img src={logoBranco} alt="SENAI" className="logo-image-white" />

            <div className="system-name">Sistema de Agendamento de Espaços</div>
            <div className="brand-line"></div>
        </div>
      </div>

    </div>
  );
}