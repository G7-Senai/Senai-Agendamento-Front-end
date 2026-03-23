import React from "react";

interface EtapaOrientacoesProps {
  aoIniciar: () => void;
  verificandoLGPD: boolean;
}

export function EtapaOrientacoes({ aoIniciar, verificandoLGPD }: EtapaOrientacoesProps) {
  return (
    <div className="biometria-etapa biometria-etapa--orientacoes">
      <div className="biometria-etapa__icone">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
        </svg>
      </div>

      <h1 className="biometria-etapa__titulo">Cadastro de Biometria Facial</h1>
      <p className="biometria-etapa__subtitulo">
        Vamos capturar 3 fotos do seu rosto para identificação nas salas reservadas.
        O processo leva menos de 1 minuto.
      </p>

      <div className="biometria-requisitos">
        <h2 className="biometria-requisitos__titulo">Antes de começar</h2>
        <ul className="biometria-requisitos__lista">
          {[
            { icone: "💡", texto: "Esteja em um ambiente bem iluminado" },
            { icone: "🎯", texto: "Mantenha o rosto centralizado na câmera" },
            { icone: "👓", texto: "Remova óculos, máscara ou chapéu" },
            { icone: "😐", texto: "Mantenha a expressão neutra" },
            { icone: "📱", texto: "Segure o dispositivo na altura dos olhos" },
          ].map(({ icone, texto }) => (
            <li key={texto} className="biometria-requisitos__item">
              <span className="biometria-requisitos__item-icone">{icone}</span>
              <span>{texto}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="biometria-aviso-lgpd">
        <svg viewBox="0 0 20 20" fill="currentColor" className="biometria-aviso-lgpd__icone">
          <path fillRule="evenodd" d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z" clipRule="evenodd" />
        </svg>
        <p>
          Seus dados biométricos são protegidos conforme a LGPD e usados exclusivamente
          para controle de acesso às salas.
        </p>
      </div>

      <button
        className="biometria-btn biometria-btn--primario"
        onClick={aoIniciar}
        disabled={verificandoLGPD}
      >
        {verificandoLGPD ? (
          <>
            <span className="biometria-spinner" />
            Verificando...
          </>
        ) : (
          "Iniciar Cadastro"
        )}
      </button>
    </div>
  );
}