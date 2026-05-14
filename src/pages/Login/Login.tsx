import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/authService';
import './Login.css';

import logoAzul from '../../assets/senai-logo-azul.png';
import logoBranco from '../../assets/senai-logo-branco.png';

export function Login(): React.JSX.Element {
  const navigate = useNavigate();
  const { login, isAuthenticated, user } = useAuth();

  const [email, setEmail] = useState<string>('');
  const [senha, setSenha] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (isAuthenticated) {
      const role = user?.role?.toLowerCase();
      const home = (role === 'user' || role === 'aluno') ? '/perfil' : '/dashboard';
      navigate(home, { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setErrorMsg('');

    if (!email || !senha) {
      setErrorMsg('Preencha os campos para entrar.');
      return;
    }

    setIsLoading(true);

    try {
      const userData = await authService.login(email, senha);
      login(userData);
      const role = userData.role?.toLowerCase();
      const home = (role === 'user' || role === 'aluno') ? '/perfil' : '/dashboard';
      navigate(home, { replace: true });
    } catch (err) {
      const error = err as Error;
      setErrorMsg(error.message || 'Não foi possível autenticar. Verifique suas credenciais e se a API está ativa.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* LADO ESQUERDO */}
      <div className="login-left">
        <div className="login-form-container">
          <img src={logoAzul} alt="SENAI" className="logo-image-blue" />
          <h1 className="login-title">Bem-vindo</h1>
          <p className="login-subtitle">Faça login para continuar</p>

          <form onSubmit={handleLogin}>
            {errorMsg && (
              <div style={{ color: '#d32f2f', backgroundColor: '#fdecea', padding: '10px', borderRadius: '5px', marginBottom: '15px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <i className="fa-solid fa-circle-exclamation"></i> {errorMsg}
              </div>
            )}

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
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="input-group">
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <label className="input-label">Senha</label>
                <Link to="/em-construcao" className="forgot-link">Esqueceu?</Link>
              </div>
              <div className="input-wrapper">
                <i className="fa-solid fa-lock input-icon"></i>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="input-field"
                  placeholder="Digite sua senha"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  disabled={isLoading}
                />
                <i
                  className={`fa-regular ${showPassword ? 'fa-eye-slash' : 'fa-eye'} toggle-password`}
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ cursor: 'pointer' }}
                ></i>
              </div>
            </div>

            <button type="submit" className="btn-login" disabled={isLoading}>
              {isLoading ? 'Entrando...' : <><span>Entrar</span> <i className="fa-solid fa-arrow-right"></i></>}
            </button>
          </form>

          <div style={{ marginTop: '25px', textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', margin: '20px 0', color: '#888' }}>
              <hr style={{ flex: 1, border: 'none', borderTop: '1px solid #ddd' }} />
              <span style={{ padding: '0 10px', fontSize: '14px' }}>ou</span>
              <hr style={{ flex: 1, border: 'none', borderTop: '1px solid #ddd' }} />
            </div>

            <button
              type="button"
              onClick={() => alert('Autenticação biométrica em desenvolvimento')}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                border: 'none',
                background: 'linear-gradient(90deg, #6474ff 0%, #9f52ff 100%)',
                color: 'white',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '10px',
                transition: 'opacity 0.2s',
              }}
              onMouseOver={(e) => (e.currentTarget.style.opacity = '0.9')}
              onMouseOut={(e) => (e.currentTarget.style.opacity = '1')}
            >
              <i className="fa-solid fa-fingerprint" style={{ fontSize: '20px' }}></i>
              Acessar com IDigital
            </button>
          </div>

          <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '14px', color: 'var(--text-secondary, #6B7280)' }}>
            Não tem conta? <Link to="/cadastro" className="support-link" style={{ fontWeight: 600 }}>Cadastre-se</Link>
          </div>

          <div className="login-footer">
            Precisa de ajuda? <Link to="/em-construcao" className="support-link">Fale com o suporte</Link>
          </div>
        </div>
      </div>

      {/* LADO DIREITO */}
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