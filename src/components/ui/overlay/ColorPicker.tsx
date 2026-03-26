'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { Slider } from '@base-ui/react/slider';

import { cn } from '@/lib/utils';
import { Popover } from './Popover';

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  label?: string;
  className?: string;
}

const hexToRgb = (hex: string): { r: number; g: number; b: number } | null => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
};

const rgbToHex = (r: number, g: number, b: number): string => {
  return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
};

const predefinedColors = [
  '#ef4444', '#f97316', '#f59e0b', '#84cc16', '#22c55e', '#14b8a6',
  '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#ec4899',
  '#f43f5e', '#000000', '#ffffff', '#64748b',
];

export const ColorPicker: React.FC<ColorPickerProps> = ({
  value,
  onChange,
  label,
  className,
}) => {
  const [open, setOpen] = useState(false);
  
  const rgb = useMemo(() => hexToRgb(value) || { r: 0, g: 0, b: 0 }, [value]);

  const handleRChange = useCallback((newValue: number[]) => {
    const newColor = rgbToHex(newValue[0], rgb.g, rgb.b);
    onChange(newColor);
  }, [rgb.g, rgb.b, onChange]);

  const handleGChange = useCallback((newValue: number[]) => {
    const newColor = rgbToHex(rgb.r, newValue[0], rgb.b);
    onChange(newColor);
  }, [rgb.r, rgb.b, onChange]);

  const handleBChange = useCallback((newValue: number[]) => {
    const newColor = rgbToHex(rgb.r, rgb.g, newValue[0]);
    onChange(newColor);
  }, [rgb.r, rgb.g, onChange]);

  const handleHexChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
      onChange(val);
    }
  }, [onChange]);

  const handlePresetClick = useCallback((color: string) => {
    onChange(color);
  }, [onChange]);

  const content = (
    <div className="w-64 p-3 space-y-4">
      {label && <div className="text-sm font-medium text-slate-900 dark:text-white">{label}</div>}
      
      <div className="flex gap-3">
        <div
          className="w-16 h-16 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm"
          style={{ backgroundColor: value }}
        />
        <div className="flex-1 space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 w-4">R</span>
            <Slider.Root
              className="relative flex items-center w-full h-5 select-none touch-none"
              value={[rgb.r]}
              onValueChange={handleRChange}
              min={0}
              max={255}
              step={1}
            >
              <Slider.Control className="relative w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-full">
                <Slider.Track className="absolute h-full bg-red-500 rounded-full">
                  <Slider.Indicator />
                </Slider.Track>
                <Slider.Thumb
                  index={0}
                  className="block w-5 h-5 bg-white dark:bg-slate-100 rounded-full shadow-md focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </Slider.Control>
            </Slider.Root>
            <input
              type="number"
              min={0}
              max={255}
              value={rgb.r}
              onChange={(e) => handleRChange([Number(e.target.value)])}
              className="w-12 px-1 py-0.5 text-xs border border-slate-200 dark:border-slate-700 rounded dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 w-4">G</span>
            <Slider.Root
              className="relative flex items-center w-full h-5 select-none touch-none"
              value={[rgb.g]}
              onValueChange={handleGChange}
              min={0}
              max={255}
              step={1}
            >
              <Slider.Control className="relative w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-full">
                <Slider.Track className="absolute h-full bg-green-500 rounded-full">
                  <Slider.Indicator />
                </Slider.Track>
                <Slider.Thumb
                  index={0}
                  className="block w-5 h-5 bg-white dark:bg-slate-100 rounded-full shadow-md focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </Slider.Control>
            </Slider.Root>
            <input
              type="number"
              min={0}
              max={255}
              value={rgb.g}
              onChange={(e) => handleGChange([Number(e.target.value)])}
              className="w-12 px-1 py-0.5 text-xs border border-slate-200 dark:border-slate-700 rounded dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 w-4">B</span>
            <Slider.Root
              className="relative flex items-center w-full h-5 select-none touch-none"
              value={[rgb.b]}
              onValueChange={handleBChange}
              min={0}
              max={255}
              step={1}
            >
              <Slider.Control className="relative w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-full">
                <Slider.Track className="absolute h-full bg-blue-500 rounded-full">
                  <Slider.Indicator />
                </Slider.Track>
                <Slider.Thumb
                  index={0}
                  className="block w-5 h-5 bg-white dark:bg-slate-100 rounded-full shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </Slider.Control>
            </Slider.Root>
            <input
              type="number"
              min={0}
              max={255}
              value={rgb.b}
              onChange={(e) => handleBChange([Number(e.target.value)])}
              className="w-12 px-1 py-0.5 text-xs border border-slate-200 dark:border-slate-700 rounded dark:bg-slate-800 dark:text-white"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="text-xs text-slate-500 dark:text-slate-400 mb-1.5 block">Hex</label>
        <input
          type="text"
          value={value}
          onChange={handleHexChange}
          className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="#000000"
        />
      </div>

      <div>
        <label className="text-xs text-slate-500 dark:text-slate-400 mb-1.5 block">Predefined Colors</label>
        <div className="grid grid-cols-8 gap-1.5">
          {predefinedColors.map((color) => (
            <button
              key={color}
              onClick={() => handlePresetClick(color)}
              className={cn(
                'w-6 h-6 rounded-md border border-slate-200 dark:border-slate-700 transition-transform hover:scale-110',
                value === color && 'ring-2 ring-blue-500 ring-offset-1'
              )}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      trigger={
        <button
          className={cn(
            'flex items-center gap-2 px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg',
            'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors',
            className
          )}
        >
          <div
            className="w-5 h-5 rounded border border-slate-200 dark:border-slate-700"
            style={{ backgroundColor: value }}
          />
          <span className="text-sm text-slate-700 dark:text-slate-300 font-mono">{value}</span>
        </button>
      }
      content={content}
    />
  );
};

export default ColorPicker;
