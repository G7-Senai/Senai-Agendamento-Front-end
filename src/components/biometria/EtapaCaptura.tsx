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
      <h3 style={{ textAlign: 'center', marginBottom: '8px' }}>Captura Facial</h3>
      <p style={{ textAlign: 'center', color: 'var(--text-secondary, #666)', marginBottom: '16px' }}>
        {capturada ? 'Foto capturada — confira o resultado' : 'Posicione seu rosto no guia'}
      </p>

      {!capturada ? (
        <div
          className="biometria-camera-box"
          style={{ border: rostoDetectado ? '3px solid #00c853' : '3px solid #f44336' }}
        >
          <video ref={videoRef} className="biometria-video" autoPlay playsInline muted />
          <div className="biometria-guia-retangulo" />
        </div>
      ) : (
        <div className="biometria-camera-box" style={{ border: '3px solid #00c853' }}>
          <img src={foto!.dataUrl} alt="Foto capturada" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
      )}

      <div className="biometria-instrucoes">
        <strong>Importante:</strong>
        <ul>
          <li>Centralize seu rosto no guia azul</li>
          <li>Remova óculos e acessórios</li>
          <li>Mantenha expressão neutra</li>
          <li>{rostoDetectado ? '✅ Rosto detectado' : '⏳ Posicione o rosto corretamente'}</li>
        </ul>
      </div>

      {erroCamera && <p style={{ color: 'red', textAlign: 'center' }}>{erroCamera}</p>}

      {!capturada ? (
        <button
          className={`biometria-capturar-btn ${podeCapturar ? 'ativo' : ''}`}
          onClick={capturarFoto}
          disabled={!podeCapturar}
        >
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
