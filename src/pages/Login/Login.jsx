import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import { useAuth } from '../../contexts/AuthContext';
import './Login.css';

import logoAzul from '../../assets/senai-logo-azul.png';
import logoBranco from '../../assets/senai-logo-branco.png';

export function Login() {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();
  
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false); 

  useEffect(() => {
    // Se o usuário já está autenticado, manda direto pro dashboard
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg(''); 

    if (!email || !senha) {
      setErrorMsg("Por favor, preencha e-mail e senha.");
      return;
    }

    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regexEmail.test(email)) {
      setErrorMsg("Por favor, insira um e-mail válido (ex: email@senai.br).");
      return;
    }

    try {
      setIsLoading(true);
      
      const userData = await authService.login(email, senha);
      login(userData); 
      navigate('/dashboard', { replace: true });
      
    } catch (err) {
      const msg = err.response?.data?.message || 'E-mail ou senha inválidos. Tente novamente.';
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="login-form-container">
          
          <img src={logoAzul} alt="SENAI" className="logo-image-blue" />

          <h1 className="login-title">Bem-vindo</h1>
          <p className="login-subtitle">Faça login para continuar</p>

          <form onSubmit={handleLogin} noValidate>
            
            {errorMsg && (
              <div className="error-box" role="alert" aria-live="assertive">
                <i className="fa-solid fa-circle-exclamation" aria-hidden="true"></i> {errorMsg}
              </div>
            )}

            <div className="input-group">
              <label htmlFor="emailInput" className="input-label">E-mail</label>
              <div className="input-wrapper">
                <i className="fa-regular fa-envelope input-icon" aria-hidden="true"></i>
                <input 
                  id="emailInput"
                  type="email" 
                  className="input-field" 
                  placeholder="seu.email@senai.br"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="input-group">
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <label htmlFor="senhaInput" className="input-label">Senha</label>
                <a href="#" className="forgot-link">Esqueceu?</a>
              </div>
              <div className="input-wrapper">
                <i className="fa-solid fa-lock input-icon" aria-hidden="true"></i>
                <input 
                  id="senhaInput"
                  type={showPassword ? "text" : "password"} 
                  className="input-field" 
                  placeholder="Digite sua senha"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  disabled={isLoading}
                />
                
                <i 
                  className={`fa-regular ${showPassword ? 'fa-eye-slash' : 'fa-eye'} toggle-password`}
                  role="button"
                  tabIndex="0"
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  onClick={() => setShowPassword(!showPassword)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setShowPassword(!showPassword);
                    }
                  }}
                ></i>
              </div>
            </div>

            <button type="submit" className="btn-login" disabled={isLoading}>
              {isLoading ? 'Entrando...' : (
                <>Entrar <i className="fa-solid fa-arrow-right" aria-hidden="true"></i></>
              )}
            </button>
          </form>

          <div className="login-divider">
            <span className="divider-line"></span>
            <span className="divider-text">ou</span>
            <span className="divider-line"></span>
          </div>

          <button 
            type="button" 
            className="btn-biometric"
            onClick={() => alert('Função de biometria em desenvolvimento')}
          >
            <i className="fa-solid fa-fingerprint" aria-hidden="true"></i> Acessar com IDigital
          </button>
          
          <div className="login-footer">
            Precisa de ajuda? <a href="#" className="support-link">Fale com o suporte</a>
          </div>

        </div>
      </div>

      <div className="login-right">
        <div className="circle-bg c1"></div>
        <div className="circle-bg c2"></div>

        <div className="brand-content">
            <img src={logoBranco} alt="SENAI" className="logo-image-white" />
            <div className="system-name">Sistema de Agendamento de Espaços</div>
            <div className="brand-line"></div>
        </div>
      </div>

    </div>
  );
}