import { createElement, type ReactElement } from 'react';
import { renderToString } from 'react-dom/server';
import { Route, Router } from 'wouter';
import { describe, expect, it } from 'vitest';
import { PlayerProvider } from '../client/src/game/player-provider';
import Home from '../client/src/pages/Home';
import Onboarding from '../client/src/pages/Onboarding';
import Ceremony from '../client/src/pages/Ceremony';
import Training from '../client/src/pages/Training';
import Boss from '../client/src/pages/Boss';
import Profile from '../client/src/pages/Profile';
import Tutorial from '../client/src/pages/Tutorial';
import type { GameState, PlayerProfile } from '../shared/game/types';

const profile: PlayerProfile = { age: 30, heightCm: 172, weightKg: 70, gender: 'undisclosed', experience: 'beginner', daysPerWeek: 3, minutes: 25, equipment: 'dumbbell', injuries: [], focus: 'lean', safetyAccepted: true };
const onboarded: Partial<GameState> = {
  onboarded: true, profile, playerName: '測試英雄', heroId: 'saitama', totalExp: 260, sp: 6, streak: 3, bestStreak: 5,
  discipline: 96, attributes: { power: 2, agility: 1, vitality: 2 }, guestId: 'render-test-guest-0001',
};
const prepared: Partial<GameState> = { onboarded: false, profile, playerName: '測試英雄', heroId: 'wonder-woman' };

function render(node: ReactElement, initial?: Partial<GameState>, ssrPath = '/') {
  return renderToString(
    createElement(Router, { ssrPath, children: createElement(PlayerProvider, { initialState: initial, children: node }) }),
  );
}

describe('game screens render on the web', () => {
  it('renders the vertical awakening question for new guests', () => {
    const html = render(createElement(Onboarding));
    expect(html).toContain('A QUESTION BEFORE AWAKENING');
    expect(html).toContain('font-size:37px'); // vertical stacked question characters
    expect(html).toContain('是 · 覺醒');
  });

  it('renders the home base with the hero stage and today quest', () => {
    const html = render(createElement(Home), onboarded);
    expect(html).toContain('一拳超人型');
    expect(html).toContain('saitama_4ca7b862.webp');
    expect(html).toContain('成為自己的英雄');
  });

  it('renders the training contract checklist and safety notes', () => {
    const html = render(createElement(Training), onboarded);
    expect(html).toContain('訓練契約');
    expect(html).toContain('紀律 HP');
    expect(html).toContain('REST · 組間');
    expect(html).toContain('完成此回合');
    expect(html).toContain('MISSION');
  });

  it('renders the monthly boss with SP upgrades', () => {
    const html = render(createElement(Boss), onboarded);
    expect(html).toContain('英雄進化');
    expect(html).toContain('BOSS HP');
    expect(html).toContain('boss-idle-reference.webp');
    expect(html).toContain('<canvas');
    expect(html).toContain('aria-label="BOSS 角色動畫"');
    expect(html).toContain('RIG // ');
    expect(html).toContain('IDLE');
    expect(html).not.toContain('sh-boss-art');
    expect(html).not.toContain('background-position');
    expect(html).toContain('data-state="idle"');
  });

  it('renders the ceremony hold-to-seal ring and hero oath', () => {
    const html = render(createElement(Ceremony), prepared);
    expect(html).toContain('神力女超人型');
    expect(html).toContain('長按光環 1.5 秒');
  });

  it('renders the player terminal and tutorial codex', () => {
    const terminal = render(createElement(Profile), onboarded);
    expect(terminal).toContain('PLAYER TERMINAL');
    expect(terminal).toContain('英雄終端');
    expect(terminal).toContain('saitama_4ca7b862.webp');
    expect(terminal).toContain('PRESENTATION · 暫不透露');
    const codex = renderToString(
      createElement(Router, {
        ssrPath: '/tutorial/pushup',
        children: createElement(PlayerProvider, {
          children: createElement(Route, { path: '/tutorial/:id', component: Tutorial }),
        }),
      }),
    );
    expect(codex).toContain('斜面／地面俯臥撐');
    expect(codex).toContain('分解動作');
  });
});
