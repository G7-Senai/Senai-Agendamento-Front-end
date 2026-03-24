import { useState } from 'react';
import './Biometria.css';

interface Props {
  onContinuar: () => void;
  onVoltar: () => void;
}

export function EtapaOrientacoes({ onContinuar, onVoltar }: Props) {
  const [aceito, setAceito] = useState(false);

  return (
    <>
      <div className="biometria-card">
        <h3>📄 Termo de Consentimento</h3>
        <p style={{ fontSize: '14.5px', lineHeight: '1.6' }}>
          De acordo com a Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018), 
          solicitamos seu consentimento para a coleta e tratamento dos seus dados biométricos faciais.
        </p>
        <p style={{ marginTop: '12px', fontSize: '14px' }}>
          <strong>Finalidade:</strong> Autenticação e controle de acesso às salas reservadas.
        </p>
      </div>

      <div className="biometria-checkbox">
        <input
          type="checkbox"
          id="lgpd"
          checked={aceito}
          onChange={(e) => setAceito(e.target.checked)}
        />
        <label htmlFor="lgpd">
          Li e concordo com os termos de consentimento para coleta e tratamento de dados biométricos faciais, conforme a LGPD.
        </label>
      </div>

      <div className="biometria-card">
        <h3>📸 Orientações para o Cadastro</h3>
        <ul style={{ fontSize: '14.5px', lineHeight: '1.7' }}>
          <li>Remova óculos, bonés e acessórios</li>
          <li>Posicione-se em local bem iluminado</li>
          <li>Mantenha o rosto centralizado na câmera</li>
          <li>Serão capturadas 3 fotos do seu rosto</li>
        </ul>
      </div>

      <button
        className="biometria-btn biometria-btn--primary"
        onClick={onContinuar}
        disabled={!aceito}           // ← Agora só depende do checkbox
      >
        Continuar
      </button>
    </>
  );
}