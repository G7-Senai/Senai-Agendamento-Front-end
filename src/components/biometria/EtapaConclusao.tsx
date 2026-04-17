import './Biometria.css';

interface Props {
  onVoltarPerfil: () => void;
}

export function EtapaConclusao({ onVoltarPerfil }: Props) {
  return (
    <div className="biometria-content biometria-sucesso">
      <div className="biometria-check-icon">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#00A63E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      </div>

      <h2>Cadastro Concluído!</h2>
      <p className="biometria-sucesso-subtitulo">
        Sua biometria facial foi cadastrada com sucesso.
      </p>

      <div className="biometria-info-card">
        <strong>O que isso significa?</strong>
        <ul>
          <li>Acesso rápido e seguro às salas</li>
          <li>Não precisa mais memorizar PINs</li>
          <li>Maior segurança para suas reservas</li>
        </ul>
      </div>

      <button
        className="biometria-btn biometria-btn--primary"
        onClick={onVoltarPerfil}
      >
        Voltar ao Perfil
      </button>
    </div>
  );
}
