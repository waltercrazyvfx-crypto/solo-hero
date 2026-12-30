import React, { lazy, Suspense, useEffect } from 'react';
import { Crown, LayoutDashboard, Swords, Users } from 'lucide-react';
import { Redirect, Route, Router as WouterRouter, Switch, useLocation } from 'wouter';
import { useBrowserLocation } from 'wouter/use-browser-location';
import { useHashLocation } from 'wouter/use-hash-location';
import ErrorBoundary from './components/ErrorBoundary';
import { PlayerProvider, usePlayer } from './game/player-provider';
import { useTheme } from './game/ui';
import { FailureOverlay } from './game/failure-overlay';
import Home from './pages/Home';
import Onboarding from './pages/Onboarding';
import Ceremony from './pages/Ceremony';
import { COLORS } from '@shared/game/heroes';

const Training = lazy(() => import('./pages/Training'));
const Boss = lazy(() => import('./pages/Boss'));
const Team = lazy(() => import('./pages/Team'));
const Profile = lazy(() => import('./pages/Profile'));
const Tutorial = lazy(() => import('./pages/Tutorial'));

const TAB_ROUTES = ['/', '/training', '/boss', '/team'];

// When the single-file build is opened straight from disk (file://), the browser
// blocks history.pushState from changing the path, so fall back to hash routing.
const useAppLocation = typeof window !== 'undefined' && window.location.protocol === 'file:' ? useHashLocation : useBrowserLocation;

const TITLES: Record<string, string> = {
  '/': '獨自成英雄 · 主基地',
  '/training': '今日訓練契約 · 獨自成英雄',
  '/boss': '每月 BOSS · 獨自成英雄',
  '/team': '契約隊伍 · 獨自成英雄',
  '/profile': '英雄終端 · 獨自成英雄',
};

function BootScreen() {
  return (
    <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: COLORS.background }}>
      <div className="sh-pulse" style={{ fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 10, letterSpacing: 4, color: '#72E6FF' }}>
        SYNCING PLAYER DATA…
      </div>
    </div>
  );
}

function TabBar() {
  const theme = useTheme();
  const [location, navigate] = useLocation();
  const tabs = [
    { path: '/', label: '主基地', Icon: LayoutDashboard },
    { path: '/training', label: '訓練', Icon: Swords },
    { path: '/boss', label: 'BOSS', Icon: Crown },
    { path: '/team', label: '隊伍', Icon: Users },
  ];
  return (
    <nav className="sh-tabbar" style={{ borderColor: `${theme.primary}3D` }} role="tablist" aria-label="遊戲導航">
      {tabs.map(({ path, label, Icon }) => {
        const active = location === path;
        return (
          <a
            key={path}
            href={path}
            className="sh-tab"
            role="tab"
            aria-selected={active}
            aria-label={label}
            style={{ color: active ? theme.primary : COLORS.muted }}
            onClick={(e) => { e.preventDefault(); navigate(path); if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(8); }}
          >
            <span className="sh-tab-icon" style={active ? { backgroundColor: `${theme.primary}16`, borderColor: `${theme.primary}50` } : undefined}>
              <Icon size={21} strokeWidth={1.75} />
              {active && <span style={{ position: 'absolute', bottom: -3, width: 3, height: 3, borderRadius: 2, backgroundColor: theme.primary }} />}
            </span>
            <span className="sh-tab-label">{label}</span>
          </a>
        );
      })}
    </nav>
  );
}

function Router() {
  const { state, loading } = usePlayer();
  const [location] = useLocation();

  useEffect(() => {
    document.title = TITLES[location] ?? (location.startsWith('/tutorial') ? '動作圖鑑 · 獨自成英雄' : '獨自成英雄');
  }, [location]);

  if (loading) return <BootScreen />;
  const gated = (node: React.ReactNode) => (state.onboarded ? node : <Redirect to="/" />);

  return (
    <>
      <Suspense fallback={<BootScreen />}>
        <Switch>
          <Route path="/">
            {state.onboarded ? <Home /> : <Onboarding />}
          </Route>
          <Route path="/ceremony" component={Ceremony} />
          <Route path="/training">{gated(<Training />)}</Route>
          <Route path="/boss">{gated(<Boss />)}</Route>
          <Route path="/team">{gated(<Team />)}</Route>
          <Route path="/profile">{gated(<Profile />)}</Route>
          <Route path="/tutorial/:id" component={Tutorial} />
          <Route component={Home} />
        </Switch>
      </Suspense>
      {state.onboarded && TAB_ROUTES.includes(location) && <TabBar />}
      <FailureOverlay />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <WouterRouter hook={useAppLocation}>
        <PlayerProvider>
          <div className="sh-app">
            <Router />
          </div>
        </PlayerProvider>
      </WouterRouter>
    </ErrorBoundary>
  );
}
