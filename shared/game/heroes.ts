import type { Hero, HeroId, HeroTheme } from './types';

const HERO_IMAGE_URLS: Record<HeroId, string> = {
  guardian: '/manus-storage/public/guardian-v1_7b3eb6c2.webp',
  nocturne: '/manus-storage/public/nocturne-v1_eac888f3.webp',
  valkyrie: '/manus-storage/public/valkyrie-v1_1113a6c5.webp',
  skitter: '/manus-storage/public/skitter-v1_de54c979.webp',
  kaen: '/manus-storage/public/kaen-v1_d524bc9c.webp',
};

export function getHeroImage(id: HeroId): string {
  return HERO_IMAGE_URLS[id] ?? HERO_IMAGE_URLS.guardian;
}

export const CONTRACT_CYAN = '#72E6FF';
export const COLORS = {
  background: '#050914',
  surface: '#0B1426',
  panel: '#101D32',
  line: '#27384F',
  text: '#EFF7FF',
  muted: '#8A9AAF',
  gold: '#F1D6A0',
  danger: '#FF6A75',
  success: '#72F1C0',
};

export const DEFAULT_THEME: HeroTheme = {
  primary: CONTRACT_CYAN,
  accent: '#F1D6A0',
  soft: '#152A3E',
  glow: 'rgba(114,230,255,0.18)',
  gradient: ['#050914', '#0B1E30', '#050914'],
};

export const HEROES: Hero[] = [
  {
    id: 'guardian',
    name: '穹頂守護者',
    code: 'AURELION',
    origin: '歐美 · 軍盾超級士兵型',
    region: '歐美',
    physique: '力量型 · 寬肩厚背',
    bodyRef: '參考美式軍人英雄的肩背、胸肌及盾牌力量感，保留經典超級士兵的可靠氣場；使用原創徽記與戰衣。',
    styleLabel: '深藍銅甲型 · 長戰術外套',
    costume: '深藍高領戰術長外套、銅色肩甲與護腕、石板灰胸腹甲、炭黑長褲；原創三向刃徽與矩形前臂小盾，沒有星形或國旗標誌。',
    description: '太陽落下之前，你仍然能再守護自己一次。以穩定推力與背部力量，築起屬於你的身體穹頂。',
    identityNote: '適合想提升上肢力量、胸背比例及整體穩定度的玩家。',
    quoteZh: '你，可以一直堅持下去嗎？',
    quoteEn: 'Will you rise, again and again?',
    oathZh: '我選擇成為穹頂。不是為了永遠不倒，而是每次倒下之後，仍願意為自己站起來。',
    oathEn: 'I become the shelter. Not because I never fall, but because I choose to rise.',
    title: '破曉守護者',
    focus: 'strong',
    theme: {
      primary: '#8CC2F0',
      accent: '#DFAE83',
      soft: '#172A48',
      glow: 'rgba(140,194,240,0.26)',
      gradient: ['#050914', '#173156', '#07101F'],
    },
    traits: ['推力', '背部', '穩定'],
  },
  {
    id: 'nocturne',
    name: '暗夜守誓者',
    code: 'NOCTIS',
    origin: '英系 · 暗夜偵探英雄型',
    region: '歐美',
    physique: '精壯型 · 敏捷核心',
    bodyRef: '參考英系暗夜偵探英雄嘅精實線條、城市控制力同低調氣場；以露臉長風衣建立原創守誓者輪廓。',
    styleLabel: '暗夜偵探型 · 露臉長風衣',
    costume: '石墨黑高領長風衣、鋼藍分層內甲、窄翻領、炭黑長褲；原創三銀線羅盤徽，露臉、沒有頭套或動物標誌。',
    description: '不張揚的力量，也能穿越最長的黑夜。以控制、核心與節奏，培養低調而可靠的戰鬥身形。',
    identityNote: '適合追求精實線條、動作協調與日常耐力的玩家。',
    quoteZh: '真正的勇者，懂得選擇黑暗中的道路。',
    quoteEn: 'Courage is a choice made in the dark.',
    oathZh: '我選擇清醒地前行。即使無人看見，今天的每一次呼吸，都會成為我的力量。',
    oathEn: 'I walk awake. Even unseen, every breath becomes my strength.',
    title: '月影守誓者',
    focus: 'lean',
    theme: {
      primary: '#A9C3E8',
      accent: '#E7EEF8',
      soft: '#202C3E',
      glow: 'rgba(169,195,232,0.22)',
      gradient: ['#050914', '#1C293C', '#070C15'],
    },
    traits: ['敏捷', '核心', '耐力'],
  },
  {
    id: 'valkyrie',
    name: '真理女武神',
    code: 'VALKYRIE',
    origin: '歐美 · 碧銅神話戰士型',
    region: '歐美',
    physique: '強壯型 · 下肢與肩背',
    bodyRef: '參考歐美神話力量女英雄嘅強壯肩背、高挑輪廓及層甲氣場；以碧青與古銅建立原創神話戰士。',
    styleLabel: '碧青銅甲型 · 短髮神話戰士',
    costume: '碧青高領無袖戰衣、古銅分層肩胸甲、象牙布裙、短黑髮與銅色護脛；原創四羽徽，沒有頭冠、套索或劍。',
    description: '你不需要被拯救。將力量、速度與柔韌一起鍛造，成為溫柔而堅定的英雄。',
    identityNote: '適合想提升下肢力量、全身協調與自信姿態的玩家。所有身份皆可選擇。',
    quoteZh: '我不是為了被拯救。',
    quoteEn: 'I choose to become the strength.',
    oathZh: '我選擇成為力量本身。我的身體不是等待評分的作品，而是可以保護我與所愛之人的武器。',
    oathEn: 'My body is not a sculpture to be judged. It is a strength I choose to grow.',
    title: '赤金戰誓者',
    focus: 'athletic',
    theme: {
      primary: '#83DDC4',
      accent: '#D6AD83',
      soft: '#163A31',
      glow: 'rgba(131,221,196,0.24)',
      gradient: ['#050914', '#173A32', '#090A16'],
    },
    traits: ['下肢', '協調', '自信'],
  },
  {
    id: 'skitter',
    name: '赤影街行者',
    code: 'SKITTER',
    origin: '美系 · 街頭飛躍英雄型',
    region: '歐美',
    physique: '敏捷型 · 輕盈爆發',
    bodyRef: '參考美系街頭飛躍英雄嘅輕盈身形、核心與協調力；以海青橘色露臉風衣，呈現全新街頭角色。',
    styleLabel: '青橘街頭型 · 露臉飛躍風衣',
    costume: '海青綠短風衣、奶油白運動上衣、橘色胸前斜片、炭灰工裝褲與高筒運動鞋；原創四翼風徽，沒有全臉面具或蛛網紋。',
    description: '城市不只有屋頂，還有屬於你的下一段路。用輕盈步伐與協調動作，找回對身體的信任。',
    identityNote: '適合想提升敏捷、核心與日常活力的玩家。不是攀爬危險建築的教學。',
    quoteZh: '每一次落地，都重新選擇站起來。',
    quoteEn: 'Every landing is a new beginning.',
    oathZh: '我選擇不再等待完美。今天落下的每一滴汗，都會是我明天再次起跳的勇氣。',
    oathEn: 'I no longer wait for perfect. Every drop of sweat is tomorrow’s courage.',
    title: '赤影破風者',
    focus: 'lean',
    theme: {
      primary: '#FFB070',
      accent: '#86E1C2',
      soft: '#243A32',
      glow: 'rgba(255,176,112,0.24)',
      gradient: ['#050914', '#283A30', '#071A20'],
    },
    traits: ['爆發', '核心', '活力'],
  },
  {
    id: 'kaen',
    name: '焰拳覺醒者',
    code: 'KAEN',
    origin: '日系 · 覺醒格鬥英雄型',
    region: '日式',
    physique: '爆發型 · 低體脂精悍',
    bodyRef: '參考日系覺醒格鬥主角嘅精悍身形、極限意志同速度感；以素白焰紋武裝建立全新英雄身份。',
    styleLabel: '日式覺醒型 · 素白焰紋武裝',
    costume: '素白無袖武道上衣、橘焰側片、炭黑腕綁與寬鬆長褲；原創上升焰徽，沒有既有角色標誌或文字。',
    description: '異世界不問你的起點。把今天的極限，練成明天最基本的一拳。低體脂身形需要耐心與充足恢復。',
    identityNote: '適合追求爆發力與精悍身形的玩家；不以極端節食或超負荷訓練作目標。',
    quoteZh: '極限，只是下一拳的起點。',
    quoteEn: 'Your limit is only the beginning.',
    oathZh: '我選擇覺醒。不依靠奇蹟，不害怕遲來；以今天的訓練，回應明天的自己。',
    oathEn: 'I awaken without waiting for miracles. Today’s training answers tomorrow’s self.',
    title: '極限突破者',
    focus: 'lean',
    theme: {
      primary: '#FFB76C',
      accent: '#F2E6CC',
      soft: '#382717',
      glow: 'rgba(255,183,108,0.25)',
      gradient: ['#050914', '#39260F', '#0A0A18'],
    },
    traits: ['爆發', '意志', '速度'],
  },
];

export const HERO_MAP = Object.fromEntries(HEROES.map((hero) => [hero.id, hero])) as Record<HeroId, Hero>;
export const HERO_IDS = HEROES.map((hero) => hero.id) as [HeroId, ...HeroId[]];
export function getHero(id?: HeroId | null): Hero {
  return HERO_MAP[id ?? 'guardian'] ?? HEROES[0];
}
export const SIGIL_URL = '/manus-storage/public/sigil-transparent_5c60b8b3.png';
export const SIGIL_ICON_URL = '/manus-storage/public/sigil-icon_0cd2549a.png';
