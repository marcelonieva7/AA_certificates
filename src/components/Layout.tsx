import { NavLink, useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';

import { Sidebar } from '@/components/Sidebar';
import { SetUp } from './SetUp';

const MobileHeader: React.FC = () => (
  <div className="md:hidden flex items-center justify-between p-4 bg-white dark:bg-surface-dark border-b border-border-light">
    <div className="flex items-center gap-2 text-primary font-bold">
      <span className="material-symbols-outlined">diversity_3</span>
    </div>
    <div className="flex gap-4">
      <NavLink to="/" className="text-slate-600"><span className="material-symbols-outlined">dashboard</span></NavLink>
      <NavLink to="/members" className="text-slate-600"><span className="material-symbols-outlined">group</span></NavLink>
      <NavLink to="/settings" className="text-slate-600"><span className="material-symbols-outlined">settings</span></NavLink>
    </div>
  </div>
)

export const Layout: React.FC = () => {
  const location = useLocation();
  const element = useOutlet();

  return (
    <div className="flex h-screen w-full overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col h-full overflow-y-auto bg-background-light dark:bg-background-dark relative view-transition-root">
        <MobileHeader />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            className="flex-1 overflow-y-auto h-full w-full"
            initial={{ opacity: 0, x: 20, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -20, scale: 0.98 }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 35,
              mass: 0.8,
            }}
          >
            {element}
          </motion.div>
        </AnimatePresence>
      </main>
      <SetUp />
    </div>
  );
};