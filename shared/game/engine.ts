import { HERO_MAP, getHero } from './heroes';
import type { GameState, HeroId, Mission, PlayerProfile, TrainingAction } from './types';

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
export function dayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
export function previousDay(key: string): string {
  const date = new Date(`${key}T12:00:00`);
  date.setDate(date.getDate() - 1);
  return dayKey(date);
}
export function daysBetween(from: string, to: string): number {
  const a = new Date(`${from}T12:00:00`).getTime();
  const b = new Date(`${to}T12:00:00`).getTime();
  return Math.round((b - a) / 86400000);
}
export function createGuestId(): string {
  const cryptoApi = globalThis.crypto as { randomUUID?: () => string } | undefined;
  return cryptoApi?.randomUUID?.() ?? `guest-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}
export function createGameState(): GameState {
  return {
    version: 1, hydrated: false, onboarded: false, playerName: '無名英雄', heroId: 'saitama', profile: null,
    createdAt: new Date().toISOString(), totalExp: 0, discipline: 100, sp: 0, streak: 0, bestStreak: 0,
    attributes: { power: 1, agility: 1, vitality: 1 }, taskDay: dayKey(), completedIds: [], setsDone: {}, checkins: {}, failures: {},
    bossDamage: {}, bossClaimed: {}, lastCheckinDay: null, guestId: createGuestId(), guildId: null, guildCode: null, guildName: null, guildMembers: 0,
  };
}
export function getLevel(totalExp: number) {
  let level = 1;
  let remaining = Math.max(0, totalExp);
  let next = 100;
  while (remaining >= next) { remaining -= next; level += 1; next = level * 100; }
  return { level, xp: remaining, next };
}
export function maxDiscipline(level: number, vitality: number) {
  return 100 + (level - 1) * 2 + (vitality - 1) * 3;
}
export function getBmi(profile: PlayerProfile) {
  return profile.weightKg / ((profile.heightCm / 100) ** 2);
}
export function matchScore(profile: PlayerProfile, heroId: HeroId): number {
  const hero = HERO_MAP[heroId] ?? getHero(heroId);
  let score = 82;
  if (profile.focus === hero.focus) score += 10;
  if (profile.injuries.length > 0) score += 2;
  if (profile.equipment === 'gym' && hero.focus === 'strong') score += 2;
  if (profile.experience === 'beginner' && hero.focus === 'athletic') score += 3;
  return clamp(score, 60, 98);
}
export function teamBonusPercent(memberCount: number) {
  return memberCount >= 2 ? 20 : 0;
}
export function estimateRewards(profile: PlayerProfile, memberCount: number) {
  const base = 80 + profile.minutes * 2 + ({ beginner: 10, intermediate: 20, advanced: 30 }[profile.experience]);
  const team = teamBonusPercent(memberCount);
  return { base, team, total: Math.round(base * (1 + team / 100)) };
}
export function generateMission(profile: PlayerProfile, heroId: HeroId, day = dayKey()): Mission {
  const hero = HERO_MAP[heroId];
  const lowImpact = profile.age >= 55 || getBmi(profile) >= 35 || profile.experience === 'beginner';
  const sets = (profile.minutes === 15 ? 2 : profile.minutes === 25 ? 3 : 4) - (profile.age >= 55 ? 1 : 0);
  const reps = lowImpact ? '6–8' : profile.experience === 'intermediate' ? '8–10' : '10–12';
  const actions: TrainingAction[] = [];
  const add = (tutorialId: string, name: string, code: string, dose: string, target: string, extra: { sets?: number; warmup?: boolean; cooldown?: boolean; seconds?: number } = {}) => {
    actions.push({ id: `${day}-${tutorialId}-${actions.length}`, tutorialId, name, code, dose, target, sets: extra.sets ?? 1, ...extra });
  };
  add('walk', '輕鬆熱身', 'WARM-UP', '3 分鐘 · 可說話的節奏', '呼吸與關節', { warmup: true, seconds: 180 });
  const injuries = profile.injuries;
  const push = injuries.includes('shoulder') || injuries.includes('wrist') || injuries.includes('back') || (profile.age >= 65 && profile.experience === 'beginner') ? 'bridge' : 'pushup';
  const pull = injuries.includes('shoulder') || injuries.includes('back') || profile.equipment === 'none' ? 'deadbug' : 'row';
  const legs = injuries.includes('knee') || injuries.includes('back') || getBmi(profile) >= 35 ? 'bridge' : 'squat';
  const core = 'deadbug';
  const hinge = injuries.includes('back') || injuries.includes('knee') ? 'rest' : 'hinge';
  const shoulder = injuries.length > 0 || profile.equipment === 'none' ? 'walk' : 'shoulder';
  const options = profile.minutes === 15
    ? [push, legs, profile.focus === 'lean' ? 'walk' : profile.focus === 'strong' && !injuries.includes('shoulder') ? shoulder : core, 'rest']
    : profile.minutes === 25
      ? [push, legs, profile.focus === 'lean' ? 'walk' : pull, profile.focus === 'strong' && !injuries.includes('shoulder') ? shoulder : hinge, 'rest']
      : [push, legs, pull, profile.focus === 'lean' ? 'walk' : hinge, profile.focus === 'strong' && !injuries.includes('shoulder') ? shoulder : core, 'rest'];
  for (const id of Array.from(new Set(options))) {
    if (id === 'bridge') add('bridge', '臀橋替代訓練', 'LOW IMPACT', `${sets} 組 × 8–12 次`, '低衝擊力量', { sets });
    else if (id === 'squat') add('squat', '椅子深蹲', 'GROUND POWER', `${sets} 組 × ${reps} 次`, '大腿與臀部', { sets });
    else if (id === 'pushup') add('pushup', '斜面俯臥撐', 'PUSH FORCE', `${sets} 組 × ${reps} 次`, '胸肩與手臂', { sets });
    else if (id === 'row') add('row', '輕啞鈴划船', 'PULL BACK', `${sets} 組 × 8–12 次／側`, '背部', { sets });
    else if (id === 'hinge') add('hinge', '無痛髖鉸鏈', 'HINGE CRAFT', `${sets} 組 × 8 次`, '臀部與腿後側', { sets });
    else if (id === 'shoulder') add('shoulder', '輕量肩推', 'SKY PRESS', `${sets} 組 × 8 次`, '肩膀', { sets });
    else if (id === 'deadbug') add('deadbug', '死蟲式核心', 'CORE SEAL', `${sets} 組 × 6–8 次／側`, '核心', { sets });
    else if (id === 'walk') add('walk', '恢復步行', 'RECOVERY', '5 分鐘 · 室內或安全路線', '心肺恢復', { seconds: 300 });
    else if (id === 'rest') add('rest', '呼吸與恢復', 'SYSTEM PAUSE', '3 分鐘 · 自然呼吸', '恢復', { cooldown: true, seconds: 180 });
  }
  const safetyNote = injuries.length > 0 ? '已按你提供的傷患移除部分高負荷動作。先取得專業人員許可，只做無痛幅度。' : '先熱身，循序漸進；任何急性痛楚請立即停止。';
  return { day, heroId, title: `${hero.name}的今日契約`, duration: profile.minutes, actions, estimatedExp: estimateRewards(profile, 1).total, safetyNote };
}
/** Completed sets for an action id, clamped to its target. */
export function actionSets(action: TrainingAction, state: Pick<GameState, 'setsDone' | 'completedIds'>) {
  const done = state.setsDone?.[action.id] ?? 0;
  return Math.max(0, Math.min(action.sets, done));
}
export function hasPendingMissedDay(state: GameState, today = dayKey()): boolean {
  return !!state.lastCheckinDay && state.lastCheckinDay < previousDay(today) && !state.failures[previousDay(today)];
}
export function failMission(state: GameState, day = dayKey(), reason = '今日契約未完成'): GameState {
  if (state.checkins[day] || state.failures[day]) return state;
  return {
    ...state, totalExp: Math.max(0, state.totalExp - 20), discipline: Math.max(1, state.discipline - 15), streak: 0,
    failures: { ...state.failures, [day]: { day, kind: 'failure', expDelta: -20, hpDelta: -15, reason } },
    completedIds: [],
  };
}
export function simulateFailure(state: GameState): GameState {
  // Demo the penalty after a successful check-in without revoking its earned reward.
  const day = state.failures[state.taskDay]
    ? state.taskDay
    : state.checkins[state.taskDay]
      ? previousDay(state.taskDay)
      : state.taskDay;
  return failMission(state, day, '模擬任務未完成');
}
export function awardCheckin(state: GameState, day = dayKey()): GameState {
  if (!state.profile || state.checkins[day] || state.failures[day]) return state;
  if (hasPendingMissedDay(state, day)) return state;
  const profile = state.profile;
  const mission = generateMission(profile, state.heroId, day);
  const done = new Set(state.completedIds);
  if (!mission.actions.every((action) => done.has(action.id))) return state;
  const nextStreak = state.lastCheckinDay === previousDay(day) ? state.streak + 1 : 1;
  const rewards = estimateRewards(profile, state.guildMembers);
  const level = getLevel(state.totalExp);
  const totalExp = state.totalExp + rewards.total;
  const nextLevel = getLevel(totalExp).level;
  const sp = Math.min(60, state.sp + 3 + (profile.minutes >= 25 ? 1 : 0) + (nextStreak >= 7 ? 1 : 0));
  const hpDelta = Math.min(maxDiscipline(nextLevel, state.attributes.vitality), state.discipline + 5) - state.discipline;
  const bossDamage = getBossAttackPower(state);
  return {
    ...state, totalExp, sp, streak: nextStreak, bestStreak: Math.max(state.bestStreak, nextStreak),
    discipline: state.discipline + hpDelta, lastCheckinDay: day,
    checkins: { ...state.checkins, [day]: { day, kind: 'success', baseExp: rewards.base, expDelta: rewards.total, spDelta: sp - state.sp, hpDelta, streak: nextStreak, bossDamage, teamBonus: rewards.team } },
  };
}
export function getBossAttackPower(state: GameState) {
  return 28 + state.attributes.power * 3 + state.attributes.agility * 2 + state.attributes.vitality + Math.min(12, state.streak * 2);
}
export function upgradeCost(value: number) { return Math.min(8, 2 + Math.floor(value / 5)); }
export function upgradeAttribute(state: GameState, key: keyof GameState['attributes']): GameState {
  if (!state.onboarded) return state;
  const cost = upgradeCost(state.attributes[key]);
  if (state.sp < cost) return state;
  const attributes = { ...state.attributes, [key]: state.attributes[key] + 1 };
  const cap = maxDiscipline(getLevel(state.totalExp).level, attributes.vitality);
  return { ...state, sp: state.sp - cost, attributes, discipline: Math.min(state.discipline, cap) };
}
export function getMonthlyBoss(day = dayKey()) {
  const month = day.slice(0, 7);
  const index = Number(day.slice(5, 7));
  const bosses = [
    { name: '怠惰之扉', code: 'INERTIA GATE', type: '停滯具現', note: '擊碎拖延，讓一個小回合成為勝利。' },
    { name: '失衡巨像', code: 'IMBALANCE TITAN', type: '失衡具現', note: '不追完美比例，先練回屬於自己的節奏。' },
    { name: '灰霧夢獸', code: 'RESTLESS BEAST', type: '疲憊具現', note: '真正的勇敢，也包含聆聽身體與休息。' },
  ];
  const template = bosses[index % bosses.length];
  return { ...template, month, maxHp: 600 + index * 35, hp: 600 + index * 35 };
}
export function isDemoDay(day: string) { return day < dayKey(); }
export function claimBossAttack(state: GameState): GameState {
  const result = state.checkins[state.taskDay];
  if (!result || state.bossClaimed[state.taskDay]) return state;
  const month = state.taskDay.slice(0, 7);
  const damage = getBossAttackPower(state);
  return {
    ...state,
    bossDamage: { ...state.bossDamage, [month]: (state.bossDamage[month] ?? 0) + damage },
    bossClaimed: { ...state.bossClaimed, [state.taskDay]: true },
    checkins: { ...state.checkins, [state.taskDay]: { ...result, bossDamage: damage } },
  };
}
