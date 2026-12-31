import React, { lazy, Suspense, useEffect } from 'react';
import { Crown, LayoutDashboard, Swords, Users } from 'lucide-react';
import { Redirect, Route, Router as WouterRouter, Switch, useLocation } from 'wouter';
import { useBrowserLocation } from 'wouter/use-browser-location';
import { useHashLocation } from 'wouter/use-hash-location';
import ErrorBoundary from './components/ErrorBoundary';
import { PlayerProvider, usePlayer } from './game/player-provider';
import { AMBER, useTheme } from './game/ui';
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

// The single-file build uses hash routing both from disk and from /standalone.html.
// This keeps its navigation inside the one HTML document instead of asking the
// server for /team, /boss, etc. and accidentally loading the normal app shell.
const useAppLocation = typeof window !== 'undefined' &&
  (window.location.protocol === 'file:' || window.location.pathname.endsWith('/standalone.html') || window.location.pathname.endsWith('/solohero-standalone.html'))
  ? useHashLocation
  : useBrowserLocation;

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
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <div className="sh-hazard" style={{ width: 120, ['--sh-amber' as string]: AMBER }} />
        <div className="sh-pulse sh-mono" style={{ fontSize: 10, letterSpacing: 4, color: '#7AF5FF' }}>
          SYNCING PLAYER DATA…
        </div>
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
    <nav className="sh-tabbar" style={{ borderColor: `${theme.primary}55`, ['--tab-accent' as string]: theme.primary }} role="tablist" aria-label="遊戲導航">
      {tabs.map(({ path, label, Icon }, index) => {
        const active = location === path;
        return (
          <a
            key={path}
            href={path}
            className="sh-tab"
            role="tab"
            aria-selected={active}
            aria-label={label}
            style={{ color: active ? theme.primary : '#7d7d8a' }}
            onClick={(e) => { e.preventDefault(); navigate(path); if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(8); }}
          >
            {active && <span className="sh-tab-active-bar" />}
            <span className="sh-tab-idx" style={{ color: active ? theme.primary : undefined }}>{String(index + 1).padStart(2, '0')}</span>
            <span className="sh-tab-icon" style={active ? { backgroundColor: `${theme.primary}18`, borderColor: `${theme.primary}66` } : undefined}>
              <Icon size={20} strokeWidth={active ? 2 : 1.6} />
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
      <div className="sh-route-stage" key={location} data-route={location}>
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
      </div>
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
