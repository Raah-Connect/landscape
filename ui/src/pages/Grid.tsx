import Dock from './Dock';
import Wallpaper from './Wallpaper';
import './desktop.css';
import React, { FunctionComponent, useEffect } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { ErrorAlert } from '../components/ErrorAlert';
import { MenuState, Nav } from '../nav/Nav';
import useKilnState from '../state/kiln';
import { RemoveApp } from '../tiles/RemoveApp';
import { SuspendApp } from '../tiles/SuspendApp';
import { TileGrid } from '../tiles/TileGrid';
import { TileInfo } from '../tiles/TileInfo';

export const Grid: FunctionComponent = () => {
  const [appsOpen, setAppsOpen] = React.useState(false);
  const navigate = useNavigate();
  const { menu } = useParams<{ menu: MenuState }>();

  useEffect(() => {
    if (menu) setAppsOpen(menu === 'app' || menu === 'upgrading');
  }, [menu]);

  useEffect(() => {
    // TOOD: rework
    // Heuristically detect reload completion and redirect
    async function attempt(count = 0) {
      if (count > 5) {
        window.location.reload();
      }
      const start = performance.now();
      await useKilnState.getState().fetchPikes();
      await useKilnState.getState().fetchPikes();
      if (performance.now() - start > 5000) {
        attempt(count + 1);
      } else {
        navigate('/');
      }
    }
    if (menu === 'upgrading') {
      attempt();
    }
  }, [menu]);

  return (
    <div className="landscape-desktop">
      <Wallpaper />
      <header className="desktop-header">
        <Nav />
      </header>
      <Dock
        open={appsOpen}
        toggle={() => setAppsOpen(!appsOpen)}
        upgrading={menu === 'upgrading'}
      />
      <main>
        <section id="desktop-apps" aria-label="Apps" hidden={!appsOpen}>
          {appsOpen && <TileGrid menu={menu} />}
        </section>
        <ErrorBoundary
          FallbackComponent={ErrorAlert}
          onReset={() => navigate('/')}
        >
          <Routes>
            <Route path="app/:desk" element={<TileInfo />} />
            <Route path="app/:desk/suspend" element={<SuspendApp />} />
            <Route path="app/:desk/remove" element={<RemoveApp />} />
          </Routes>
        </ErrorBoundary>
      </main>
    </div>
  );
};
