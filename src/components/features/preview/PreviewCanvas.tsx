'use client';

import React, { useCallback, useRef, useEffect, memo } from 'react';

import { useZoomPan, useCanvasFit } from '@/hooks/ui';
import type { Template } from '@/types';
import type { ImgStatus } from '@/components/UI/Img';
import { cn } from '@/lib/utils';
import { TemplateRenderer } from './TemplateRenderer';
import { ZoomControls } from './ZoomControls';

interface CertificateData {
  memberName?: string;
  emissionDate?: string;
  years?: number;
  hasYear?: boolean;
  groupName?: string;
}

interface FlyerData {
  members?: Array<{ id: number | string; name: string; sobrietyDate: string }>;
  monthName?: string;
  year?: number;
  groupName?: string;
}

interface PreviewCanvasProps {
  template: Template;
  type: 'certificate' | 'flyer';
  certificateData?: CertificateData;
  flyerData?: FlyerData;
  imgStatus: ImgStatus;
  onImgStatusChange?: (status: ImgStatus) => void;
  className?: string;
  innerRef?: React.RefObject<HTMLDivElement | null>;
  showZoomControls?: boolean;
  autoFitOnMount?: boolean;
}

export const PreviewCanvas: React.FC<PreviewCanvasProps> = memo(function PreviewCanvas({
  template,
  type,
  certificateData,
  flyerData,
  imgStatus,
  onImgStatusChange,
  className,
  innerRef,
  showZoomControls = true,
  autoFitOnMount = false,
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasWidth = template.width ?? 500;
  const canvasHeight = template.height ?? 700;

  const { fitScale, fitToScreen, setContainerRef } = useCanvasFit({
    canvasWidth,
    canvasHeight,
    padding: 40,
    autoFit: autoFitOnMount,
  });

  const {
    zoom,
    pan,
    isPanning,
    setZoom,
    zoomIn,
    zoomOut,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
  } = useZoomPan({
    initialZoom: 1,
    minZoom: 0.1,
    maxZoom: 3,
    zoomStep: 0.1,
  });

  const handleReset = useCallback(() => {
    setZoom(1);
  }, [setZoom]);

  const handleFitToScreen = useCallback(() => {
    fitToScreen();
    setZoom(fitScale);
  }, [fitToScreen, setZoom, fitScale]);

  useEffect(() => {
    if (autoFitOnMount && containerRef.current) {
      const calculateFit = () => {
        const container = containerRef.current;
        if (!container) return;
        const padding = 40;
        const availW = container.clientWidth - padding;
        const availH = container.clientHeight - padding;
        const scaleX = availW / canvasWidth;
        const scaleY = availH / canvasHeight;
        const newZoom = Math.min(scaleX, scaleY, 1);
        setZoom(newZoom);
      };
      
      requestAnimationFrame(() => {
        setTimeout(calculateFit, 100);
      });
    }
  }, [autoFitOnMount, canvasWidth, canvasHeight, setZoom]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (e.ctrlKey) {
      e.preventDefault();
      const delta = -e.deltaY * 0.001;
      setZoom((z) => Math.max(0.1, Math.min(3, z + delta)));
    }
  }, [setZoom]);

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative flex-1 bg-gray-100 dark:bg-[#0f151c] overflow-hidden',
        'cursor-grab active:cursor-grabbing canvas-grid',
        className
      )}
      onMouseDown={(e) => {
        setContainerRef(e.currentTarget);
        handleMouseDown(e);
      }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
    >
      <div
        className="absolute top-1/2 left-1/2"
        style={{
          transform: `translate(calc(-50% + ${pan.x}px), calc(-50% + ${pan.y}px)) scale(${zoom})`,
          transition: isPanning ? 'none' : 'transform 0.1s ease-out',
          transformOrigin: 'center',
          willChange: 'transform',
        }}
      >
        <TemplateRenderer
          template={template}
          type={type}
          certificateData={certificateData}
          flyerData={flyerData}
          imgStatus={imgStatus}
          onImgStatusChange={onImgStatusChange}
          innerRef={innerRef}
        />
      </div>

      {showZoomControls && (
        <div className="absolute bottom-6 right-6 flex items-center gap-1.5 z-50">
          <ZoomControls
            zoom={zoom}
            onZoomIn={zoomIn}
            onZoomOut={zoomOut}
            onReset={handleReset}
            className="shadow-xl"
          />
          <div className="flex items-center gap-1 px-1.5 py-1.5 bg-white dark:bg-slate-800 rounded-full shadow-md border border-slate-200 dark:border-slate-700">
            <button
              onClick={handleFitToScreen}
              className={cn(
                'size-8 flex items-center justify-center rounded-full transition-colors',
                'hover:bg-slate-100 dark:hover:bg-slate-700',
                'text-slate-600 dark:text-slate-300',
                'focus:outline-none focus:ring-2 focus:ring-primary/50'
              )}
              aria-label="Fit to screen"
              title="Ajustar a Pantalla"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
});

export default PreviewCanvas;
