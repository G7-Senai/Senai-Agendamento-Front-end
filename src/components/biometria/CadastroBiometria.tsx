import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from '../../components/Sidebar';
import { cadastrarBiometria, verificarConsentimentoLGPD } from '../../hooks/ServicoBiometria';
import { EtapaOrientacoes } from './EtapaOrientacoes';
import { EtapaCaptura } from './EtapaCaptura';
import { EtapaConclusao } from './EtapaConclusao';
import './Biometria.css';

type Etapa = 1 | 2 | 3;

export function CadastroBiometria() {
  const navigate = useNavigate();
  const [etapa, setEtapa] = useState<Etapa>(1);
  const [etapaMinima, setEtapaMinima] = useState<Etapa>(1);
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);
  const [verificandoConsent, setVerificandoConsent] = useState(true);

  useEffect(() => {
    verificarConsentimentoLGPD()
      .then(({ accepted }) => {
        if (accepted) {
          setEtapaMinima(2);
          setEtapa(2);
        }
      })
      .catch(() => {
        // Em caso de erro, mantém na etapa 1 (abordagem conservadora)
      })
      .finally(() => setVerificandoConsent(false));
  }, []);

  const handleProximaEtapa = () => setEtapa((prev) => (prev < 3 ? (prev + 1) as Etapa : prev));

  const handleFotosCapturadas = async (fotosBase64: string[]) => {
    setEnviando(true);
    setErroEnvio(null);

    try {
      await cadastrarBiometria(fotosBase64);
      setEtapa(3);
    } catch (err) {
      const mensagem = err instanceof Error ? err.message : 'Erro ao enviar biometria. Tente novamente.';
      setErroEnvio(mensagem);
    } finally {
      setEnviando(false);
    }
  };

  const handleVoltar = () => {
    if (etapa > etapaMinima) {
      setEtapa((prev) => (prev - 1) as Etapa);
    } else {
      navigate('/perfil');
    }
  };

  const handleVoltarPerfil = () => navigate('/perfil');

  if (verificandoConsent) {
    return (
      <div className="pf-layout">
        <Sidebar />
        <main className="pf-main" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <div className="biometria-spinner biometria-spinner--grande" />
            <p style={{ marginTop: '16px', color: 'var(--text-secondary)' }}>Verificando consentimento LGPD...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="pf-layout">
      <Sidebar />

      <main className="pf-main">
        {/* HEADER AZUL ESCURO - igual ao SENAI */}
        <div className="biometria-header">
          <button className="biometria-voltar-btn" onClick={handleVoltar}>
            <i className="fa-solid fa-chevron-left" />
          </button>
          <div className="biometria-header-content">
            <h1>Biometria Facial</h1>
            <p>{etapa === 3 ? 'Cadastro Concluído' : 'Cadastro de Reconhecimento'}</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="biometria-progress">
          <div className="biometria-progress-info">
            <span>Etapa {etapa} de 3</span>
            <span>{Math.round((etapa / 3) * 100)}%</span>
          </div>
          <div className="biometria-progress-bar">
            <div
              className="biometria-progress-fill"
              style={{ width: `${(etapa / 3) * 100}%` }}
            />
          </div>
        </div>

        <div className="biometria-content">
          {etapa === 1 && (
            <EtapaOrientacoes onContinuar={handleProximaEtapa} />
          )}
          {etapa === 2 && (
            <EtapaCaptura onConcluir={handleFotosCapturadas} onVoltar={handleVoltar} />
          )}
          {etapa === 3 && <EtapaConclusao onVoltarPerfil={handleVoltarPerfil} />}

          {enviando && (
            <div style={{ textAlign: 'center', margin: '30px 0' }}>
              <div className="biometria-spinner biometria-spinner--grande" />
              <p>Enviando biometria...</p>
            </div>
          )}

          {erroEnvio && <div className="biometria-mensagem-erro">{erroEnvio}</div>}
        </div>
      </main>
    </div>
  );
}