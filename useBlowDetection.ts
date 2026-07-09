import { useCallback, useEffect, useRef, useState } from 'react';
import { FilesetResolver, FaceLandmarker } from '@mediapipe/tasks-vision';

export type BlowStatus =
  | 'idle'
  | 'loading-model'
  | 'requesting-camera'
  | 'ready'
  | 'blowing'
  | 'no-face'
  | 'denied'
  | 'error';

export interface BlowMetrics {
  faceDetected: boolean;
  pursedLips: boolean;
  puckerScore: number; // 0..1 mouthPucker blendshape
  blowProgress: number; // 0..1 progress toward trigger
}

interface UseBlowDetectionOptions {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  onBlow?: () => void;
  enabled?: boolean;
  /** How long (ms) the pucker must be sustained to trigger. Short for near-instant response. */
  sustainMs?: number;
  /** mouthPucker blendshape threshold (0..1). 0.25 is a good balance. */
  puckerThreshold?: number;
}

const WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

/**
 * Detects "blowing" using only the camera.
 *
 * Uses MediaPipe's `mouthPucker` blendshape which directly quantifies the
 * "pursed lips" expression — highly accurate, works with just a camera,
 * no microphone needed.
 *
 * A blow is detected when:
 *  - mouthPucker score >= threshold (lips are actively pursed)
 *  - AND the expression is sustained for ~sustainMs milliseconds
 */
export function useBlowDetection({
  videoRef,
  onBlow,
  enabled = true,
  sustainMs = 280,
  puckerThreshold = 0.25,
}: UseBlowDetectionOptions) {
  const [status, setStatus] = useState<BlowStatus>('idle');
  const [metrics, setMetrics] = useState<BlowMetrics>({
    faceDetected: false,
    pursedLips: false,
    puckerScore: 0,
    blowProgress: 0,
  });

  const videoStreamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<FaceLandmarker | null>(null);

  const rafRef = useRef<number | null>(null);
  const blowStartRef = useRef<number | null>(null);
  const onBlowRef = useRef(onBlow);
  const mountedRef = useRef(true);

  // Refs for options so detection loop uses the latest values
  const optsRef = useRef({ sustainMs, puckerThreshold });
  useEffect(() => {
    optsRef.current = { sustainMs, puckerThreshold };
  }, [sustainMs, puckerThreshold]);

  useEffect(() => {
    onBlowRef.current = onBlow;
  }, [onBlow]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const start = useCallback(async () => {
    try {
      setStatus('requesting-camera');

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('getUserMedia not supported');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
      });
      if (!mountedRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      videoStreamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        videoRef.current.muted = true;
        try {
          await videoRef.current.play();
        } catch (err) {
          console.warn('Video play failed', err);
        }
      }

      setStatus('loading-model');
      const vision = await FilesetResolver.forVisionTasks(WASM_URL);
      if (!mountedRef.current) return;

      let landmarker: FaceLandmarker;
      try {
        landmarker = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' },
          numFaces: 1,
          runningMode: 'VIDEO',
          outputFaceBlendshapes: true,
        });
      } catch (gpuErr) {
        console.warn('GPU delegate failed, using CPU', gpuErr);
        landmarker = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: 'CPU' },
          numFaces: 1,
          runningMode: 'VIDEO',
          outputFaceBlendshapes: true,
        });
      }
      if (!mountedRef.current) {
        landmarker.close();
        return;
      }
      landmarkerRef.current = landmarker;

      setStatus('ready');
    } catch (err) {
      console.error('Blow detection init error', err);
      if (!mountedRef.current) return;
      const e = err as DOMException;
      if (e && (e.name === 'NotAllowedError' || e.name === 'PermissionDeniedError')) {
        setStatus('denied');
      } else {
        setStatus('error');
      }
    }
  }, [videoRef]);

  const stop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (videoStreamRef.current) {
      videoStreamRef.current.getTracks().forEach((t) => t.stop());
      videoStreamRef.current = null;
    }
    if (landmarkerRef.current) {
      try {
        landmarkerRef.current.close();
      } catch {
        /* ignore */
      }
      landmarkerRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    blowStartRef.current = null;
    setMetrics({
      faceDetected: false,
      pursedLips: false,
      puckerScore: 0,
      blowProgress: 0,
    });
    setStatus('idle');
  }, [videoRef]);

  // Main detection loop
  useEffect(() => {
    if (!enabled) return;
    const isActive = status === 'ready' || status === 'blowing' || status === 'no-face';
    if (!isActive) return;

    const video = videoRef.current;
    const landmarker = landmarkerRef.current;
    if (!video || !landmarker) return;

    let lastVideoTime = -1;

    const tick = () => {
      if (!mountedRef.current) return;

      const { sustainMs, puckerThreshold } = optsRef.current;

      let puckerScore = 0;
      let pursedLips = false;
      let faceDetected = false;

      if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
        lastVideoTime = video.currentTime;
        try {
          const result = landmarker.detectForVideo(video, performance.now());

          if (result.faceLandmarks && result.faceLandmarks.length > 0) {
            faceDetected = true;

            if (result.faceBlendshapes && result.faceBlendshapes.length > 0) {
              const bs = result.faceBlendshapes[0].categories;
              for (const c of bs) {
                if (c.categoryName === 'mouthPucker') {
                  puckerScore = c.score;
                  break;
                }
              }
            }

            // Blowing = sustained pucker above threshold
            pursedLips = puckerScore >= puckerThreshold;
          }
        } catch (err) {
          console.error('Detection tick error', err);
        }
      }

      let progress = 0;

      if (pursedLips) {
        if (blowStartRef.current === null) {
          blowStartRef.current = performance.now();
        }
        const held = performance.now() - blowStartRef.current;
        // Smoothstep easing — feels snappy
        const raw = Math.min(1, held / sustainMs);
        progress = raw * raw * (3 - 2 * raw);
        if (held >= sustainMs) {
          onBlowRef.current?.();
          blowStartRef.current = null;
          progress = 0;
          setStatus('ready');
        } else {
          setStatus('blowing');
        }
      } else {
        if (blowStartRef.current !== null) {
          blowStartRef.current = null;
        }
        setStatus(faceDetected ? 'ready' : 'no-face');
      }

      setMetrics({
        faceDetected,
        pursedLips,
        puckerScore,
        blowProgress: progress,
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [status, enabled, videoRef]);

  useEffect(() => {
    return () => stop();
  }, [stop]);

  return { status, metrics, start, stop };
}
