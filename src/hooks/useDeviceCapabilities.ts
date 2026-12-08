import { useEffect, useState } from 'react';

export interface DeviceCapabilities {
  prefersReducedMotion: boolean;
  isMobile: boolean;
  webglSupported: boolean;
}

function checkWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export function useDeviceCapabilities(): DeviceCapabilities {
  const [caps, setCaps] = useState<DeviceCapabilities>(() => ({
    prefersReducedMotion:
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    isMobile: typeof window !== 'undefined' ? window.innerWidth < 768 : false,
    webglSupported: checkWebGLSupport(),
  }));

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setCaps((prev) => ({
        ...prev,
        prefersReducedMotion: motionQuery.matches,
        isMobile: window.innerWidth < 768,
      }));
    };

    motionQuery.addEventListener('change', update);
    window.addEventListener('resize', update, { passive: true });
    return () => {
      motionQuery.removeEventListener('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return caps;
}
