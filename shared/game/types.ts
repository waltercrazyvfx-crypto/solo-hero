export type HeroId =
  | 'wonder-woman'
  | 'black-widow'
  | 'supergirl'
  | 'batman'
  | 'spiderman'
  | 'captain-america'
  | 'saitama'
  | 'iron-man'
  | 'thor'
  | 'black-panther'
  | 'flash'
  | 'scarlet-witch'
  | 'captain-marvel'
  | 'kamen-rider-kuuga'
  | 'ultraman-tiga'
  | 'goku'
  | 'all-might'
  | 'mikasa'
  | 'sailor-moon';
export type Gender = 'male' | 'female' | 'nonbinary' | 'undisclosed';
export type Experience = 'beginner' | 'intermediate' | 'advanced';
export type Equipment = 'none' | 'dumbbell' | 'gym';
export type Focus = 'lean' | 'athletic' | 'strong';
export type Injury = 'knee' | 'shoulder' | 'back' | 'wrist';

export interface HeroTheme {
  primary: string;
  accent: string;
  soft: string;
  glow: string;
  gradient: [string, string, string];
}

export interface Hero {
  id: HeroId;
  name: string;
  code: string;
  origin: string;
  region: '歐美' | '日式';
  physique: string;
  bodyRef: string;
  styleLabel: string;
  costume: string;
  description: string;
  identityNote: string;
  quoteZh: string;
  quoteEn: string;
  oathZh: string;
  oathEn: string;
  title: string;
  focus: Focus;
  theme: HeroTheme;
  traits: string[];
}

export interface PlayerProfile {
  age: number;
  heightCm: number;
  weightKg: number;
  bodyFat?: number;
  gender: Gender;
  experience: Experience;
  daysPerWeek: number;
  minutes: 15 | 25 | 40;
  equipment: Equipment;
  injuries: Injury[];
  focus: Focus;
  safetyAccepted: boolean;
}

export interface Attributes {
  power: number;
  agility: number;
  vitality: number;
}

export interface CheckInResult {
  day: string;
  kind: 'success';
  baseExp: number;
  expDelta: number;
  spDelta: number;
  hpDelta: number;
  streak: number;
  bossDamage: number;
  teamBonus: number;
}

export interface FailureResult {
  day: string;
  kind: 'failure';
  expDelta: number;
  hpDelta: number;
  reason: string;
}

export interface GameState {
  version: 1;
  hydrated: boolean;
  onboarded: boolean;
  playerName: string;
  heroId: HeroId;
  profile: PlayerProfile | null;
  createdAt: string;
  totalExp: number;
  discipline: number;
  sp: number;
  streak: number;
  bestStreak: number;
  attributes: Attributes;
  taskDay: string;
  completedIds: string[];
  /** Today's completed sets per training action id. */
  setsDone: Record<string, number>;
  checkins: Record<string, CheckInResult>;
  failures: Record<string, FailureResult>;
  bossDamage: Record<string, number>;
  bossClaimed: Record<string, boolean>;
  lastCheckinDay: string | null;
  guestId: string;
  guildId: string | null;
  guildCode: string | null;
  guildName: string | null;
  guildMembers: number;
}

export interface TrainingAction {
  id: string;
  tutorialId: string;
  name: string;
  code: string;
  dose: string;
  seconds?: number;
  target: string;
  /** Number of sets the player should complete for this action. */
  sets: number;
  warmup?: boolean;
  cooldown?: boolean;
}

export interface Mission {
  day: string;
  heroId: HeroId;
  title: string;
  duration: number;
  actions: TrainingAction[];
  estimatedExp: number;
  safetyNote: string;
}
