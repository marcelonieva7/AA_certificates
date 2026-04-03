'use client';

import { useRef, useCallback, useState } from 'react';
import Img from '@/components/UI/Img';
import { cn } from '@/lib/utils';

interface ImageUploaderProps {
  src: string;
  alt?: string;
  onChange: (file: File, objectUrl: string) => void;
  disabled?: boolean;
  className?: string;
}

const SIZE_LIMIT_MB = 20;

export function ImageUploader({
  src,
  alt = 'Fondo',
  onChange,
  disabled = false,
  className,
}: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleClick = useCallback(() => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  }, [disabled]);

  const handleFile = useCallback((file: File) => {
    if (file.size > SIZE_LIMIT_MB * 1024 * 1024) {
      alert(`La imagen es demasiado grande. Por favor usa una imagen menor a ${SIZE_LIMIT_MB}MB.`);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    onChange(file, objectUrl);
  }, [onChange]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  }, [disabled]);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      handleFile(file);
    }
  }, [disabled, handleFile]);

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'relative w-full rounded-xl overflow-hidden cursor-pointer transition-all duration-200 min-h-[120px]',
          'border-2',
          isDragging
            ? 'border-primary bg-primary/5 scale-[1.02] border-solid'
            : 'border-slate-300 dark:border-slate-600 border-dashed hover:border-primary hover:bg-slate-50 dark:hover:bg-slate-800/50',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
      >
        <Img
          src={src}
          alt={alt}
          imgClassName="object-contain pointer-events-none"
        />
        <div className={cn(
          'absolute inset-0 flex flex-col items-center justify-center gap-2 transition-opacity duration-200',
          'bg-black/30',
          isDragging ? 'opacity-100' : 'opacity-0 hover:opacity-100 hover:bg-black/40'
        )}>
          <div className="bg-white dark:bg-slate-800 rounded-full p-3 shadow-lg">
            <span className="material-symbols-outlined text-[28px] text-primary">
              {isDragging ? 'file_upload' : 'edit'}
            </span>
          </div>
          <span className="text-white text-sm font-semibold drop-shadow-lg">
            {isDragging ? 'Soltar imagen aquí' : 'Cambiar imagen'}
          </span>
          <span className="text-white/70 text-xs drop-shadow">
            Arrastra o haz clic para seleccionar
          </span>
        </div>
      </div>

      <input
        type="file"
        accept="image/png, image/jpeg, image/jpg"
        ref={fileInputRef}
        className="hidden"
        onChange={handleChange}
        disabled={disabled}
      />

      <p className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-1">
        <span className="material-symbols-outlined text-[14px]">info</span>
        PNG, JPG • Máx. {SIZE_LIMIT_MB}MB • Se ajustará al lienzo
      </p>
    </div>
  );
}

export default ImageUploader;