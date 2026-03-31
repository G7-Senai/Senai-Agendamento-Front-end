import { useEffect } from 'react';
import { useCameraBiometrica } from '../../hooks/UseCameraBiometrica';
import './Biometria.css';

interface Props {
  onConcluir: (fotoBase64: string) => void;
  onVoltar: () => void;
}

const DEV_SIMULACAO = import.meta.env.DEV;

export function EtapaCaptura({ onConcluir, onVoltar }: Props) {
  const {
    videoRef,
    statusCamera,
    erroCamera,
    foto,
    fotoCapturada,
    rostoDetectado,
    iniciarCamera,
    pararCamera,
    capturarFoto,
    simularFoto,
    recapturar,
  } = useCameraBiometrica();

  useEffect(() => {
    iniciarCamera();
    return () => pararCamera();
  }, [iniciarCamera, pararCamera]);

  const handleConcluir = () => {
    if (foto) {
      onConcluir(foto.dataUrl);
    }
  };

  const podeCapturar = statusCamera === 'ativa' && rostoDetectado && !fotoCapturada;

  return (
    <div className="biometria-content">
      <h3 style={{ textAlign: 'center', marginBottom: '8px' }}>Captura Facial</h3>
      <p style={{ textAlign: 'center', color: '#666', marginBottom: '16px' }}>
        {fotoCapturada ? 'Foto capturada! Confira e confirme.' : 'Posicione seu rosto no guia e capture a foto.'}
      </p>

      {!fotoCapturada ? (
        <>
          <div
            className="biometria-camera-box"
            style={{ border: rostoDetectado ? '3px solid #00c853' : '3px solid #f44336' }}
          >
            <video ref={videoRef} className="biometria-video" autoPlay playsInline muted />
            <div className="biometria-guia-retangulo" />
          </div>

          <div className="biometria-instrucoes">
            <strong>Importante:</strong>
            <ul>
              <li>Centralize seu rosto no guia azul</li>
              <li>Remova acessórios que cubram o rosto</li>
              <li>Mantenha expressão neutra</li>
              <li>{rostoDetectado ? 'Rosto detectado' : 'Posicione o rosto corretamente'}</li>
            </ul>
          </div>

          {erroCamera && <p style={{ color: 'red', textAlign: 'center' }}>{erroCamera}</p>}

          <button
            className={`biometria-capturar-btn ${podeCapturar ? 'ativo' : ''}`}
            onClick={capturarFoto}
            disabled={!podeCapturar}
          >
            Capturar Foto
          </button>

          {DEV_SIMULACAO && (
            <button
              onClick={simularFoto}
              style={{
                marginTop: '8px',
                width: '100%',
                padding: '10px',
                background: '#f59e0b',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 600,
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              Simular Foto (dev)
            </button>
          )}
        </>
      ) : (
        <>
          <div className="biometria-camera-box" style={{ border: '3px solid #00c853' }}>
            <img
              src={foto!.dataUrl}
              alt="Foto capturada"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
            <button
              className="biometria-btn"
              onClick={recapturar}
              style={{ background: '#e0e0e0', color: '#333' }}
            >
              Recapturar
            </button>
            <button
              className="biometria-btn biometria-btn--primary"
              onClick={handleConcluir}
            >
              Confirmar e Enviar
            </button>
          </div>
        </>
      )}
    </div>
  );
}
