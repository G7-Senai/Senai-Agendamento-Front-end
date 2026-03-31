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

const FOTO_SIMULADA =
  'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAARCAAyADIDASIAAhEBAxEB/8QAGwABAAIDAQEAAAAAAAAAAAAAAAUGAwQHAQL/xAAqEAABBAIBAwMEAwAAAAAAAAABAAIDBAUREiExBhNBUWEUIjJxgZH/xAAYAQADAQEAAAAAAAAAAAAAAAAAAQIDBP/EAB4RAAICAgMBAAAAAAAAAAAAAAABAhEDEiExQf/aAAwDAQACEQMRAD0A7kiIgCIiAIiIAiIgCIiAIiIAiIgCIiAIiIAiIgCIiAIiIAiIgCIiAIiIAiIgCIiAIiIAiIgCIiA//9k=';

export interface UseCameraBiometricaRetorno {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  statusCamera: StatusCamera;
  erroCamera: string | null;
  foto: FotoCapturada | null;
  fotoCapturada: boolean;
  rostoDetectado: boolean;
  iniciarCamera: () => Promise<void>;
  pararCamera: () => void;
  capturarFoto: () => void;
  simularFoto: () => void;
  recapturar: () => void;
  resetar: () => void;
}

export function useCameraBiometrica(): UseCameraBiometricaRetorno {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const faceDetectorRef = useRef<FaceDetector | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const [statusCamera, setStatusCamera] = useState<StatusCamera>("idle");
  const [erroCamera, setErroCamera] = useState<string | null>(null);
  const [foto, setFoto] = useState<FotoCapturada | null>(null);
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
      setRostoDetectado(result.detections && result.detections.length > 0);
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
    } catch (err) {
      const erro = err as DOMException;
      let mensagem = "Não foi possível acessar a câmera.";
      if (erro.name === "NotAllowedError") mensagem = "Permissão de câmera negada.";
      else if (erro.name === "NotFoundError") mensagem = "Nenhuma câmera encontrada.";
      setErroCamera(mensagem);
      setStatusCamera("erro");
    }
  }, [initializeFaceDetector, detectarRosto]);

  const resizeAndCompress = useCallback((video: HTMLVideoElement): string | undefined => {
    const MAX_WIDTH = 800;
    const MAX_HEIGHT = 800;
    let { videoWidth: w, videoHeight: h } = video;
    if (w > MAX_WIDTH) { h = Math.round((h * MAX_WIDTH) / w); w = MAX_WIDTH; }
    if (h > MAX_HEIGHT) { w = Math.round((w * MAX_HEIGHT) / h); h = MAX_HEIGHT; }
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, w, h);
    return canvas.toDataURL("image/jpeg", 0.92);
  }, []);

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
    if (!dataUrl) return;
    setFoto({ dataUrl, id: Date.now() });
  }, [statusCamera, rostoDetectado, resizeAndCompress]);

  const simularFoto = useCallback(() => {
    setFoto({ dataUrl: FOTO_SIMULADA, id: Date.now() });
  }, []);

  const recapturar = useCallback(() => {
    setFoto(null);
  }, []);

  const resetar = useCallback(() => {
    setFoto(null);
    setErroCamera(null);
    setRostoDetectado(false);
  }, []);

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      pararCamera();
    };
  }, [pararCamera]);

  return {
    videoRef,
    statusCamera,
    erroCamera,
    foto,
    fotoCapturada: foto !== null,
    rostoDetectado,
    iniciarCamera,
    pararCamera,
    capturarFoto,
    simularFoto,
    recapturar,
    resetar,
  };
}
