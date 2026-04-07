import clsx from 'clsx';
import React from 'react';

import type { Template } from '@/types';

interface TemplateSelectorProps {
  templates: Template[];
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  label?: string;
}

export function TemplateSelector({
  templates,
  value,
  onChange,
  label = 'Diseño'
}: TemplateSelectorProps) {
  return (
    <label className="flex flex-col w-full">
      <p className="text-slate-900 dark:text-slate-200 text-sm font-medium pb-2">{label}</p>
      <select
        value={value}
        onChange={onChange}
        className={clsx(
          'w-full rounded-lg border-slate-300 dark:border-slate-600 bg-slate-50',
          'dark:bg-slate-800 text-slate-900 dark:text-white h-10 px-3 text-sm'
        )}
      >
        {templates.map(t => (
          <option key={t.id} value={t.id}>{t.name}</option>
        ))}
      </select>
    </label>
  );
}