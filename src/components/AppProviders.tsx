import { MotionConfig } from 'motion/react';
import { HashRouter } from 'react-router-dom';

import ModalProvider from '@/components/ui/overlay/Modal';
import { TooltipProvider } from '@/components/ui/overlay/Tooltip';
import ToastProvider from '@/components/UI/Toast';
import { DBProvider } from '@/db/DBProvider';

export type FCWithChildren = React.FC<{ children: React.ReactNode }>

const PROVIDERS: FCWithChildren[] = [
  HashRouter,
  DBProvider,
  ToastProvider,
  ModalProvider,
  TooltipProvider,
  ({ children }) => MotionConfig({ reducedMotion: 'user', children })
] as const

const composeProviders = (providers: FCWithChildren[]) =>
  providers.reduce(
    (Accumulated, Current) =>
      ({ children }) =>
      (
        <Accumulated>
          <Current>{children}</Current>
        </Accumulated>
      )
  );

const ComposedProviders = composeProviders(PROVIDERS);

export const AppProviders: FCWithChildren = ({ children }) => {
  return <ComposedProviders>{children}</ComposedProviders>;
};