import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { claimBossAttack, awardCheckin, createGameState, dayKey, failMission, generateMission, getLevel, getMonthlyBoss, hasPendingMissedDay, previousDay, simulateFailure, upgradeAttribute } from '@shared/game/engine';
import type { GameState, HeroId, PlayerProfile } from '@shared/game/types';
import { DEFAULT_HERO_ID, isHeroId } from '@shared/game/heroes';

const STORAGE_KEY = 'solohero-player-v1';

interface PlayerContextValue {
  state: GameState;
  loading: boolean;
  mission: ReturnType<typeof generateMission> | null;
  level: ReturnType<typeof getLevel>;
  boss: ReturnType<typeof getMonthlyBoss>;
  pendingMissed: boolean;
  toggleAction: (id: string) => void;
  addSet: (id: string) => void;
  undoSet: (id: string) => void;
  completeWholeAction: (id: string) => void;
  checkIn: () => void;
  failToday: () => void;
  settleMissed: () => void;
  prepareContract: (profile: PlayerProfile, heroId: HeroId, name: string) => void;
  completeOnboarding: () => void;
  setTeam: (team: { guildId: string | null; guildCode: string | null; guildName: string | null; members: number }) => void;
  updateName: (name: string) => void;
  resetAll: () => void;
  syncDay: () => void;
  claimBoss: () => void;
  upgradeStat: (key: keyof GameState['attributes']) => void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

function readStore(): string | null {
  try { return typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY) : null; } catch { return null; }
}
function writeStore(value: string) {
  try { window.localStorage.setItem(STORAGE_KEY, value); } catch { /* private mode: keep playing in memory */ }
}

export function PlayerProvider({ children, initialState }: { children: React.ReactNode; initialState?: Partial<GameState> }) {
  const [state, setState] = useState<GameState>(() => (initialState
    ? { ...createGameState(), ...initialState, attributes: { ...createGameState().attributes, ...initialState.attributes }, hydrated: true }
    : createGameState()));
  const [loading, setLoading] = useState(!initialState);

  const syncDay = useCallback(() => {
    const today = dayKey();
    setState((prev) => (prev.taskDay === today ? prev : { ...prev, taskDay: today, completedIds: [], setsDone: {} }));
  }, []);

  useEffect(() => {
    if (initialState) return;
    let active = true;
    const raw = readStore();
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as Partial<GameState>;
        const base = createGameState();
        const merged = { ...base, ...parsed, attributes: { ...base.attributes, ...parsed.attributes }, hydrated: true };
        if (merged.taskDay !== dayKey()) { merged.taskDay = dayKey(); merged.completedIds = []; merged.setsDone = {}; }
        if (!merged.setsDone || typeof merged.setsDone !== 'object') merged.setsDone = {};
        if (!isHeroId(merged.heroId)) merged.heroId = DEFAULT_HERO_ID;
        if (active) setState(merged);
      } catch {
        // Corrupted save: start a fresh guest rather than blocking play.
      }
    }
    setLoading(false);
    const onVisible = () => { if (document.visibilityState === 'visible') syncDay(); };
    document.addEventListener('visibilitychange', onVisible);
    const interval = window.setInterval(syncDay, 60_000);
    return () => { active = false; document.removeEventListener('visibilitychange', onVisible); window.clearInterval(interval); };
  }, [syncDay, initialState]);

  useEffect(() => {
    if (!loading) writeStore(JSON.stringify(state));
  }, [state, loading]);

  const mission = useMemo(() => (state.profile ? generateMission(state.profile, state.heroId, state.taskDay) : null), [state.profile, state.heroId, state.taskDay]);
  const level = getLevel(state.totalExp);
  const boss = getMonthlyBoss(state.taskDay);
  const pendingMissed = hasPendingMissedDay(state, state.taskDay);

  const setTarget = useCallback((id: string) => mission?.actions.find((a) => a.id === id)?.sets ?? 1, [mission]);

  const value: PlayerContextValue = {
    state, loading, mission, level, boss, pendingMissed, syncDay,
    addSet: (id) => {
      const target = setTarget(id);
      setState((prev) => {
        const done = Math.min(target, (prev.setsDone[id] ?? 0) + 1);
        const completedIds = done >= target && !prev.completedIds.includes(id) ? [...prev.completedIds, id] : prev.completedIds;
        return { ...prev, completedIds, setsDone: { ...prev.setsDone, [id]: done } };
      });
    },
    undoSet: (id) => setState((prev) => ({ ...prev, setsDone: { ...prev.setsDone, [id]: Math.max(0, (prev.setsDone[id] ?? 0) - 1) }, completedIds: prev.completedIds.filter((x) => x !== id) })),
    completeWholeAction: (id) => {
      const target = setTarget(id);
      setState((prev) => ({ ...prev, setsDone: { ...prev.setsDone, [id]: target }, completedIds: prev.completedIds.includes(id) ? prev.completedIds : [...prev.completedIds, id] }));
    },
    toggleAction: (id) => setState((prev) => ({ ...prev, completedIds: prev.completedIds.includes(id) ? prev.completedIds.filter((item) => item !== id) : [...prev.completedIds, id] })),
    checkIn: () => setState((prev) => awardCheckin(prev, prev.taskDay)),
    failToday: () => setState(simulateFailure),
    settleMissed: () => setState((prev) => (hasPendingMissedDay(prev, prev.taskDay) ? failMission(prev, previousDay(prev.taskDay), '昨日契約中斷') : prev)),
    prepareContract: (profile, heroId, name) => setState((prev) => ({ ...prev, profile, heroId, playerName: name.trim().slice(0, 20) || '無名英雄', onboarded: false, completedIds: [], setsDone: {}, taskDay: dayKey() })),
    completeOnboarding: () => setState((prev) => ({ ...prev, onboarded: true, createdAt: new Date().toISOString() })),
    setTeam: (team) => setState((prev) => ({ ...prev, guildId: team.guildId, guildCode: team.guildCode, guildName: team.guildName, guildMembers: team.members })),
    updateName: (name) => setState((prev) => ({ ...prev, playerName: name.trim().slice(0, 20) || '無名英雄' })),
    resetAll: () => setState((prev) => ({ ...createGameState(), guestId: prev.guestId, guildId: prev.guildId, guildCode: prev.guildCode, guildName: prev.guildName, guildMembers: prev.guildMembers, hydrated: true })),
    claimBoss: () => setState((prev) => claimBossAttack(prev)),
    upgradeStat: (key) => setState((prev) => upgradeAttribute(prev, key)),
  };
  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) throw new Error('usePlayer must be inside PlayerProvider');
  return context;
}
