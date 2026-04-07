'use client';

import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import { toPng, toJpeg } from 'html-to-image';

import { useToast } from '@/hooks/useToast';
import { cn } from '@/lib/utils';

export type DownloadFormat = 'png' | 'jpg' | 'pdf';

interface DownloadPanelProps {
  printRef: React.RefObject<HTMLDivElement | null>;
  canvasWidth: number;
  canvasHeight: number;
  fileName?: string;
  className?: string;
  disabled?: boolean;
  onDownload?: (format: DownloadFormat) => Promise<void>;
}

export const DownloadPanel: React.FC<DownloadPanelProps> = ({
  printRef,
  canvasWidth,
  canvasHeight,
  fileName = 'download',
  className,
  disabled = false,
  onDownload,
}) => {
  const [downloadFormat, setDownloadFormat] = useState<DownloadFormat>('png');
  const [isDownloading, setIsDownloading] = useState(false);
  const toast = useToast();

  const handleDownload = async () => {
    if (onDownload) {
      setIsDownloading(true);
      try {
        await onDownload(downloadFormat);
      } catch (error) {
        console.error('Download failed', error);
        toast.error('Hubo un error al generar la descarga.');
      } finally {
        setIsDownloading(false);
      }
      return;
    }

    if (!printRef.current) return;

    setIsDownloading(true);

    const container = document.createElement('div');
    try {
      const clone = printRef.current.cloneNode(true) as HTMLElement;
      container.style.position = 'fixed';
      container.style.top = '-50000px';
      container.style.left = '-50000px';
      container.appendChild(clone);
      document.body.appendChild(container);

      const imageOptions = { canvasWidth, canvasHeight };

      if (downloadFormat === 'pdf') {
        const pngUrl = await toPng(clone, imageOptions);
        const pdf = new jsPDF({
          orientation: canvasWidth > canvasHeight ? 'l' : 'p',
          unit: 'px',
          format: [canvasWidth, canvasHeight],
        });
        pdf.addImage(pngUrl, 'PNG', 0, 0, canvasWidth, canvasHeight);
        pdf.save(`${fileName}.pdf`);
      } else {
        const urlPromise = downloadFormat === 'png' ? toPng(clone, imageOptions) : toJpeg(clone, imageOptions);
        const link = document.createElement('a');
        link.download = `${fileName}.${downloadFormat}`;
        link.href = await urlPromise;
        link.click();
      }
    } catch (error) {
      console.error('Download failed', error);
      toast.error('Hubo un error al generar la descarga.');
    } finally {
      requestAnimationFrame(() => {
        document.body.removeChild(container);
      });
      setIsDownloading(false);
    }
  };

  const isLoading = isDownloading || disabled;

  return (
    <div className={cn('p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800', className)}>
      <label className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 block">
        Descargar Como
      </label>
      <div className="flex gap-2 mb-3">
        {(['png', 'jpg', 'pdf'] as DownloadFormat[]).map((format) => (
          <button
            key={format}
            onClick={() => setDownloadFormat(format)}
            className={cn(
              'flex-1 py-1.5 text-xs font-bold rounded-md border transition-colors',
              downloadFormat === format
                ? 'bg-primary text-white border-primary'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
            )}
            disabled={isLoading}
          >
            {format.toUpperCase()}
          </button>
        ))}
      </div>
      <button
        onClick={handleDownload}
        disabled={isLoading}
        className={cn(
          'flex items-center justify-center gap-2 w-full bg-primary hover:bg-blue-600',
          'disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold',
          'py-3 px-6 rounded-lg transition-all shadow-md'
        )}
      >
        {isDownloading ? (
          <svg
            className="animate-spin"
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
        )}
        {isDownloading ? 'Generando...' : 'Descargar'}
      </button>
    </div>
  );
};

export default DownloadPanel;
