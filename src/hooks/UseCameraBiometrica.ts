import { useState, useRef, useCallback, useEffect } from "react";
import {
  FilesetResolver,
  FaceDetector,
  FaceDetectorResult,
} from "@mediapipe/tasks-vision";

type StatusCamera = "idle" | "carregando" | "ativa" | "erro";

export interface FotoCapturada {
  dataUrl: string;
  id: number;
}

export interface UseCameraBiometricaRetorno {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  statusCamera: StatusCamera;
  erroCamera: string | null;
  fotos: FotoCapturada[];
  indiceAtual: number;
  totalCapturadas: number;
  todasCapturadas: boolean;
  rostoDetectado: boolean;
  iniciarCamera: () => Promise<void>;
  pararCamera: () => void;
  capturarFoto: () => void;
  recapturarFoto: (id: number) => void;
  proximaFoto: () => void;
  resetar: () => void;
}

export function useCameraBiometrica(): UseCameraBiometricaRetorno {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const faceDetectorRef = useRef<FaceDetector | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const [statusCamera, setStatusCamera] = useState<StatusCamera>("idle");
  const [erroCamera, setErroCamera] = useState<string | null>(null);
  const [fotos, setFotos] = useState<FotoCapturada[]>([]);
  const [indiceAtual, setIndiceAtual] = useState(0);
  const [rostoDetectado, setRostoDetectado] = useState(false);

  const initializeFaceDetector = useCallback(async () => {
    try {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
      );

      faceDetectorRef.current = await FaceDetector.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite",
          delegate: "GPU",
        },
        runningMode: "VIDEO",
      });
    } catch (err) {
      console.error("Erro ao carregar MediaPipe Face Detector:", err);
    }
  }, []);

  const detectarRosto = useCallback(async () => {
    if (!videoRef.current || !faceDetectorRef.current || statusCamera !== "ativa") return;

    try {
      const now = performance.now();
      const result: FaceDetectorResult = await faceDetectorRef.current.detectForVideo(
        videoRef.current,
        now
      );

      const temRosto = result.detections && result.detections.length > 0;
      setRostoDetectado(temRosto);
    } catch (err) {
      console.error("Erro na detecção de rosto:", err);
    }

    animationFrameRef.current = requestAnimationFrame(detectarRosto);
  }, [statusCamera]);

  const iniciarCamera = useCallback(async () => {
    setStatusCamera("carregando");
    setErroCamera(null);

    try {
      await initializeFaceDetector();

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
      setTimeout(() => detectarRosto(), 800);
    } catch (err: any) {
      let mensagem = "Não foi possível acessar a câmera.";
      if (err.name === "NotAllowedError") mensagem = "Permissão de câmera negada.";
      else if (err.name === "NotFoundError") mensagem = "Nenhuma câmera encontrada.";

      setErroCamera(mensagem);
      setStatusCamera("erro");
    }
  }, [initializeFaceDetector, detectarRosto]);

  const resizeAndCompress = useCallback((video: HTMLVideoElement): string => {
    const MAX_WIDTH = 800;
    const MAX_HEIGHT = 800;

    let { videoWidth: w, videoHeight: h } = video;

    if (w > MAX_WIDTH) {
      h = Math.round((h * MAX_WIDTH) / w);
      w = MAX_WIDTH;
    }
    if (h > MAX_HEIGHT) {
      w = Math.round((w * MAX_HEIGHT) / h);
      h = MAX_HEIGHT;
    }

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext("2d")!;
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, w, h);

    const quality = fotos.length === 0 ? 0.92 : 0.82;
    return canvas.toDataURL("image/jpeg", quality);
  }, [fotos.length]);

  const pararCamera = useCallback(() => {
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    animationFrameRef.current = null;

    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    if (videoRef.current) videoRef.current.srcObject = null;

    setStatusCamera("idle");
    setRostoDetectado(false);
  }, []);

  const capturarFoto = useCallback(() => {
    if (!videoRef.current || statusCamera !== "ativa" || !rostoDetectado) return;

    const dataUrl = resizeAndCompress(videoRef.current);

    setFotos((prev) => {
      const novaFoto: FotoCapturada = { dataUrl, id: Date.now() };
      const atualizado = [...prev];
      atualizado[indiceAtual] = novaFoto;
      return atualizado;
    });
  }, [statusCamera, indiceAtual, rostoDetectado, resizeAndCompress]);

  const recapturarFoto = useCallback((id: number) => {
    setFotos((prev) => prev.filter((f) => f.id !== id));
    if (indiceAtual > 0) setIndiceAtual((prev) => prev - 1);
  }, [indiceAtual]);

  const proximaFoto = useCallback(() => {
    if (indiceAtual < 2) setIndiceAtual((prev) => prev + 1);
  }, [indiceAtual]);

  const resetar = useCallback(() => {
    setFotos([]);
    setIndiceAtual(0);
    setErroCamera(null);
    setRostoDetectado(false);
  }, []);

  useEffect(() => {
    return () => pararCamera();
  }, [pararCamera]);

  const totalCapturadas = fotos.length;
  const todasCapturadas = totalCapturadas === 3;

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }

      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;

      pararCamera();
    };
  }, [pararCamera]);

  return {
    videoRef,
    statusCamera,
    erroCamera,
    fotos,
    indiceAtual,
    totalCapturadas,
    todasCapturadas,
    rostoDetectado,
    iniciarCamera,
    pararCamera,
    capturarFoto,
    recapturarFoto,
    proximaFoto,
    resetar,
  };
}
