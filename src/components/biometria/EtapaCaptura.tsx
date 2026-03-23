import React, { useEffect } from "react";
import { useCameraBiometrica } from "../../hooks/UseCameraBiometrica";

interface EtapaCapturaProps {
  aoConcluir: (fotos: string[]) => void;
  enviando: boolean;
  erroEnvio: string | null;
}

export function EtapaCaptura({ aoConcluir, enviando, erroEnvio }: EtapaCapturaProps) {
  const {
    videoRef,
    statusCamera,
    erroCamera,
    fotos,
    indiceAtual,
    todasCapturadas,
    iniciarCamera,
    capturarFoto,
    recapturarFoto,
    confirmarFoto,
  } = useCameraBiometrica();

  useEffect(() => {
    iniciarCamera();
  }, []);

  const handleEnviar = () => {
    const fotosBase64 = fotos.map((f) => f!.dataUrl);
    aoConcluir(fotosBase64);
  };

  const fotoAtual = fotos[indiceAtual];
  const exibindoPreview = fotoAtual !== null && !todasCapturadas;

  if (statusCamera === "carregando") {
    return (
      <div className="biometria-etapa biometria-etapa--captura">
        <div className="biometria-camera-carregando">
          <span className="biometria-spinner biometria-spinner--grande" />
          <p>Acessando câmera...</p>
        </div>
      </div>
    );
  }

  if (statusCamera === "erro") {
    return (
      <div className="biometria-etapa biometria-etapa--captura">
        <div className="biometria-camera-erro">
          <div className="biometria-camera-erro__icone">⚠️</div>
          <h2>Câmera indisponível</h2>
          <p>{erroCamera}</p>
          <button className="biometria-btn biometria-btn--secundario" onClick={iniciarCamera}>
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="biometria-etapa biometria-etapa--captura">
      <h1 className="biometria-etapa__titulo">Captura de Fotos</h1>

      <div className="biometria-progresso">
        {([0, 1, 2] as const).map((index) => (
          <div
            key={index}
            className={[
              "biometria-progresso__ponto",
              fotos[index] ? "biometria-progresso__ponto--concluido" : "",
              index === indiceAtual && !todasCapturadas ? "biometria-progresso__ponto--ativo" : "",
            ].filter(Boolean).join(" ")}
          >
            {fotos[index] ? (
              <img src={fotos[index]!.dataUrl} alt={`Foto ${index + 1}`} />
            ) : (
              <span>{index + 1}</span>
            )}
          </div>
        ))}
      </div>

      <div className="biometria-camera-container">
        <div
          className="biometria-video-wrapper"
          style={{ display: exibindoPreview || todasCapturadas ? "none" : "block" }}
        >
          <video
            ref={videoRef}
            className="biometria-video"
            autoPlay
            playsInline
            muted
            style={{ transform: "scaleX(-1)" }}
          />

          <div className="biometria-guia-rosto">
            <svg viewBox="0 0 300 360" className="biometria-guia-rosto__svg">
              <defs>
                <mask id="mascara-rosto">
                  <rect width="300" height="360" fill="white" />
                  <ellipse cx="150" cy="175" rx="105" ry="140" fill="black" />
                </mask>
              </defs>
              <rect width="300" height="360" fill="rgba(0,0,0,0.5)" mask="url(#mascara-rosto)" />
              <ellipse
                cx="150"
                cy="175"
                rx="105"
                ry="140"
                fill="none"
                stroke="white"
                strokeWidth="2.5"
                className="biometria-guia-rosto__elipse"
              />
            </svg>
          </div>

          <div className="biometria-camera-dica">
            Foto {indiceAtual + 1} de 3 — Centralize seu rosto no oval
          </div>
        </div>

        {exibindoPreview && fotoAtual && (
          <div className="biometria-preview">
            <img src={fotoAtual.dataUrl} alt="Preview da foto" className="biometria-preview__imagem" />
            <div className="biometria-preview__legenda">
              Foto {indiceAtual + 1} — Ficou boa?
            </div>
          </div>
        )}

        {todasCapturadas && (
          <div className="biometria-grade-fotos">
            {fotos.map((foto, index) => (
              <div key={index} className="biometria-grade-fotos__item">
                <img src={foto!.dataUrl} alt={`Foto ${index + 1}`} />
                <button
                  className="biometria-btn biometria-btn--recapturar"
                  onClick={() => recapturarFoto(index)}
                  disabled={enviando}
                >
                  Recapturar
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="biometria-acoes">
        {!todasCapturadas && !exibindoPreview && (
          <button
            className="biometria-btn biometria-btn--capturar"
            onClick={capturarFoto}
            disabled={statusCamera !== "ativa"}
            aria-label="Capturar foto"
          >
            <span className="biometria-btn__capturar-interno" />
          </button>
        )}

        {exibindoPreview && (
          <div className="biometria-acoes biometria-acoes--preview">
            <button
              className="biometria-btn biometria-btn--secundario"
              onClick={() => recapturarFoto(indiceAtual)}
            >
              Recapturar
            </button>
            <button
              className="biometria-btn biometria-btn--primario"
              onClick={confirmarFoto}
            >
              {indiceAtual === 2 ? "Confirmar última foto" : "Confirmar foto"}
            </button>
          </div>
        )}

        {todasCapturadas && (
          <>
            {erroEnvio && <div className="biometria-mensagem-erro">{erroEnvio}</div>}
            <button
              className="biometria-btn biometria-btn--primario biometria-btn--completo"
              onClick={handleEnviar}
              disabled={enviando}
            >
              {enviando ? (
                <>
                  <span className="biometria-spinner" />
                  Enviando para análise...
                </>
              ) : (
                "Cadastrar Biometria"
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
}