import { clsx } from 'clsx';
import React, { useRef, useState } from 'react';
import { useDebounceCallback } from 'usehooks-ts'

import { seed, SEED_DATA, type SeedData } from '@/db/seed';
import { useSetting } from '@/hooks/useSettings';
import { useToast } from '@/hooks/useToast';
import { useModal } from '@/hooks/useModal';
import { useDB } from '@/hooks/useDB';
import { useMember } from '@/hooks/members/useMembers';
import { useDarkMode } from '@/hooks/useDarkMode';
import { useTemplate } from '@/hooks/useTemplates';
import { THEME_COLORS, useThemeColor, type ThemeColor } from '@/hooks/useThemeColor';
import { deserializeData, downloadBinary, serializeData } from '@/utils';
import { Toggle } from '@/components/UI/Toggle';
import { AnimatePresence, motion } from 'motion/react';

const Settings: React.FC = () => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { themeColor, setThemeColor } = useThemeColor()
    const { isDarkMode, toggleDarkMode } = useDarkMode()
    const [groupName, setGroupName, gnState, refreshGroupName] = useSetting('groupName');
    const { members, loading: loadingMembers } = useMember()
    const { templates, loading: loadingTemplates } = useTemplate()
    const toast = useToast()
    const modal = useModal()
    const db = useDB();

    const [expandingColor, setExpandingColor] = useState<{
        hex: string
        x: number
        y: number,
        scale: number
    } | null>(null)

    const handleColorChange = (colorObj: ThemeColor) => {
        setThemeColor(colorObj)
    };

    const debouncedChangeName = useDebounceCallback(async (name: string) => {
        if (name.length < 2) return toast.error('El nombre del grupo debe contener al menos 2 caracteres')

        await setGroupName(name)
        toast.success('Nombre Guardado')
    }, 600)

    const handleGroupNameChange = async ({ target }: React.ChangeEvent<HTMLInputElement>) => {
        target.reportValidity()
        await debouncedChangeName(target.value.trim())
    }

    const handleDarkModeToggle = () => {
        toggleDarkMode()
    };

    const handleExport = async () => {
        try {
            if (loadingMembers || loadingTemplates || gnState.loading) return
            if (!groupName) return

            const blob = await serializeData({ groupName, members, templates });
            downloadBinary(blob, `${groupName || 'Grupo_AA'}_Data.bin`);


        } catch (error) {
            console.error(error);
            toast.error('Error al exportar los datos.');
        }
    };

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        try {
            const importedData = await deserializeData(file)
            const data: SeedData = {
                members: importedData.members,
                templates: importedData.templates,
                settings: [{ key: 'groupName', value: importedData.groupName }]
            }

            await seed(db, data)
            const gn = await refreshGroupName()
            const inp = document.getElementById("settings-groupName") as HTMLInputElement
            if (gn) {
                inp.value = gn.value
                toast.success('Datos importados correctamente!')
            }

        } catch (error) {
            console.error("Error importing data: ", error instanceof Error && error.message)
            toast.error('Ocurrio un error al importar datos')
        }
    };

    async function resetData() {
        try {
            await seed(db, SEED_DATA)
            const gn = await refreshGroupName()
            const inp = document.getElementById("settings-groupName") as HTMLInputElement
            if (gn) {
                inp.value = gn.value
                toast.success('Base de datos borrada correctamente')
            }
        } catch (error) {
            toast.error('Ocurrio un error al resetear los datos')
            console.error(error);

        }
    }

    const handleResetData = () => {
        modal.open({
            title: "¿Estas suguro de querer resetear la base de datos?",
            variant: 'danger',
            description: 'Todos los datos volveran a la version por defecto, los datos ingresados por el usuario se eliminaran',
            onConfirm() {
                resetData()
            },
            cancelText: "Cancelar"
        })
    }

    const handleColorClick = (
        color: ThemeColor,
        e: React.MouseEvent<HTMLButtonElement>
    ) => {
        const rect = e.currentTarget.getBoundingClientRect()
        const h = window.innerHeight
        const w = window.innerWidth
        const max = Math.max(rect.x, rect.y, h - rect.y, w - rect.x)

        setExpandingColor({
            hex: color.hex,
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
            scale: (max / 20) * 2.75
        })

        setTimeout(() => {
            handleColorChange(color)
            setExpandingColor(null)
        }, 600)
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Configuración General</h1>
                <p className="mt-2 text-slate-500 dark:text-gray-400">Gestiona tus preferencias de la aplicación.</p>
            </div>

            <div className="flex flex-col gap-6">
                {/* Appearance */}
                <div className="bg-white dark:bg-[#1a2632] rounded-xl border border-border-light dark:border-slate-700 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-border-light dark:border-slate-700 bg-gray-50/50 dark:bg-[#1e2c3a]">
                        <h3 className="text-base font-semibold text-slate-900 dark:text-white">Apariencia</h3>
                    </div>
                    <div className="p-6 space-y-6">
                        <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-700/50">
                            <div className="flex flex-col gap-1">
                                <span className="text-sm font-medium text-slate-900 dark:text-white">Modo Oscuro</span>
                                <span className="text-xs text-slate-500">Ajusta la interfaz para reducir la fatiga visual.</span>
                            </div>
                            <Toggle checked={isDarkMode} onChange={handleDarkModeToggle} />
                        </div>
                        <div>
                            <div className="flex flex-col gap-1 mb-3">
                                <span className="text-sm font-medium text-slate-900 dark:text-white">Color</span>
                                <span className="text-xs text-slate-500">Selecciona el color principal de la aplicación.</span>
                            </div>
                            <div className="flex flex-wrap gap-4">
                                {THEME_COLORS.map(color => (
                                    <button
                                        key={color.value}
                                        onClick={(e) => handleColorClick(color, e)}
                                        className={clsx(
                                            'relative w-10 h-10 rounded-full flex items-center justify-center',
                                            'transition-transform hover:scale-110',
                                            themeColor.value === color.value &&
                                            'ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-800'
                                        )}
                                        style={{ backgroundColor: color.hex }}
                                    ></button>
                                ))}
                                {/* <button
                                        key={color.value}
                                        onClick={() => handleColorChange(color)}
                                        className={clsx(
                                            'relative w-10 h-10 rounded-full flex items-center justify-center transition-transform',
                                            'hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-slate-800',
                                            (themeColor.value === color.value) && 'ring-2 ring-offset-2 ring-slate-400 dark:ring-slate-500 dark:ring-offset-slate-800'
                                        )}
                                        style={{ backgroundColor: color.hex }}
                                        title={color.name}
                                    >
                                        {themeColor.value === color.value && (
                                            <span className="material-symbols-outlined text-white text-[20px] drop-shadow-md">check</span>
                                        )}
                                    </button> */}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Group Data */}
                <div className="bg-white dark:bg-[#1a2632] rounded-xl border border-border-light dark:border-slate-700 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-border-light dark:border-slate-700 bg-gray-50/50 dark:bg-[#1e2c3a] flex justify-between items-center">
                        <h3 className="text-base font-semibold text-slate-900 dark:text-white">Datos del Grupo</h3>
                    </div>
                    <div className="p-6 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="flex flex-col gap-2">
                                <label htmlFor='groupName' className="text-sm font-medium text-slate-900 dark:text-gray-200">Nombre del Grupo</label>
                                <input
                                    id='settings-groupName'
                                    name='groupName'
                                    className={clsx(
                                        "w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-[#131d26] dark:text-white",
                                        "h-11 px-3 py-2 text-sm focus:border-primary focus:ring-primary shadow-sm",
                                        "invalid:border-pink-500 invalid:text-pink-600 focus:invalid:border-pink-500",
                                        gnState.loading && "animate-pulse"
                                    )}
                                    type="text"
                                    defaultValue={groupName}
                                    onChange={handleGroupNameChange}
                                    minLength={2}
                                    required
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Data Management */}
                <div className="bg-white dark:bg-[#1a2632] rounded-xl border border-border-light dark:border-slate-700 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-border-light dark:border-slate-700 bg-gray-50/50 dark:bg-[#1e2c3a] flex justify-between items-center">
                        <h3 className="text-base font-semibold text-slate-900 dark:text-white">Gestión de Datos</h3>
                    </div>
                    <div className="p-6 border-b border-slate-100 dark:border-slate-700/50">
                        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
                            <div className="flex flex-col gap-1 w-full">
                                <h4 className="text-sm font-medium text-slate-900 dark:text-white">Copia de Seguridad y Migración</h4>
                                <p className="text-xs text-slate-500">Exporta tu lista de miembros, plantillas y ajustes o importa desde un archivo binario existente.</p>
                                <p className="text-xs text-slate-400 mt-1 italic">Formato BIN requerido</p>
                            </div>
                            <div className="flex items-center gap-3 w-full md:w-auto shrink-0">
                                <button onClick={handleExport} className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm">
                                    <span className="material-symbols-outlined text-[20px]">download</span>
                                    Exportar Binario
                                </button>
                                <button onClick={handleImportClick} className="flex items-center justify-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-medium shadow-sm transition-colors">
                                    <span className="material-symbols-outlined text-[20px]">upload</span>
                                    Importar Binario
                                </button>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    accept=".bin"
                                    onChange={handleFileChange}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="p-6">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                            <div className="flex flex-col gap-1 w-full">
                                <h4 className="text-sm font-medium text-slate-900 dark:text-white">Resetear Datos</h4>
                                <p className="text-xs text-slate-500">Resetea los datos de la aplicacion a su estado original</p>
                                <p className="text-xs text-slate-400 mt-1 italic">Los datos como miembros y plantillas creadas se eliminaran.</p>
                            </div>
                            <div className="flex items-center gap-3 w-full md:w-auto shrink-0">
                                <button onClick={handleResetData} className="flex items-center justify-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-medium shadow-sm transition-colors">
                                    <span className="material-symbols-outlined text-[20px]">delete_forever</span>
                                    Resetear Datos
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            <AnimatePresence>
                {expandingColor && (
                    <motion.div
                        initial={{
                            scale: 0,
                            x: expandingColor.x,
                            y: expandingColor.y,
                            opacity: 1,
                        }}
                        animate={{
                            scale: expandingColor.scale,
                        }}
                        exit={{ opacity: 0 }}
                        transition={{
                            duration: expandingColor.scale / 150,
                            ease: 'easeInOut',
                        }}
                        className="fixed top-0 left-0 z-30 rounded-full"
                        style={{
                            width: 20,
                            height: 20,
                            backgroundColor: expandingColor.hex,
                            transformOrigin: 'center',
                        }}
                    />
                )}
            </AnimatePresence>

        </div>
    );
};

export default Settings;