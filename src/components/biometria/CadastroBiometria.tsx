import React, { useState, useCallback } from "react";
import { EtapaOrientacoes } from "./EtapaOrientacoes";
import { EtapaCaptura } from "./EtapaCaptura";
import { EtapaConclusao } from "./EtapaConclusao";
import { verificarConsentimentoLGPD, cadastrarBiometria } from "../../hooks/ServicoBiometria";

type Etapa = "orientacoes" | "captura" | "conclusao";

const ROTULOS_ETAPAS: Record<Etapa, string> = {
  orientacoes: "Orientações",
  captura: "Captura",
  conclusao: "Concluído",
};

const ORDEM_ETAPAS: Etapa[] = ["orientacoes", "captura", "conclusao"];

interface CadastroBiometriaProps {
  aoVoltarPerfil: () => void;
  aoIrParaLGPD: () => void;
}

export function CadastroBiometria({ aoVoltarPerfil, aoIrParaLGPD }: CadastroBiometriaProps) {
  const [etapa, setEtapa] = useState<Etapa>("orientacoes");
  const [verificandoLGPD, setVerificandoLGPD] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);

  const handleIniciar = useCallback(async () => {
    setVerificandoLGPD(true);

    try {
      const { accepted } = await verificarConsentimentoLGPD();

      if (!accepted) {
        aoIrParaLGPD();
        return;
      }

      setEtapa("captura");
    } catch {
      aoIrParaLGPD();
    } finally {
      setVerificandoLGPD(false);
    }
  }, [aoIrParaLGPD]);

  const handleConcluirCaptura = useCallback(async (fotosBase64: string[]) => {
    setEnviando(true);
    setErroEnvio(null);

    try {
      await cadastrarBiometria(fotosBase64);
      setEtapa("conclusao");
    } catch (erro) {
      const mensagem = erro instanceof Error ? erro.message : "Ocorreu um erro ao cadastrar. Tente novamente.";
      setErroEnvio(mensagem);
    } finally {
      setEnviando(false);
    }
  }, []);

  const indiceEtapaAtual = ORDEM_ETAPAS.indexOf(etapa);

  return (
    <div className="biometria-cadastro">
      <div className="biometria-indicador-etapas">
        {ORDEM_ETAPAS.map((e, index) => {
          const concluido = index < indiceEtapaAtual;
          const ativo = index === indiceEtapaAtual;

          return (
            <React.Fragment key={e}>
              <div
                className={[
                  "biometria-indicador-etapas__etapa",
                  concluido ? "biometria-indicador-etapas__etapa--concluida" : "",
                  ativo ? "biometria-indicador-etapas__etapa--ativa" : "",
                ].filter(Boolean).join(" ")}
              >
                <div className="biometria-indicador-etapas__numero">
                  {concluido ? "✓" : index + 1}
                </div>
                <span className="biometria-indicador-etapas__rotulo">
                  {ROTULOS_ETAPAS[e]}
                </span>
              </div>

              {index < 2 && (
                <div
                  className={[
                    "biometria-indicador-etapas__linha",
                    concluido ? "biometria-indicador-etapas__linha--concluida" : "",
                  ].filter(Boolean).join(" ")}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {etapa === "orientacoes" && (
        <EtapaOrientacoes aoIniciar={handleIniciar} verificandoLGPD={verificandoLGPD} />
      )}

      {etapa === "captura" && (
        <EtapaCaptura
          aoConcluir={handleConcluirCaptura}
          enviando={enviando}
          erroEnvio={erroEnvio}
        />
      )}

      {etapa === "conclusao" && (
        <EtapaConclusao aoVoltarPerfil={aoVoltarPerfil} />
      )}
    </div>
  );
}