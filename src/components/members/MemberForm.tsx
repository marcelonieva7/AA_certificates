import clsx from 'clsx';
import { AnimatePresence, motion } from 'motion/react';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import { FormError } from '@/components/UI/FormError';
import { Toggle } from '@/components/UI/Toggle';
import { useToast } from '@/hooks/useToast';
import { dateTo_YYYY_MM_DD } from '@/utils';

import type { Member, NewMember } from '@/types';

type Mode = 'add' | 'edit';

type Props = {
  mode: Mode;
  close: () => void;
  member?: Member;
  addMember?: (m: NewMember) => Promise<void>;
  updateMember?: (m: Member) => Promise<void>;
};

type FormValues = {
  name: string;
  hasYear: boolean;
  date: `${string}-${string}-${string}` | '';     // yyyy-mm-dd
  month: string;    // '01'..'12' (when hasYear === false)
  day: string;      // '01'..'31'  (when hasYear === false)
};

const MONTHS_OPTIONS = [
  { value: '01', days: 31, name: 'Enero' },
  { value: '02', days: 29, name: 'Febrero' },
  { value: '03', days: 31, name: 'Marzo' },
  { value: '04', days: 30, name: 'Abril' },
  { value: '05', days: 31, name: 'Mayo' },
  { value: '06', days: 30, name: 'Junio' },
  { value: '07', days: 31, name: 'Julio' },
  { value: '08', days: 31, name: 'Agosto' },
  { value: '09', days: 30, name: 'Septiembre' },
  { value: '10', days: 31, name: 'Octubre' },
  { value: '11', days: 30, name: 'Noviembre' },
  { value: '12', days: 31, name: 'Diciembre' }
] as const


export const MemberForm: React.FC<Props> = ({ mode, member, close, addMember, updateMember }) => {
  const toast = useToast()
  const isEdit = mode === 'edit';
  const minDate = '1900-01-01'

  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue: _,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      name: '',
      hasYear: true,
      date: '',
      month: '01',
      day: '01',
    },
  });

  const hasYear = watch('hasYear');

  // keep form in sync when member changes (edit mode)
  useEffect(() => {
    if (!isEdit || !member) {
      reset({
        name: '',
        hasYear: true,
        date: '',
        month: '01',
        day: '01',
      });
      return;
    }

    const sobrietyRaw = member.sobrietyDate;

    if (sobrietyRaw.startsWith('0000')) {
      const [, month = '01', day = '01'] = sobrietyRaw.split('-');
      const today = new Date()
      const currentYear = today.getFullYear()
      const date = new Date(currentYear, parseInt(month), parseInt(day))
      if (date > today) date.setFullYear(currentYear - 1)
      reset({ name: member.name, hasYear: false, date: dateTo_YYYY_MM_DD(date), month, day });
    } else {
      // strip possible time part
      const dateOnly = (sobrietyRaw.includes('T') ? sobrietyRaw.split('T')[0] : sobrietyRaw) as `${string}-${string}-${string}`;
      const [, month, day] = dateOnly.split('-')
      reset({ name: member.name, hasYear: true, date: dateOnly, month, day });
    }
  }, [isEdit, member, reset]);

  const onSubmit = async (data: FormValues) => {

    // client-side conditional validation
    if (!data.name.trim()) {
      setError('name', { message: 'El nombre es obligatorio' });
      return;
    }

    let sobrietyDate = '';
    if (data.hasYear) {
      if (!data.date) {
        setError('date', { message: 'La fecha es obligatoria' });
        return;
      }
      sobrietyDate = data.date;
    } else {
      const mm = data.month.padStart(2, '0');
      const dd = data.day.padStart(2, '0');
      sobrietyDate = `0000-${mm}-${dd}`;
    }

    try {
      if (isEdit) {
        if (!updateMember || !member) throw new Error('updateMember missing');
        await updateMember({ ...member, name: data.name.trim(), sobrietyDate });
        toast.success('Cambios guardados');
      } else {
        if (!addMember) throw new Error('addMember missing');
        await addMember({ name: data.name.trim(), sobrietyDate });
        toast.success('Miembro agregado');
      }
      close();
    } catch (err) {
      if (err instanceof Error) {
        const msg = err.message || 'No se pudo guardar. Intenta nuevamente.';
        toast.error(msg);
      }

      const error = err as { field: string, message: string }
      if (error.field && error.message) {
        setError(error.field as keyof FormValues, { message: String(error.message) });
      }
    }
  };

  const maxDate = dateTo_YYYY_MM_DD();
  const monthValue = watch('month')
  const daysNumber = MONTHS_OPTIONS.find((opt) => opt.value === monthValue)?.days ?? 31

  return (
    <form id="member-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4" aria-labelledby="member-form-title">

      <div className="flex justify-between items-center mb-6">
        <h3 id="member-form-title" className="text-lg font-bold">{isEdit ? 'Editar Miembro' : 'Añadir Miembro'}</h3>
        <button type='button' disabled={isSubmitting} onClick={close} className="btn secondary bg-transparent  hover:text-primary ">
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>

      <div>
        <label htmlFor="name" className="block text-xs my-1 font-semibold text-slate-500">Nombre</label>
        <input
          id="name"
          {...register('name')}
          className={clsx(
            'input-primary',
            errors.name && 'border-red-500'
          )}
          disabled={isSubmitting}
        />
        <FormError fieldError={errors.name} />
      </div>

      <div className="flex items-center justify-between mt-1 mb-2">
        <span className="text-xs text-slate-500">Fecha de sobriedad</span>
        <Toggle label='Incluir Año' size="sm" {...register('hasYear')} />
      </div>
      <AnimatePresence mode='wait'>
        {hasYear ? (
          <motion.div
            className='h-16'
            key="date"
            initial={{ opacity: 0, x: -8, scaleY: 0.96 }}
            animate={{ opacity: 1, x: 0, scaleY: 1 }}
            exit={{ opacity: 0, x: 8, scaleY: 0.96 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <input
              id="date"
              type="date"
              {...register('date')}
              max={maxDate}
              min={minDate}
              className={clsx('input-primary', errors.date && 'border-red-500 text-red-500')}
              disabled={isSubmitting}
            />
            <FormError fieldError={errors.date} />
          </motion.div>
        ) : (
          <motion.div className="grid grid-cols-2 gap-2 h-16"
            key="month-day"
            initial={{ opacity: 0, x: -8, scaleY: 0.96 }}
            animate={{ opacity: 1, x: 0, scaleY: 1 }}
            exit={{ opacity: 0, x: 8, scaleY: 0.96 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <div>
              <label className="text-xs">Mes</label>
              <select {...register('month')} disabled={isSubmitting} className="input-primary">
                {MONTHS_OPTIONS.map(({ name, value }) => <option key={value} value={value}>{name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs">Día</label>
              <select {...register('day')} disabled={isSubmitting} className="input-primary">
                {Array.from({ length: daysNumber }, (_, i) => {
                  const value = String(i + 1).padStart(2, '0');
                  return <option key={value} value={value}>{value}</option>;
                })}
              </select>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-end gap-3 pt-4">
        <button type="button" onClick={close} disabled={isSubmitting} className="btn secondary">Cancelar</button>
        <button
          type="submit"
          disabled={isSubmitting}
          className={clsx("btn primary relative overflow-hidden")}
          aria-busy={isSubmitting}
        >
          <div className="flex items-center justify-center min-w-28">
            <AnimatePresence mode="wait" initial={false}>
              {isSubmitting ? (
                <motion.span
                  key="saving"
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="flex items-center gap-2 text-sm"
                  aria-live="polite"
                >
                  <svg
                    className="w-4 h-4 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.15" strokeWidth="4" />
                    <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                  </svg>
                  Guardando...
                </motion.span>
              ) : (
                <motion.span
                  key="idle"
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="text-sm"
                  aria-live="polite"
                >
                  {isEdit ? "Actualizar" : "Guardar"}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </button>
      </div>
    </form>
  );
};
