import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext'; // Puxando o contexto
import { authService } from '../../services/authService'; // Puxando o serviço da API
import './Login.css';

import logoAzul from '../../assets/senai-logo-azul.png';
import logoBranco from '../../assets/senai-logo-branco.png';

export function Login() {
  const navigate = useNavigate();

  // Pegamos a função login e a verificação do nosso contexto
  const { login, isAuthenticated } = useAuth();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(''); // Estado para mensagem de erro na tela

  // Se já estiver logado, manda direto pro dashboard
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email || !senha) {
      setErrorMsg("Preencha os campos para entrar.");
      return;
    }

    setIsLoading(true);

    try {
      // Chama o serviço que conecta com o Back-end
      const userData = await authService.login(email, senha);

      // Salva os dados no Contexto Global (que vai avisar a Sidebar e as Rotas)
      login(userData);

      navigate('/dashboard', { replace: true });
    } catch (err) {
      // Exibe o erro de forma mais amigável que um alert
      setErrorMsg(err.message || 'Não foi possível autenticar. Verifique suas credenciais e se a API está ativa.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">

      {/* --- LADO ESQUERDO --- */}
      <div className="login-left">
        <div className="login-form-container">

          <img src={logoAzul} alt="SENAI" className="logo-image-blue" />

          <h1 className="login-title">Bem-vindo</h1>
          <p className="login-subtitle">Faça login para continuar</p>

          <form onSubmit={handleLogin}>

            {/* Mensagem de Erro Visual */}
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
                {/* Troque o <a> pelo <Link> aqui: */}
                <Link to="/em-construcao" className="forgot-link">Esqueceu?</Link>
              </div>
              <div className="input-wrapper">
                <i className="fa-solid fa-lock input-icon"></i>
                <input
                  type={showPassword ? "text" : "password"}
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
              {isLoading ? 'Entrando...' : <>Entrar <i className="fa-solid fa-arrow-right"></i></>}
            </button>
          </form>

          {/* --- SESSÃO DO BOTÃO BIOMÉTRICO --- */}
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
                background: 'linear-gradient(90deg, #6474ff 0%, #9f52ff 100%)', // Gradiente roxo estilo imagem
                color: 'white',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '10px',
                transition: 'opacity 0.2s'
              }}
              onMouseOver={(e) => e.target.style.opacity = '0.9'}
              onMouseOut={(e) => e.target.style.opacity = '1'}
            >
              <i className="fa-solid fa-fingerprint" style={{ fontSize: '20px' }}></i>
              Acessar com IDigital
            </button>
          </div>
          {/* --------------------------------- */}

          <div className="login-footer">
            {/* Troque o <a> pelo <Link> aqui também: */}
            Precisa de ajuda? <Link to="/em-construcao" className="support-link">Fale com o suporte</Link>
          </div>

        </div>
      </div>

      {/* --- LADO DIREITO --- */}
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