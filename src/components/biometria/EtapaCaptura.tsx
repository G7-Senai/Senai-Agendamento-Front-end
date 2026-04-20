import { useEffect } from 'react';
import { useCameraBiometrica } from '../../hooks/UseCameraBiometrica';
import './Biometria.css';

interface Props {
  onConcluir: (fotos: string[]) => void;
  onVoltar: () => void;
}

export function EtapaCaptura({ onConcluir, onVoltar }: Props) {
  const {
    videoRef,
    statusCamera,
    erroCamera,
    foto,
    capturada,
    rostoDetectado,
    iniciarCamera,
    pararCamera,
    capturarFoto,
    recapturar,
  } = useCameraBiometrica();

  useEffect(() => {
    iniciarCamera();
    return () => pararCamera();
  }, [iniciarCamera, pararCamera]);

  const handleConcluir = () => {
    if (foto) onConcluir([foto.dataUrl]);
  };

  const podeCapturar = statusCamera === 'ativa' && rostoDetectado && !capturada;

  return (
    <div className="biometria-content">
      <div className="biometria-captura-header">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0066CC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
          <circle cx="12" cy="13" r="4"/>
        </svg>
        <h3>Captura Facial</h3>
      </div>
      <p className="biometria-captura-subtitulo">
        {capturada ? 'Foto capturada — confira o resultado' : 'Posicione seu rosto no guia oval'}
      </p>

      {!capturada ? (
        <div className="biometria-camera-box">
          <video ref={videoRef} className="biometria-video" autoPlay playsInline muted />
          <div className="biometria-guia-oval" />
          {/* Corner brackets */}
          <div className="biometria-bracket biometria-bracket--tl" />
          <div className="biometria-bracket biometria-bracket--tr" />
          <div className="biometria-bracket biometria-bracket--bl" />
          <div className="biometria-bracket biometria-bracket--br" />
          {/* Status indicator */}
          <div className={`biometria-status-indicator ${rostoDetectado ? 'detectado' : ''}`}>
            {rostoDetectado ? 'Rosto detectado' : 'Posicione o rosto'}
          </div>
        </div>
      ) : (
        <div className="biometria-camera-box biometria-camera-box--capturada">
          <img src={foto!.dataUrl} alt="Foto capturada" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
      )}

      {/* Card warning */}
      <div className="biometria-warning-card">
        <div className="biometria-warning-header">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#E17100" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          <strong>Importante:</strong>
        </div>
        <ul>
          <li>Centralize seu rosto no guia oval</li>
          <li>Remova óculos e acessórios</li>
          <li>Mantenha expressão neutra</li>
        </ul>
      </div>

      {erroCamera && <p className="biometria-erro-camera">{erroCamera}</p>}

      {!capturada ? (
        <button
          className={`biometria-capturar-btn ${podeCapturar ? 'ativo' : ''}`}
          onClick={capturarFoto}
          disabled={!podeCapturar}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
            <circle cx="12" cy="13" r="4"/>
          </svg>
          Capturar Foto
        </button>
      ) : (
        <>
          <button
            className="biometria-capturar-btn"
            onClick={recapturar}
            style={{ marginBottom: '8px' }}
          >
            Tirar novamente
          </button>
          <button
            className="biometria-btn biometria-btn--primary"
            onClick={handleConcluir}
          >
            Confirmar e enviar
          </button>
        </>
      )}
    </div>
  );
}
