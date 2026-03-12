import { useState, useCallback, useRef, useEffect } from 'react';

export interface UseCanvasFitOptions {
  canvasWidth: number;
  canvasHeight: number;
  padding?: number;
  autoFit?: boolean;
}

export interface UseCanvasFitReturn {
  fitScale: number;
  fitToScreen: () => void;
  containerRef: React.RefObject<HTMLDivElement | null>;
  setContainerRef: (el: HTMLDivElement | null) => void;
}

export function useCanvasFit(options: UseCanvasFitOptions): UseCanvasFitReturn {
  const { canvasWidth, canvasHeight, padding = 40, autoFit = false } = options;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [fitScale, setFitScale] = useState(1);

  const fitToScreen = useCallback(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const availW = container.clientWidth - padding;
    const availH = container.clientHeight - padding;

    const scaleX = availW / canvasWidth;
    const scaleY = availH / canvasHeight;

    const newScale = Math.min(scaleX, scaleY, 1);
    setFitScale(newScale);
  }, [canvasWidth, canvasHeight, padding]);

  const setContainerRef = useCallback((el: HTMLDivElement | null) => {
    containerRef.current = el;
  }, []);

  useEffect(() => {
    if (autoFit) {
      fitToScreen();
    }
  }, [autoFit, fitToScreen]);

  useEffect(() => {
    const handleResize = () => {
      if (autoFit) {
        fitToScreen();
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [autoFit, fitToScreen]);

  return {
    fitScale,
    fitToScreen,
    containerRef,
    setContainerRef
  };
}