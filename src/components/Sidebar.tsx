import clsx from 'clsx';
import { motion, type Variants } from 'motion/react';
import { NavLink, useLocation } from 'react-router-dom';
import { useState } from 'react';

type NavItemProps = {
  to: string
  icon: string
  label: string
  getLinkClass: (path: string) => string
  textVariants: Variants
  isHovered: boolean
}

const NavItem: React.FC<NavItemProps> = ({ to, icon, label, getLinkClass, textVariants }) => (
  <NavLink to={to} className={() => getLinkClass(to)}>
    <span className="material-symbols-outlined shrink-0">{icon}</span>
    <motion.p variants={textVariants} className="text-sm font-medium">
      {label}
    </motion.p>
  </NavLink>
);

export const Sidebar: React.FC = () => {
  const location = useLocation();
  const [isHovered, setIsHovered] = useState(false);

  const sidebarVariants = {
    collapsed: { width: "5rem" },
    expanded: { width: "20rem" }
  };

  const textVariants = {
    collapsed: { opacity: 0, width: 0, display: "none" },
    expanded: {
      opacity: 1,
      width: "auto",
      display: "block",
      transition: { duration: 0.3, delay: 0.1 }
    }
  };

  const getLinkClass = (path: string) => {
    const baseClass = "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all whitespace-nowrap overflow-hidden";
    const isActive = location.pathname === path;
    return isActive
      ? `${baseClass} bg-primary/10 text-primary`
      : `${baseClass} text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white`;
  };

  return (
    <motion.aside
      id="aside_bar"
      initial="collapsed"
      animate={(isHovered) ? "expanded" : "collapsed"}
      variants={sidebarVariants}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={clsx(
        "bg-surface-light dark:bg-surface-dark border-r border-border-light",
        "dark:border-border-dark flex-col shrink-0 hidden md:flex h-screen sticky top-0 z-20"
      )}
    >
      <div className="p-4 pb-2 flex flex-col h-full">
        {/* Header del Sidebar */}
        <div className="flex items-center gap-3 mb-8 overflow-hidden whitespace-nowrap">
          <div className="bg-primary/10 flex items-center justify-center rounded-xl min-w-10 size-10 text-primary shrink-0">
            <span className="material-symbols-outlined">diversity_3</span>
          </div>

          <motion.div variants={textVariants} className="flex flex-col">
            <h1 className="text-slate-900 dark:text-white text-lg font-bold leading-tight truncate">
              Gestión de Aniversarios
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-xs font-medium truncate">
              Panel de Servicios
            </p>
          </motion.div>
        </div>

        <nav className="flex flex-col gap-2 flex-1">
          <NavItem to="/" icon="dashboard" label="Panel de Control" isHovered={isHovered} getLinkClass={getLinkClass} textVariants={textVariants} />
          <NavItem to="/members" icon="group" label="Gestión de Miembros" isHovered={isHovered} getLinkClass={getLinkClass} textVariants={textVariants} />
          <NavItem to="/certificates" icon="workspace_premium" label="Generar Diplomas" isHovered={isHovered} getLinkClass={getLinkClass} textVariants={textVariants} />
          <NavItem to="/flyers" icon="campaign" label="Volantes Mensuales" isHovered={isHovered} getLinkClass={getLinkClass} textVariants={textVariants} />

          <div className="h-px w-full bg-border-light dark:bg-border-dark my-2 shrink-0"></div>

          <NavItem to="/templates" icon="dashboard_customize" label="Plantillas" isHovered={isHovered} getLinkClass={getLinkClass} textVariants={textVariants} />
          <NavItem to="/settings" icon="settings" label="Configuración" isHovered={isHovered} getLinkClass={getLinkClass} textVariants={textVariants} />
        </nav>
      </div>
    </motion.aside>
  );
};
