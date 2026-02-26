import clsx from "clsx";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form";
import { useLocalStorage } from "usehooks-ts"

import { FormError } from "@/components/UI/FormError";
import { useModal } from "@/hooks/useModal"
import { useSetting } from "@/hooks/useSettings";
import { useToast } from "@/hooks/useToast";

type FormValues = {
  groupName: string;
};

type MemberFormProps = {
  close: () => void
}

const WELCOME_TEXT = `Esta aplicación de código abierto fue creada para acompañar, organizar y celebrar los aniversarios de los miembros de un grupo de AA. Es una herramienta pensada para facilitar la gestión diaria y, al mismo tiempo, poner en valor cada logro y cada historia.
Al ser un proyecto open source, cualquiera puede contribuir, adaptar o mejorar la aplicación. La idea es construir una herramienta útil, flexible y enfocada en lo más importante: reconocer el camino recorrido y fortalecer la comunidad.

**Privacidad garantizada:** Todos los datos se almacenan exclusivamente de forma local en tu navegador. No se comparten con nadie, respetando plenamente la privacidad de los miembros de AA.`

const MemberForm: React.FC<MemberFormProps> = ({ close }) => {
  const [isClosing, setClosing] = useState(false)
  const [groupName, setGroupName] = useSetting('groupName')
  const toast = useToast()
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      groupName: '',
    },
  });

  useEffect(() => {
    if (groupName) setValue('groupName', groupName)
  }, [groupName, setValue])

  const onSubmit = async (data: FormValues) => {
    // client-side conditional validation
    const newName = data.groupName.trim()
    if (!newName) {
      setError('groupName', { message: 'El nombre del grupo es obligatorio' });
      return;
    }

    try {
      await setGroupName(newName);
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

  return (
    <AnimatePresence mode="wait">
      {isClosing ? (
        <motion.div
          key="closing-msg"
          className="flex justify-center items-center flex-col space-y-2"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
        >
          <p className="mb-6">Podes cambiar el nombre del grupo en cualquier momento en <span className="font-bold">Configuracion</span></p>
          <button type="button" onClick={close} disabled={isSubmitting} className="btn primary relative overflow-hidden">Cerrar</button>
        </motion.div>
      ) : (
        <motion.form id="member-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4" aria-labelledby="member-form-title"
          key='setup-form'
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
        >

          <div className="flex justify-between items-center mb-6">
            <h3 id="member-form-title" className="text-lg font-bold">Bienvenido a la plataforma de aniversarios 🎉</h3>
            <button type='button' disabled={isSubmitting} onClick={() => setClosing(true)} className="btn secondary bg-transparent  hover:text-primary ">
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <p>{WELCOME_TEXT}</p>

          <div>
            <h3 className="text-sm font-bold">Por favor ingresa el Nombre del grupo</h3>
            <small>(puedes modificarlo luego en Configuracion)</small>
            <label htmlFor="name" className="block text-xs mb-1 mt-3 font-semibold text-slate-500">Nombre del grupo</label>
            <input
              id="name"
              {...register('groupName')}
              className={clsx(
                'input-primary',
                errors.groupName && 'border-red-500'
              )}
              disabled={isSubmitting}
            />
            <FormError fieldError={errors.groupName} />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setClosing(true)} disabled={isSubmitting} className="btn secondary">Cerrar</button>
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
                      {"Guardar"}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </button>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  )
};

const KEY_SETUP = 'SETUP_COMPLETED'

export const SetUp: React.FC = () => {
  const [isCompleted, setCompleted] = useLocalStorage<boolean>(KEY_SETUP, false)
  const modal = useModal()

  useEffect(() => {
    if (!isCompleted) {
      modal.open({
        size: 'lg',
        closeOnBackdrop: false,
        content: ({ close }) => {
          const handleClose = () => {
            setCompleted(true)
            close()
          }

          return <MemberForm close={handleClose} />
        },
      })
    }
  }, [modal, isCompleted, setCompleted])

  return null
}