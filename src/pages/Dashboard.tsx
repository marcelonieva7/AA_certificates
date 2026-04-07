import { motion, stagger, type Variants } from 'motion/react';
import React, { useMemo } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

import { Tooltip } from '@/components/ui/overlay';
import { StatsCard } from '@/components/features/dashboard';
import { useMember } from '@/hooks/members/useMembers';

import type { MemberLocationState } from '@/types/members';

const membersNavigationState: MemberLocationState = { calendar: true };

const variants: Variants = {
  visible: {
    opacity: 1,
    scale: 1,
    y: 1,
    filter: 'blur(0)',
    transition: {
      delayChildren: stagger(0.2),
      type: 'spring',
    },
  },
  hidden: {
    opacity: 0,
    scale: 0.95,
    y: -10,
    filter: 'blur(3px)',
  },
  tap: {
    scale: 0.97,
  },
  hover: {
    scale: 1.03,
  },
};

const getYearsText = (dateStr: string): string => {
  if (dateStr.startsWith('0000')) return 'Aniversario';
  const [, , dayStr] = dateStr.split('-');
  const [, monthStr] = dateStr.split('-');
  const now = new Date();
  const start = new Date(now.getFullYear(), parseInt(monthStr) - 1, parseInt(dayStr));
  if (start > now) start.setFullYear(start.getFullYear() - 1);
  const years = now.getFullYear() - start.getFullYear();
  return years > 0 ? `${years} Años` : 'Reciente';
};

const formatDate = (dateStr: string): string => {
  if (dateStr.startsWith('0000')) {
    const [, monthStr, dayStr] = dateStr.split('-');
    return new Date(2000, parseInt(monthStr) - 1, parseInt(dayStr)).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
  }
  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  return new Date(parseInt(yearStr), parseInt(monthStr) - 1, parseInt(dayStr)).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
};

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { members } = useMember();

  const anniversariesThisMonth = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    return members
      .filter(m => {
        if (m.sobrietyDate.startsWith('0000')) {
          const [, month] = m.sobrietyDate.split('-');
          return Number(month) === currentMonth + 1;
        }
        const [, monthStr] = m.sobrietyDate.split('-');
        const month = parseInt(monthStr) - 1;
        const year = parseInt(m.sobrietyDate.split('-')[0]);
        return month === currentMonth && year < currentYear;
      })
      .sort((a, b) => {
        const dayA = Number(a.sobrietyDate.split('-')[2]);
        const dayB = Number(b.sobrietyDate.split('-')[2]);
        return dayA - dayB;
      });
  }, [members]);

  const now = new Date();
  const currentDateStr = now.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  const displayDateStr = currentDateStr.charAt(0).toUpperCase() + currentDateStr.slice(1);

  const handleGenerateCertificate = (id?: number) => {
    if (id) {
      navigate('/certificates', { state: { selectedMemberId: id } });
    }
  };

  const handleAddMember = () => {
    navigate('/members', { state: { addMember: true } });
  };

  return (
    <>
      <motion.div className="sticky top-0 z-10 bg-background-light/90 dark:bg-background-dark/90 backdrop-blur-sm px-8 py-6 border-b border-transparent">
        <div className="flex flex-wrap justify-between items-end gap-4 max-w-[1200px] mx-auto">
          <div className="flex flex-col gap-1">
            <h2 className="text-slate-900 dark:text-white text-3xl font-black leading-tight tracking-tight">Bienvenido al Panel</h2>
            <p className="text-slate-500 dark:text-slate-400 text-base font-normal">Resumen de actividades y herramientas de servicio.</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
              <span className="material-symbols-outlined text-sm" aria-hidden="true">calendar_today</span>
              <span className="capitalize">{displayDateStr}</span>
            </button>
            <Tooltip content="Añadir miembro">
              <div
                role="button"
                tabIndex={0}
                onClick={handleAddMember}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleAddMember(); } }}
                className="flex items-center justify-center size-10 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors shadow-sm shadow-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                aria-label="Añadir miembro"
              >
                <span className="material-symbols-outlined" aria-hidden="true">add</span>
              </div>
            </Tooltip>
          </div>
        </div>
      </motion.div>

      <motion.div
        className="px-8 pb-10 flex flex-col gap-8 max-w-[1200px] mx-auto w-full"
        variants={variants}
        initial="hidden"
        animate="visible"
      >
        {/* Stats */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
          variants={variants}
        >
          <StatsCard
            icon={<span className="material-symbols-outlined" aria-hidden="true">group</span>}
            label="Miembros Totales"
            value={members.length}
          />
          <StatsCard
            icon={<span className="material-symbols-outlined" aria-hidden="true">cake</span>}
            label="Aniversarios"
            value={anniversariesThisMonth.length}
            variant="highlight"
          />
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          className="flex flex-col gap-4"
          variants={variants}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-slate-900 dark:text-white text-xl font-bold tracking-tight">Accesos Rápidos</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <motion.div variants={variants} initial="hidden" animate="visible" whileTap="tap" whileHover="hover">
              <NavLink to="/members" className="group relative overflow-hidden rounded-xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark shadow-sm hover:shadow-md transition-shadow aspect-video md:aspect-4/3 lg:aspect-video flex flex-col">
                <div className="h-32 bg-cover bg-center" style={{ backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(0,0,0,0.4) 100%), url("https://lh3.googleusercontent.com/aida-public/AB6AXuC1u8RUwCOgD3wQIdFK_uxMPNcuYl8GCgPIQMXVFtkYetLAcJNwh3x_UNw5Tb-PWs1QxORwlL8UJPsbyvxDZVr7Bwpv-SDEmW1LDNBLNMwmF8kSdBGF5NMYugQrghJxtRWS-Rz7doCobbmE-Kas43EJdnOO54MKcyFv-DJf2Jom_qnNyTxRhv_eaHoD0COLWGl6_GA0LYsCFakuXLm3mivEW6LzXbKz2eK99gbQYnaN8L8fp1jIaaZGBuNEjqxtA7ZR7PhLMhz0VBU")' }} />
                <div className="p-5 flex flex-col flex-1 justify-between">
                  <div>
                    <h4 className="text-slate-900 dark:text-white font-bold text-lg mb-1">Gestión de Miembros</h4>
                    <p className="text-slate-500 dark:text-slate-400 text-sm">Registrar, editar y ver historial.</p>
                  </div>
                  <div className="mt-4 flex items-center text-primary font-medium text-sm">
                    <span className="group-hover:underline">Acceder </span>
                    <span className="material-symbols-outlined text-sm ml-1 transition-transform group-hover:translate-x-1" aria-hidden="true">arrow_forward</span>
                  </div>
                </div>
              </NavLink>
            </motion.div>
            <motion.div variants={variants} initial="hidden" animate="visible" whileTap="tap" whileHover="hover">
              <NavLink to="/certificates" className="group relative overflow-hidden rounded-xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark shadow-sm hover:shadow-md transition-shadow aspect-video md:aspect-4/3 lg:aspect-video flex flex-col">
                <div className="h-32 bg-cover bg-center" style={{ backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(0,0,0,0.4) 100%), url("https://lh3.googleusercontent.com/aida-public/AB6AXuBUfCD9CMk5RCKz696VDjVPCua24uWXlgi639NgD4rVNXnjucYXP2SiiLW_t3jma_blWdvosCMgP30a5BvtNTNIrVx1pfkdsuENxr44x1PUHpoPgqp_JdZfh-faFDTTH2gJ096zWlk_IaNtG8ftl9pJ0WDbhntHg1HNSDpX-lvOb6F4cwIL3Sa0HGDMaGr51nJMXDr-wTaz36Acm2igLQXg2-sHMG7cO4BEOIamBMS-KGZrCpm-gh3hczBVdFBmdWSwmCDQ2gu66gU")' }} />
                <div className="p-5 flex flex-col flex-1 justify-between">
                  <div>
                    <h4 className="text-slate-900 dark:text-white font-bold text-lg mb-1">Generar Diplomas</h4>
                    <p className="text-slate-500 dark:text-slate-400 text-sm">Crear certificados de aniversario.</p>
                  </div>
                  <div className="mt-4 flex items-center text-primary font-medium text-sm">
                    <span className="group-hover:underline">Crear Nuevo </span>
                    <span className="material-symbols-outlined text-sm ml-1 transition-transform group-hover:translate-x-1" aria-hidden="true">arrow_forward</span>
                  </div>
                </div>
              </NavLink>
            </motion.div>
            <motion.div variants={variants} initial="hidden" animate="visible" whileTap="tap" whileHover="hover">
              <NavLink to="/flyers" className="group relative overflow-hidden rounded-xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark shadow-sm hover:shadow-md transition-shadow aspect-video md:aspect-4/3 lg:aspect-video flex flex-col">
                <div className="h-32 bg-cover bg-center" style={{ backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(0,0,0,0.4) 100%), url("https://lh3.googleusercontent.com/aida-public/AB6AXuC6nEQguEnMNZEa71fNfwm_8GdTq2gi_0XkBxxkExPS7jb2usa1XZZZzJ4d9RtC-nGMx9___p2leYoCxZaW_bR_gXOSmU9TkOgtNEaPvZXK-KBW7IJshSoLJ2toQThb2dx16-OfZhxLx_zIi_tLEVcOmnOe7XWyGPmyx_Yklf9c5EH4k8yLrQRNqmHDVMEKKdZAfTKjYEA68yKMFrtwFOJy910sMbWu6zAmJvLY9IghM2qYAZc2wiL1ECxL8wqOSNx0GABhKIkNzRI")' }} />
                <div className="p-5 flex flex-col flex-1 justify-between">
                  <div>
                    <h4 className="text-slate-900 dark:text-white font-bold text-lg mb-1">Volantes Mensuales</h4>
                    <p className="text-slate-500 dark:text-slate-400 text-sm">Diseñar avisos para juntas.</p>
                  </div>
                  <div className="mt-4 flex items-center text-primary font-medium text-sm">
                    <span className="group-hover:underline">Diseñar </span>
                    <span className="material-symbols-outlined text-sm ml-1 transition-transform group-hover:translate-x-1" aria-hidden="true">arrow_forward</span>
                  </div>
                </div>
              </NavLink>
            </motion.div>
          </div>
        </motion.div>

        {/* Table */}
        <motion.div
          className="flex flex-col gap-4"
          variants={variants}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-slate-900 dark:text-white text-xl font-bold tracking-tight">Próximos Aniversarios</h3>
            <NavLink to="/members" state={membersNavigationState} className="text-sm font-medium text-primary hover:text-primary-dark hover:underline">Ver calendario completo</NavLink>
          </div>
          <div className="overflow-hidden rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-500 dark:text-slate-400">
                <thead className="bg-slate-50 dark:bg-slate-800 text-xs uppercase text-slate-700 dark:text-slate-300">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Miembro</th>
                    <th className="px-6 py-4 font-semibold">Fecha</th>
                    <th className="px-6 py-4 font-semibold">Tiempo</th>
                    <th className="px-6 py-4 font-semibold text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light dark:divide-border-dark">
                  {anniversariesThisMonth.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center italic text-slate-400">
                        No hay aniversarios registrados para este mes.
                      </td>
                    </tr>
                  ) : (
                    anniversariesThisMonth.map(m => (
                      <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center size-8 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs">
                              {m.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                            </div>
                            <span className="truncate">{m.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {formatDate(m.sobrietyDate)}
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center rounded-md bg-amber-50 dark:bg-amber-900/30 px-2 py-1 text-xs font-medium text-amber-700 dark:text-amber-400 ring-1 ring-inset ring-amber-600/20">
                            {getYearsText(m.sobrietyDate)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handleGenerateCertificate(m.id)}
                            className="text-primary hover:text-primary-dark font-medium text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded"
                          >
                            Generar Diploma
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </>
  );
};

export default Dashboard;