import { Routes, Route } from 'react-router-dom';
import { useIsomorphicLayoutEffect } from 'usehooks-ts';

import { AppProviders } from '@/components/AppProviders';
import { Layout } from '@/components/Layout';
import { updateDarkModeClass, useDarkMode } from '@/hooks/useDarkMode';
import { updateColorProperties, useThemeColor } from '@/hooks/useThemeColor';
import Certificates from '@/pages/Certificates';
import Dashboard from '@/pages/Dashboard';
import Flyers from '@/pages/Flyers';
import Members from '@/pages/Members';
import Settings from '@/pages/Settings';
import Templates from '@/pages/Templates';

import 'material-symbols/outlined.css';

const App: React.FC = () => {
  const { isDarkMode } = useDarkMode()
  const { themeColor } = useThemeColor()

  useIsomorphicLayoutEffect(() => {
    updateColorProperties(themeColor)
    updateDarkModeClass(isDarkMode)
  }, [])

  return (
    <AppProviders>
      <Routes >
        <Route element={<Layout />}>
          <Route index path='*' element={<Dashboard />} />
          <Route path="/members" element={<Members />} />
          <Route path="/certificates" element={<Certificates />} />
          <Route path="/flyers" element={<Flyers />} />
          <Route path="/templates" element={<Templates />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </AppProviders>
  );
};

export default App;