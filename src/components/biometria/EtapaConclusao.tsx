import React, { useEffect, useRef } from "react";

interface EtapaConclusaoProps {
  aoVoltarPerfil: () => void;
}

export function EtapaConclusao({ aoVoltarPerfil }: EtapaConclusaoProps) {
  const checkRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    checkRef.current?.classList.add("biometria-checkmark--animado");
  }, []);

  return (
    <div className="biometria-etapa biometria-etapa--conclusao">
      <div className="biometria-checkmark" ref={checkRef}>
        <svg viewBox="0 0 52 52" className="biometria-checkmark__svg">
          <circle className="biometria-checkmark__circulo" cx="26" cy="26" r="25" fill="none" />
          <path className="biometria-checkmark__check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
        </svg>
      </div>

      <h1 className="biometria-etapa__titulo biometria-etapa__titulo--sucesso">
        Biometria Cadastrada!
      </h1>

      <p className="biometria-etapa__subtitulo">
        Seu rosto foi registrado com sucesso no sistema de controle de acesso.
      </p>

      <div className="biometria-card-status">
        <div className="biometria-card-status__indicador biometria-card-status__indicador--ativo" />
        <div className="biometria-card-status__conteudo">
          <span className="biometria-card-status__rotulo">Status</span>
          <span className="biometria-card-status__valor">Biometria cadastrada</span>
        </div>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="biometria-card-status__icone">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
        </svg>
      </div>

      <div className="biometria-info-sucesso">
        <h2>O que acontece agora?</h2>
        <ul>
          <li>Sua biometria está ativa em todas as salas reservadas</li>
          <li>Aproxime o rosto do leitor ao entrar na sala</li>
          <li>Em caso de problemas, acesse o suporte pelo perfil</li>
        </ul>
      </div>

      <button
        className="biometria-btn biometria-btn--primario biometria-btn--completo"
        onClick={aoVoltarPerfil}
      >
        Voltar para o Perfil
      </button>
    </div>
  );
}