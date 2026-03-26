import { useState } from 'react';
import { registrarConsentimentoLGPD, LGPD_CONSENT_VERSION } from '../../hooks/ServicoBiometria';
import './Biometria.css';

interface Props {
  onContinuar: () => void;
}

export function EtapaOrientacoes({ onContinuar }: Props) {
  const [aceito, setAceito] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const handleContinuar = async () => {
    setCarregando(true);
    setErro(null);
    try {
      await registrarConsentimentoLGPD({ version: LGPD_CONSENT_VERSION, accepted: true });
      onContinuar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao registrar consentimento. Tente novamente.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <>
      <div className="biometria-card">
        <h3>📄 Termo de Consentimento — LGPD</h3>
        <p style={{ fontSize: '14.5px', lineHeight: '1.6' }}>
          De acordo com a <strong>Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018)</strong>,
          solicitamos seu consentimento para a coleta e tratamento dos seus dados biométricos faciais.
        </p>

        <p style={{ marginTop: '14px', fontSize: '14px' }}>
          <strong>Dados coletados:</strong> Imagens faciais capturadas pela câmera do dispositivo,
          utilizadas exclusivamente para geração de modelo biométrico de reconhecimento facial.
        </p>

        <p style={{ marginTop: '10px', fontSize: '14px' }}>
          <strong>Finalidade:</strong> Autenticação e controle de acesso às salas reservadas no SENAI.
        </p>

        <p style={{ marginTop: '10px', fontSize: '14px' }}>
          <strong>Tempo de retenção:</strong> Os dados serão mantidos enquanto houver vínculo ativo
          com a instituição ou até que o titular revogue o consentimento, mediante solicitação.
        </p>

        <p style={{ marginTop: '10px', fontSize: '14px' }}>
          <strong>Direitos do titular (art. 18 da LGPD):</strong> Você tem direito de acessar,
          corrigir e solicitar a exclusão dos seus dados biométricos a qualquer momento.
          O consentimento pode ser revogado na seção <em>Meu Perfil</em>.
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

      {erro && <div className="biometria-mensagem-erro">{erro}</div>}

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
        onClick={handleContinuar}
        disabled={!aceito || carregando}
      >
        {carregando ? 'Registrando consentimento...' : 'Continuar'}
      </button>
    </>
  );
}