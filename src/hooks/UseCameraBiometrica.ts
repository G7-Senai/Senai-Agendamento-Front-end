import { useState, useRef, useCallback, useEffect } from "react";

type StatusCamera = "idle" | "carregando" | "ativa" | "erro";

export interface FotoCapturada {
  dataUrl: string;
}

export interface UseCameraBiometricaRetorno {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  statusCamera: StatusCamera;
  erroCamera: string | null;
  fotos: (FotoCapturada | null)[];
  indiceAtual: number;
  totalCapturadas: number;
  todasCapturadas: boolean;
  iniciarCamera: () => Promise<void>;
  pararCamera: () => void;
  capturarFoto: () => void;
  recapturarFoto: (index: number) => void;
  confirmarFoto: () => void;
}

export function useCameraBiometrica(): UseCameraBiometricaRetorno {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [statusCamera, setStatusCamera] = useState<StatusCamera>("idle");
  const [erroCamera, setErroCamera] = useState<string | null>(null);
  const [fotos, setFotos] = useState<(FotoCapturada | null)[]>([null, null, null]);
  const [indiceAtual, setIndiceAtual] = useState(0);

  const iniciarCamera = useCallback(async () => {
    setStatusCamera("carregando");
    setErroCamera(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setStatusCamera("ativa");
    } catch (err) {
      const erro = err as DOMException;
      let mensagem = "Não foi possível acessar a câmera.";

      if (erro.name === "NotAllowedError") {
        mensagem = "Permissão de câmera negada. Habilite nas configurações do navegador.";
      } else if (erro.name === "NotFoundError") {
        mensagem = "Nenhuma câmera encontrada neste dispositivo.";
      } else if (erro.name === "NotReadableError") {
        mensagem = "A câmera está sendo usada por outro aplicativo.";
      }

      setErroCamera(mensagem);
      setStatusCamera("erro");
    }
  }, []);

  const pararCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setStatusCamera("idle");
  }, []);

  const capturarFoto = useCallback(() => {
    if (!videoRef.current || statusCamera !== "ativa") return;

    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d")!;
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);

    setFotos((prev) => {
      const atualizado = [...prev];
      atualizado[indiceAtual] = { dataUrl };
      return atualizado;
    });
  }, [statusCamera, indiceAtual]);

  const recapturarFoto = useCallback((index: number) => {
    setFotos((prev) => {
      const atualizado = [...prev];
      atualizado[index] = null;
      return atualizado;
    });
    setIndiceAtual(index);
  }, []);

  const confirmarFoto = useCallback(() => {
    if (indiceAtual < 2) {
      setIndiceAtual((prev) => prev + 1);
    }
  }, [indiceAtual]);

  useEffect(() => {
    return () => { pararCamera(); };
  }, [pararCamera]);

  const totalCapturadas = fotos.filter(Boolean).length;
  const todasCapturadas = totalCapturadas === 3;

  return {
    videoRef,
    statusCamera,
    erroCamera,
    fotos,
    indiceAtual,
    totalCapturadas,
    todasCapturadas,
    iniciarCamera,
    pararCamera,
    capturarFoto,
    recapturarFoto,
    confirmarFoto,
  };
}