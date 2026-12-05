import React, { useEffect, useRef, useState } from 'react';
import {
  CameraPresetKey,
  LightingPresetKey,
  MosqueSceneController,
  mountMosqueScene,
} from '../three/mosqueScene';

interface MosqueCanvas3DProps {
  cameraPreset: CameraPresetKey;
  lightingMood: LightingPresetKey;
  timeOfDayHour: number;
  autoRotate: boolean;
  interactive: boolean;
}

export const MosqueCanvas3D: React.FC<MosqueCanvas3DProps> = ({
  cameraPreset,
  lightingMood,
  timeOfDayHour,
  autoRotate,
  interactive,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<MosqueSceneController | null>(null);
  const initialHourRef = useRef(timeOfDayHour);
  const [contextStatus, setContextStatus] = useState<'ready' | 'lost' | 'error'>('ready');

  // Mount WebGL canvas once outside React state re-renders
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const controller = mountMosqueScene(container, initialHourRef.current, setContextStatus);
    controllerRef.current = controller;

    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    controllerRef.current?.setCameraPreset(cameraPreset);
  }, [cameraPreset]);

  useEffect(() => {
    controllerRef.current?.setLightingMood(lightingMood);
  }, [lightingMood]);

  useEffect(() => {
    controllerRef.current?.setTimeOfDayHour(timeOfDayHour);
  }, [timeOfDayHour]);

  useEffect(() => {
    controllerRef.current?.setAutoRotate(autoRotate);
  }, [autoRotate]);

  useEffect(() => {
    controllerRef.current?.setInteractiveMode(interactive);
  }, [interactive]);

  return (
    <div
      className={`fixed inset-0 z-0 w-screen h-screen overflow-hidden ${
        interactive ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      <div ref={mountRef} className="w-full h-full" />

      {contextStatus !== 'ready' && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-[#06120E] text-center px-6"
          role="status"
        >
          <div className="max-w-md rounded-2xl border border-[#D9AC4A]/50 bg-[#091D15] p-6">
            <p className="text-[#F4C960] font-bold text-sm uppercase tracking-wider">
              {contextStatus === 'lost' ? 'Konteks WebGL Terputus' : 'Mode Grafis Cadangan'}
            </p>
            <p className="text-slate-300 text-xs mt-2">
              {contextStatus === 'lost'
                ? 'Menunggu pemulihan akselerasi 3D perangkat...'
                : 'Perangkat tidak mendukung WebGL. Papan TV tetap berjalan normal.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
