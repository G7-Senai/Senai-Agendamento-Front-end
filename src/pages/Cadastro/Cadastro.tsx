import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../../services/authService';
import type { PublicUnit } from '../../services/authService';
import './Cadastro.css';

import logoAzul from '../../assets/senai-logo-azul.png';
import logoBranco from '../../assets/senai-logo-branco.png';

const ALLOWED_DOMAINS = [
  'al.senai.br',
  'fiea.org.br',
  'estudante.sesisenai.org.br',
  'teste.dev',
];

export function Cadastro(): React.JSX.Element {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [mainUnitId, setMainUnitId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [units, setUnits] = useState<PublicUnit[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [emailError, setEmailError] = useState('');
  const [cpfError, setCpfError] = useState('');

  useEffect(() => {
    authService.fetchPublicUnits().then(setUnits).catch(() => {});
  }, []);

  const validateEmail = (value: string) => {
    if (!value) {
      setEmailError('');
      return;
    }
    const domain = value.split('@')[1]?.toLowerCase();
    if (domain && !ALLOWED_DOMAINS.includes(domain)) {
      setEmailError('Use seu e-mail institucional (@al.senai.br, @fiea.org.br ou @estudante.sesisenai.org.br)');
    } else {
      setEmailError('');
    }
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    validateEmail(value);
  };

  const formatCpf = (value: string): string => {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
    if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
  };

  const validateCpf = (raw: string): boolean => {
    const digits = raw.replace(/\D/g, '');
    if (digits.length !== 11) return false;
    if (/^(\d)\1{10}$/.test(digits)) return false;

    let sum = 0;
    for (let i = 0; i < 9; i++) sum += Number(digits[i]) * (10 - i);
    let rest = (sum * 10) % 11;
    if (rest === 10) rest = 0;
    if (rest !== Number(digits[9])) return false;

    sum = 0;
    for (let i = 0; i < 10; i++) sum += Number(digits[i]) * (11 - i);
    rest = (sum * 10) % 11;
    if (rest === 10) rest = 0;
    return rest === Number(digits[10]);
  };

  const handleCpfChange = (value: string) => {
    const formatted = formatCpf(value);
    setIdentifier(formatted);
    const digits = formatted.replace(/\D/g, '');
    if (digits.length === 11) {
      setCpfError(validateCpf(digits) ? '' : 'CPF inválido');
    } else if (digits.length > 0) {
      setCpfError('');
    } else {
      setCpfError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name || !email || !identifier || !mainUnitId || !password || !confirmPassword) {
      setErrorMsg('Preencha todos os campos.');
      return;
    }

    // TODO: descomentar antes do deploy — bloqueio de domínio desabilitado em dev
    // if (emailError) return;

    const cpfDigits = identifier.replace(/\D/g, '');
    if (cpfDigits.length !== 11 || !validateCpf(cpfDigits)) {
      setCpfError('CPF inválido');
      return;
    }

    if (password.length < 8) {
      setErrorMsg('A senha deve ter no mínimo 8 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('As senhas não coincidem.');
      return;
    }

    setIsLoading(true);

    try {
      await authService.signUp({
        name,
        email,
        identifier: cpfDigits,
        password,
        confirmPassword,
        main_unit_id: mainUnitId,
      });
      navigate('/verificar-codigo', { state: { email } });
    } catch (err) {
      const error = err as Error;
      setErrorMsg(error.message || 'Erro ao criar conta.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="login-form-container cadastro-form-container">
          <img src={logoAzul} alt="SENAI" className="logo-image-blue" />
          <h1 className="login-title">Criar Conta</h1>
          <p className="login-subtitle">Preencha seus dados para se cadastrar</p>

          <form onSubmit={handleSubmit}>
            {errorMsg && (
              <div className="error-box">
                <i className="fa-solid fa-circle-exclamation"></i> {errorMsg}
              </div>
            )}

            <div className="input-group">
              <label className="input-label">Nome completo</label>
              <div className="input-wrapper">
                <i className="fa-regular fa-user input-icon"></i>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Seu nome completo"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">E-mail</label>
              <div className="input-wrapper">
                <i className="fa-regular fa-envelope input-icon"></i>
                <input
                  type="email"
                  className="input-field"
                  placeholder="seu.email@al.senai.br"
                  value={email}
                  onChange={(e) => handleEmailChange(e.target.value)}
                  disabled={isLoading}
                />
              </div>
              {emailError && <span className="field-error">{emailError}</span>}
              {!emailError && email && <span className="field-hint">Use seu e-mail institucional</span>}
            </div>

            <div className="input-group">
              <label className="input-label">CPF</label>
              <div className="input-wrapper">
                <i className="fa-regular fa-id-card input-icon"></i>
                <input
                  type="text"
                  className="input-field"
                  placeholder="000.000.000-00"
                  value={identifier}
                  onChange={(e) => handleCpfChange(e.target.value)}
                  disabled={isLoading}
                  inputMode="numeric"
                />
              </div>
              {cpfError && <span className="field-error">{cpfError}</span>}
            </div>

            <div className="input-group">
              <label className="input-label">Unidade</label>
              <div className="input-wrapper">
                <i className="fa-solid fa-building input-icon"></i>
                <select
                  className="input-field select-field"
                  value={mainUnitId}
                  onChange={(e) => setMainUnitId(e.target.value)}
                  disabled={isLoading}
                >
                  <option value="">Selecione sua unidade</option>
                  {units.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Senha</label>
              <div className="input-wrapper">
                <i className="fa-solid fa-lock input-icon"></i>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="input-field"
                  placeholder="Mínimo 8 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                />
                <i
                  className={`fa-regular ${showPassword ? 'fa-eye-slash' : 'fa-eye'} toggle-password`}
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ cursor: 'pointer' }}
                ></i>
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Confirmar Senha</label>
              <div className="input-wrapper">
                <i className="fa-solid fa-lock input-icon"></i>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="input-field"
                  placeholder="Repita a senha"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isLoading}
                />
                <i
                  className={`fa-regular ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'} toggle-password`}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{ cursor: 'pointer' }}
                ></i>
              </div>
            </div>

            <button type="submit" className="btn-login" disabled={isLoading}>
              {isLoading ? 'Cadastrando...' : <><span>Cadastrar</span> <i className="fa-solid fa-arrow-right"></i></>}
            </button>
          </form>

          <div className="login-footer">
            Já tem conta? <Link to="/login" className="support-link">Faça login</Link>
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
