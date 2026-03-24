import './Biometria.css';

interface Props {
  onVoltarPerfil: () => void;
}

export function EtapaConclusao({ onVoltarPerfil }: Props) {
  return (
    <div className="biometria-content biometria-sucesso">
      <div className="biometria-check">✓</div>
      <h2>Cadastro Concluído!</h2>
      <p style={{ color: '#555', marginBottom: '24px' }}>
        Sua biometria facial foi cadastrada com sucesso.
      </p>

      <div className="biometria-info-box">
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