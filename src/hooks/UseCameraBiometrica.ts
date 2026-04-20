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
  foto: FotoCapturada | null;
  capturada: boolean;
  rostoDetectado: boolean;
  iniciarCamera: () => Promise<void>;
  pararCamera: () => void;
  capturarFoto: () => void;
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
  const rostoDetectadoRef = useRef(false);
  const lastDetectionTimeRef = useRef(0);
  const statusCameraRef = useRef<StatusCamera>("idle");

  // Manter ref sincronizado com state para evitar stale closures
  useEffect(() => {
    statusCameraRef.current = statusCamera;
  }, [statusCamera]);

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

  const detectarRosto = useCallback(() => {
    if (!videoRef.current || !faceDetectorRef.current || statusCameraRef.current !== "ativa") return;
    const video = videoRef.current;

    if (video.videoWidth === 0 || video.videoHeight === 0) {
      animationFrameRef.current = requestAnimationFrame(detectarRosto);
      return;
    }

    const now = performance.now();

    // Throttle: detectar no máximo a cada 250ms (~4fps) para evitar flickering
    if (now - lastDetectionTimeRef.current >= 250) {
      lastDetectionTimeRef.current = now;
      try {
        const result: FaceDetectorResult = faceDetectorRef.current.detectForVideo(video, now);
        const detected = !!(result.detections && result.detections.length > 0);

        // Só atualiza state se o valor realmente mudou
        if (detected !== rostoDetectadoRef.current) {
          rostoDetectadoRef.current = detected;
          setRostoDetectado(detected);
        }
      } catch {
        // Ignora erros transitórios do MediaPipe
      }
    }

    animationFrameRef.current = requestAnimationFrame(detectarRosto);
  }, []);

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
    // Specs Hikvision: mínimo 640x480, máximo 1920x1080, JPEG ≤ 200KB
    const MIN_WIDTH = 640;
    const MIN_HEIGHT = 480;
    const MAX_WIDTH = 1920;
    const MAX_HEIGHT = 1080;
    const MAX_SIZE_BYTES = 200 * 1024;

    const srcW = video.videoWidth;
    const srcH = video.videoHeight;

    // Calcular área de crop centralizada para caber nos limites Hikvision.
    // Em celular retrato (ex: 640x1137), cropamos o centro para 640x1080.
    let cropX = 0;
    let cropY = 0;
    let cropW = srcW;
    let cropH = srcH;

    // Se a proporção não cabe nos limites, cropar o excesso do centro
    if (cropW > MAX_WIDTH) {
      cropX = Math.round((cropW - MAX_WIDTH) / 2);
      cropW = MAX_WIDTH;
    }
    if (cropH > MAX_HEIGHT) {
      cropY = Math.round((cropH - MAX_HEIGHT) / 2);
      cropH = MAX_HEIGHT;
    }

    // Se abaixo do mínimo, escalar para cima
    let outW = cropW;
    let outH = cropH;
    if (outW < MIN_WIDTH || outH < MIN_HEIGHT) {
      const scale = Math.max(MIN_WIDTH / outW, MIN_HEIGHT / outH);
      outW = Math.round(outW * scale);
      outH = Math.round(outH * scale);
    }

    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Espelhar horizontalmente (selfie) e desenhar a área cropada
    ctx.translate(outW, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, cropX, cropY, cropW, cropH, 0, 0, outW, outH);

    // Compressão adaptativa para ficar dentro de 200KB
    let quality = 0.92;
    let dataUrl = canvas.toDataURL("image/jpeg", quality);

    while (quality > 0.4) {
      const base64Length = dataUrl.split(",")[1]?.length ?? 0;
      const estimatedBytes = Math.round((base64Length * 3) / 4);
      if (estimatedBytes <= MAX_SIZE_BYTES) break;
      quality -= 0.08;
      dataUrl = canvas.toDataURL("image/jpeg", quality);
    }

    return dataUrl;
  }, []);

  const pararCamera = useCallback(() => {
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    animationFrameRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setStatusCamera("idle");
    rostoDetectadoRef.current = false;
    setRostoDetectado(false);
  }, []);

  const capturarFoto = useCallback(() => {
    if (!videoRef.current || statusCameraRef.current !== "ativa" || !rostoDetectadoRef.current) return;
    const dataUrl = resizeAndCompress(videoRef.current);
    if (!dataUrl) return;
    setFoto({ dataUrl, id: Date.now() });
  }, [resizeAndCompress]);

  const recapturar = useCallback(() => {
    setFoto(null);
  }, []);

  const resetar = useCallback(() => {
    setFoto(null);
    setErroCamera(null);
    rostoDetectadoRef.current = false;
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
    capturada: foto !== null,
    rostoDetectado,
    iniciarCamera,
    pararCamera,
    capturarFoto,
    recapturar,
    resetar,
  };
}
