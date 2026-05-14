import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/authService';
import './VerificarCodigo.css';

import logoAzul from '../../assets/senai-logo-azul.png';
import logoBranco from '../../assets/senai-logo-branco.png';

const CODE_LENGTH = 6;
const RESEND_COOLDOWN = 60;

export function VerificarCodigo(): React.JSX.Element {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const email = (location.state as { email?: string })?.email || '';

  const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(''));
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!email) {
      navigate('/cadastro', { replace: true });
    }
  }, [email, navigate]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleDigitChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;

    const newDigits = [...digits];
    newDigits[index] = value;
    setDigits(newDigits);
    setErrorMsg('');

    if (value && index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, CODE_LENGTH);
    if (!pasted) return;
    const newDigits = Array(CODE_LENGTH).fill('');
    for (let i = 0; i < pasted.length; i++) {
      newDigits[i] = pasted[i];
    }
    setDigits(newDigits);
    const focusIdx = Math.min(pasted.length, CODE_LENGTH - 1);
    inputRefs.current[focusIdx]?.focus();
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const code = digits.join('');
    if (code.length !== CODE_LENGTH) {
      setErrorMsg('Insira o código completo de 6 dígitos.');
      return;
    }

    setIsLoading(true);

    try {
      const userData = await authService.verifyCode(email, code);
      login(userData);
      navigate('/perfil', { replace: true });
    } catch (err) {
      const error = err as Error;
      setErrorMsg(error.message || 'Código inválido.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    setErrorMsg('');
    setSuccessMsg('');

    try {
      await authService.resendCode(email);
      setSuccessMsg('Novo código enviado!');
      setCooldown(RESEND_COOLDOWN);
      setDigits(Array(CODE_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
    } catch (err) {
      const error = err as Error;
      setErrorMsg(error.message || 'Erro ao reenviar código.');
    }
  };

  if (!email) return <></>;

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="login-form-container verify-form-container">
          <img src={logoAzul} alt="SENAI" className="logo-image-blue" />
          <h1 className="login-title">Verificar E-mail</h1>
          <p className="login-subtitle">
            Enviamos um código de 6 dígitos para <strong>{email}</strong>
          </p>

          <form onSubmit={handleVerify}>
            {errorMsg && (
              <div className="error-box">
                <i className="fa-solid fa-circle-exclamation"></i> {errorMsg}
              </div>
            )}
            {successMsg && (
              <div className="success-box">
                <i className="fa-solid fa-circle-check"></i> {successMsg}
              </div>
            )}

            <div className="otp-container" onPaste={handlePaste}>
              {digits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => { inputRefs.current[idx] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  className="otp-input"
                  value={digit}
                  onChange={(e) => handleDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  disabled={isLoading}
                  autoFocus={idx === 0}
                />
              ))}
            </div>

            <button type="submit" className="btn-login" disabled={isLoading}>
              {isLoading ? 'Verificando...' : <><span>Verificar</span> <i className="fa-solid fa-check"></i></>}
            </button>
          </form>

          <div className="resend-section">
            <span>Não recebeu o código? </span>
            {cooldown > 0 ? (
              <span className="resend-cooldown">Reenviar em {cooldown}s</span>
            ) : (
              <button type="button" className="resend-link" onClick={handleResend}>
                Reenviar código
              </button>
            )}
          </div>

          <div className="login-footer">
            <Link to="/cadastro" className="support-link">Voltar ao cadastro</Link>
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
