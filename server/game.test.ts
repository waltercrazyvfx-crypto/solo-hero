import { describe, expect, it } from 'vitest';
import { awardCheckin, claimBossAttack, createGameState, dayKey, estimateRewards, failMission, generateMission, getBossAttackPower, getLevel, getMonthlyBoss, hasPendingMissedDay, maxDiscipline, previousDay, simulateFailure, upgradeAttribute, upgradeCost } from '@shared/game/engine';
import type { GameState, PlayerProfile } from '@shared/game/types';

const profile: PlayerProfile = { age: 28, heightCm: 170, weightKg: 65, gender: 'undisclosed', experience: 'beginner', daysPerWeek: 3, minutes: 25, equipment: 'none', injuries: [], focus: 'athletic', safetyAccepted: true };
function ready(day = dayKey()): GameState {
  const state = { ...createGameState(), profile, onboarded: true, taskDay: day, lastCheckinDay: null, hydrated: true };
  const mission = generateMission(profile, state.heroId, day);
  return { ...state, completedIds: mission.actions.map((action) => action.id) };
}
describe('hero daily fitness contract', () => {
  it('generates a duration and equipment-aware plan with warm-up and cool-down', () => {
    const short = generateMission({ ...profile, minutes: 15 }, 'saitama');
    const long = generateMission({ ...profile, minutes: 40, equipment: 'gym' }, 'saitama');
    expect(short.actions.length).toBeLessThan(long.actions.length);
    expect(short.actions[0].warmup).toBe(true);
    expect(short.actions.at(-1)?.cooldown).toBe(true);
    expect(long.actions.some((action) => action.tutorialId === 'row')).toBe(true);
    for (const focus of ['strong', 'lean', 'athletic'] as const) {
      const mission = generateMission({ ...profile, focus }, 'wonder-woman');
      expect(new Set(mission.actions.map((action) => action.id)).size).toBe(mission.actions.length);
    }
  });
  it('replaces high-load exercises for each injury and never requires equipment for no-equipment players', () => {
    for (const injury of ['knee', 'shoulder', 'back', 'wrist'] as const) {
      const mission = generateMission({ ...profile, injuries: [injury] }, 'wonder-woman');
      expect(mission.actions.some((action) => action.tutorialId === 'shoulder')).toBe(false);
      expect(mission.actions.some((action) => action.tutorialId === 'row')).toBe(false);
    }
    const mission = generateMission({ ...profile, injuries: ['back'] }, 'wonder-woman');
    expect(mission.actions.some((action) => action.tutorialId === 'squat' || action.tutorialId === 'hinge' || action.tutorialId === 'row')).toBe(false);
  });
  it('awards exactly one reward only when all exercises are completed', () => {
    const pending = ready();
    const incomplete = { ...pending, completedIds: pending.completedIds.slice(0, -1) };
    expect(awardCheckin(incomplete)).toEqual(incomplete);
    const result = awardCheckin(pending);
    expect(result.checkins[pending.taskDay].kind).toBe('success');
    expect(result.totalExp).toBeGreaterThan(100);
    expect(result.streak).toBe(1);
    expect(result.sp).toBe(4);
    expect(result.discipline).toBe(102);
    expect(awardCheckin(result)).toEqual(result);
  });
  it('adds the 20 percent team bonus only for two or more members', () => {
    const solo = estimateRewards(profile, 1);
    const team = estimateRewards(profile, 2);
    expect(team.team).toBe(20);
    expect(team.total).toBe(Math.round(solo.total * 1.2));
    const result = awardCheckin({ ...ready(), guildMembers: 2 });
    expect(result.checkins[result.taskDay].teamBonus).toBe(20);
    expect(result.totalExp).toBe(team.total);
  });
  it('increments consecutive streak and adds a seventh-day bonus SP', () => {
    const state: GameState = { ...ready(previousDay(dayKey())), streak: 6, lastCheckinDay: previousDay(previousDay(dayKey())) };
    const result = awardCheckin(state, state.taskDay);
    expect(result.streak).toBe(7);
    expect(result.sp).toBe(5);
    expect(result.bestStreak).toBe(7);
  });
  it('simulates failure with EXP, discipline and streak loss, but awards no second failure', () => {
    const state = { ...ready(), totalExp: 260, streak: 9, discipline: 80 };
    const failed = failMission(state);
    expect(failed.totalExp).toBe(240);
    expect(failed.streak).toBe(0);
    expect(failed.discipline).toBe(65);
    expect(failed.failures[state.taskDay].expDelta).toBe(-20);
    expect(failMission(failed)).toEqual(failed);
    expect(failed.discipline).toBeGreaterThan(0);
  });
  it('tests failure after a successful check-in without revoking today\'s earned reward', () => {
    const rewarded = { ...awardCheckin(ready()), totalExp: 140, discipline: 102 };
    const failed = simulateFailure(rewarded);
    expect(failed.checkins[rewarded.taskDay]).toEqual(rewarded.checkins[rewarded.taskDay]);
    expect(failed.totalExp).toBe(120);
    expect(failed.streak).toBe(0);
    expect(failed.discipline).toBe(87);
    expect(failed.failures[previousDay(rewarded.taskDay)].expDelta).toBe(-20);
    expect(simulateFailure(failed)).toEqual(failed);
  });
  it('detects a missed day, settles it and allows a fresh check-in the next day', () => {
    const yesterday = previousDay(dayKey());
    let state: GameState = { ...ready(), streak: 4, lastCheckinDay: previousDay(yesterday) };
    expect(hasPendingMissedDay(state)).toBe(true);
    state = failMission(state, yesterday, '昨日契約中斷');
    expect(hasPendingMissedDay(state)).toBe(false);
    const result = awardCheckin({ ...state, completedIds: ready().completedIds });
    expect(result.checkins[dayKey()].kind).toBe('success');
    expect(result.streak).toBe(1);
  });
  it('consumes SP for attribute upgrades and improves attack; rejects insufficient points', () => {
    const state = { ...ready(), sp: 1 };
    expect(upgradeAttribute(state, 'power')).toEqual(state);
    const cost = upgradeCost(1);
    const upgraded = upgradeAttribute({ ...state, sp: cost }, 'power');
    expect(upgraded.sp).toBe(0);
    expect(upgraded.attributes.power).toBe(2);
    expect(getBossAttackPower(upgraded)).toBe(getBossAttackPower(state) + 3);
    const vital = upgradeAttribute({ ...state, sp: cost }, 'vitality');
    expect(vital.discipline).toBe(state.discipline);
    expect(getLevel(vital.totalExp).level).toBe(1);
    expect(maxDiscipline(1, vital.attributes.vitality)).toBe(state.discipline + 3);
  });
  it('claims a boss attack once per successful day, never for a failure', () => {
    const rewarded = awardCheckin(ready());
    const attack = claimBossAttack(rewarded);
    const month = rewarded.taskDay.slice(0, 7);
    expect(attack.bossDamage[month]).toBe(getBossAttackPower(rewarded));
    expect(attack.bossClaimed[rewarded.taskDay]).toBe(true);
    expect(claimBossAttack(attack)).toEqual(attack);
    const failed = failMission(ready());
    expect(claimBossAttack(failed).bossDamage[month] ?? 0).toBe(0);
  });
  it('generates deterministic monthly boss variants', () => {
    const a = getMonthlyBoss('2026-12-02');
    const b = getMonthlyBoss('2027-01-02');
    expect(a.month).toBe('2026-12');
    expect(a.name).not.toBe(b.name);
    expect(getMonthlyBoss('2027-12-02').maxHp).toBe(a.maxHp);
    expect(getMonthlyBoss('2026-12-02')).toEqual(a);
  });
  it('uses local calendar days and levels with increasing thresholds', () => {
    expect(dayKey(new Date(2026, 11, 28, 23, 59))).toBe('2026-12-28');
    expect(previousDay('2026-03-01')).toBe('2026-02-28');
    expect(previousDay('2024-03-01')).toBe('2024-02-29');
    expect(getLevel(0)).toEqual({ level: 1, xp: 0, next: 100 });
    expect(getLevel(300).level).toBe(3);
  });
});
