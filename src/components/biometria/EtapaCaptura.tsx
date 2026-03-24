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
    fotos,
    indiceAtual,
    todasCapturadas,
    rostoDetectado,
    iniciarCamera,
    pararCamera,
    capturarFoto,
    recapturarFoto,
  } = useCameraBiometrica();

  useEffect(() => {
    iniciarCamera();
    return () => pararCamera();
  }, [iniciarCamera, pararCamera]);

  const handleCapturar = () => {
    capturarFoto();
  };

  const handleConcluir = () => {
    const base64Fotos = fotos.map(f => f.dataUrl);
    onConcluir(base64Fotos);
  };

  const podeCapturar = statusCamera === "ativa" && rostoDetectado;

  return (
    <div className="biometria-content">
      <h3 style={{ textAlign: 'center', marginBottom: '8px' }}>📸 Captura Facial</h3>
      <p style={{ textAlign: 'center', color: '#666', marginBottom: '16px' }}>
        Foto {indiceAtual + 1} de 3
      </p>

      <div className="biometria-camera-box" style={{ border: rostoDetectado ? '3px solid #00c853' : '3px solid #f44336' }}>
        <video
          ref={videoRef}
          className="biometria-video"
          autoPlay
          playsInline
          muted
        />
        <div className="biometria-guia-retangulo" />
      </div>

      <div className="biometria-instrucoes">
        <strong>Importante:</strong>
        <ul>
          <li>Centralize seu rosto no guia azul</li>
          <li>Remova óculos e acessórios</li>
          <li>Mantenha expressão neutra</li>
          <li>{rostoDetectado ? "✅ Rosto detectado" : "⏳ Posicione o rosto corretamente"}</li>
        </ul>
      </div>

      {erroCamera && <p style={{ color: 'red', textAlign: 'center' }}>{erroCamera}</p>}

      <button
        className={`biometria-capturar-btn ${podeCapturar ? 'ativo' : ''}`}
        onClick={handleCapturar}
        disabled={!podeCapturar}
      >
        📸 Capturar Foto {indiceAtual + 1}/3
      </button>

      {todasCapturadas && (
        <button
          className="biometria-btn biometria-btn--primary"
          onClick={handleConcluir}
          style={{ marginTop: '12px' }}
        >
          Enviar as 3 fotos
        </button>
      )}
    </div>
  );
}