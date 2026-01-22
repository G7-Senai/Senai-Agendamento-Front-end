import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logoSenai from '../../assets/logo-senai-novo.png'; // Caminho corrigido com ../../
import './Login.css';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = () => {
    // Validação simples
    if (!email || !password) {
      alert("Por favor, preencha todos os campos.");
      return;
    }

    // LÓGICA DE SIMULAÇÃO DE PERFIL
    // Salva o "cargo" no navegador para a Sidebar saber o que mostrar depois
    const emailLower = email.toLowerCase();
    
    if (emailLower.includes('admin')) {
      localStorage.setItem('userRole', 'admin');
    } else if (emailLower.includes('diretor')) {
      localStorage.setItem('userRole', 'diretor');
    } else {
      localStorage.setItem('userRole', 'aluno');
    }

    // REDIRECIONAMENTO CORRIGIDO
    // Antes estava '/super-admin/dashboard', agora é apenas '/dashboard'
    navigate('/dashboard');
  };

  return (
    <div className="login-background">
      <div className="login-container">
        
        <img src={logoSenai} alt="SENAI" className="senai-logo" />

        <div className="login-header">
          <h1>SENAI Agendamento</h1>
          <p>Sistema de Reserva de Salas</p>
        </div>

        <div className="login-card">
          <h2>Bem-vindo de volta</h2>

          <form>
            <div className="input-group">
              <label>E-mail</label>
              <input 
                type="email" 
                className="custom-input"
                placeholder="Digite seu e-mail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label>Senha</label>
              <div className="password-wrapper">
                <input 
                  type={showPassword ? "text" : "password"}
                  className="custom-input"
                  placeholder="Digite sua senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <i 
                  className={`fa-regular ${showPassword ? "fa-eye-slash" : "fa-eye"} show-pass-icon`}
                  onClick={() => setShowPassword(!showPassword)}
                ></i>
              </div>
            </div>

            <div className="forgot-link">
              <a href="#">Esqueci minha senha</a>
            </div>

            <button type="button" className="btn-senai-blue" onClick={handleLogin}>
              Entrar <i className="fa-solid fa-arrow-right-to-bracket"></i>
            </button>
          </form>
        </div>

        <footer className="footer-text">
          SENAI - Serviço Nacional de Aprendizagem Industrial
        </footer>
      </div>

      <div className="help-fab">
        <i className="fa-solid fa-question"></i> Ajuda
      </div>
    </div>
  );
}