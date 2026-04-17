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
      {/* Termo de Consentimento LGPD */}
      <div className="biometria-card">
        <h3>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0066CC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
          Termo de Consentimento
        </h3>

        <div className="biometria-termo-card">
          <p className="biometria-termo-titulo">
            Consentimento para Coleta e Tratamento de Dados Biométricos
          </p>

          <p className="biometria-termo-texto">
            De acordo com a <strong>Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018)</strong>,
            solicitamos seu consentimento para a coleta e tratamento dos seus dados biométricos faciais.
          </p>

          <p className="biometria-termo-subtitulo">Finalidade:</p>
          <ul className="biometria-termo-lista">
            <li>Autenticação e controle de acesso às salas reservadas</li>
            <li>Garantir a segurança das instalações</li>
            <li>Verificar a identidade do usuário</li>
          </ul>

          <p className="biometria-termo-subtitulo">Seus Direitos:</p>
          <ul className="biometria-termo-lista">
            <li>Confirmação da existência de tratamento</li>
            <li>Acesso aos dados</li>
            <li>Correção de dados incompletos, inexatos ou desatualizados</li>
            <li>Eliminação dos dados tratados com seu consentimento</li>
            <li>Revogação do consentimento</li>
          </ul>

          <p className="biometria-termo-subtitulo">Armazenamento e Segurança:</p>
          <p className="biometria-termo-texto">
            Seus dados biométricos serão armazenados de forma criptografada na infraestrutura do SENAI,
            sem compartilhamento com terceiros.
          </p>

          <p className="biometria-termo-subtitulo">Prazo de Armazenamento:</p>
          <p className="biometria-termo-texto">
            Os dados serão mantidos enquanto houver vínculo ativo com a instituição ou até que
            o titular solicite a exclusão.
          </p>

          <div className="biometria-termo-contato">
            Dúvidas: <a href="mailto:lgpd@senai.br">lgpd@senai.br</a>
          </div>
        </div>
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

      {/* Orientações para o Cadastro */}
      <div className="biometria-orientacoes-card">
        <h3>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0066CC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
            <circle cx="12" cy="13" r="4"/>
          </svg>
          Orientações para o Cadastro
        </h3>
        <ul>
          <li>Remova óculos, bonés e acessórios</li>
          <li>Posicione-se em local bem iluminado</li>
          <li>Mantenha o rosto centralizado na câmera</li>
          <li>Será capturada 1 foto do seu rosto</li>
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
