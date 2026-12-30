"""Generate shared/game/heroes.ts with the 19 heroes from the original index.html.

Image URLs are injected from /tmp/hero_urls.json (id -> /manus-storage URL).
"""
import json, os, re

BASE = '#050914'

HEROES = [
  dict(id='wonder-woman', code='AMAZON', name='神力女超人型', region='歐美', origin='美系 · 亞馬遜戰士型',
       physique='優雅有力、緊實肩線與修長爆發力腿型', styleLabel='黃金戰甲型 · 下肢爆發力', title='大地之誓者', focus='athletic',
       primary='#f59e0b', border='rgba(245, 158, 11, 0.7)', glow='rgba(245, 158, 11, 0.55)', bg='rgba(42, 26, 8, 0.78)',
       desc='柔韌不是柔弱。以核心穩定與下肢爆發，讓身體成為溫柔又不可撼動的力量。',
       identity='適合想提升下肢爆發、核心穩定與肩背線條的玩家。',
       quoteZh='我選擇站穩，因為大地在等我回答。', quoteEn='I stand firm. The ground awaits my answer.',
       oathZh='我選擇成為大地的力量。每一次蹲下再起身，都是對自己的承諾。', oathEn='I become the strength of the ground. Every rep is a promise.'),
  dict(id='black-widow', code='WIDOW', name='黑寡婦型', region='歐美', origin='美系 · 敏捷特工型',
       physique='極致靈敏、低體脂馬甲線與流暢肌耐力', styleLabel='暗紅特工型 · 全身協調', title='暗刃疾行者', focus='lean',
       primary='#f43f5e', border='rgba(244, 63, 94, 0.7)', glow='rgba(244, 63, 94, 0.55)', bg='rgba(45, 10, 20, 0.78)',
       desc='不回頭望。每一滴汗水，都在替你洗刷過去。',
       identity='適合追求全身協調、心肺燃脂與核心柔軟度的玩家。',
       quoteZh='真正的刺客，先戰勝昨天的自己。', quoteEn='The sharpest blade is a disciplined self.',
       oathZh='我選擇乾淨利落。今天的每一次呼吸，都讓昨天的我更安靜地退場。', oathEn='I choose precision. Today, yesterday retires quietly.'),
  dict(id='supergirl', code='KRYPTON', name='女超人型', region='歐美', origin='美系 · 星裔戰士型',
       physique='陽光健康、均衡比例與充沛體能', styleLabel='天藍戰衣型 · 陽光均衡', title='晨光起飛者', focus='athletic',
       primary='#38bdf8', border='rgba(56, 189, 248, 0.7)', glow='rgba(56, 189, 248, 0.55)', bg='rgba(10, 28, 52, 0.78)',
       desc='你比想像中更加強大。準備好起飛未？',
       identity='適合追求全身均衡力量與核心抗阻力的玩家。',
       quoteZh='天空不是限制，是我下一次起飛的跑道。', quoteEn='The sky is not a limit. It is my runway.',
       oathZh='我選擇起飛。就算重力拖住我，我仍然會為今天的自己多跳一下。', oathEn='I choose to take off. Even under gravity, one more jump.'),
  dict(id='batman', code='VIGIL', name='蝙蝠俠型', region='歐美', origin='美系 · 暗夜騎士型',
       physique='寬厚倒三角背部、實用格鬥肌群與高強度體能', styleLabel='深灰長披風型 · 倒三角背部', title='長夜不眠者', focus='strong',
       primary='#94a3b8', border='rgba(148, 163, 184, 0.75)', glow='rgba(148, 163, 184, 0.55)', bg='rgba(15, 23, 42, 0.85)',
       desc='我哋跌倒，係為咗學識點樣企返起身。今晚你會訓練嗎？',
       identity='適合想提升推拉爆發力、上身厚度與核心抗擊的玩家。',
       quoteZh='黑夜不給答案，我就自己造一個。', quoteEn='If the night gives no answer, I build one.',
       oathZh='我選擇在黑暗中訓練。每一次跌倒，都是下一次站起來的資料。', oathEn='I train in the dark. Every fall is data for the next rise.'),
  dict(id='spiderman', code='WEAVER', name='蜘蛛人型', region='歐美', origin='美系 · 空中雜技型',
       physique='精瘦清晰腹肌、極高靈敏度與核心控制力', styleLabel='赤藍網紋型 · 自體重量', title='蛛網擺盪者', focus='lean',
       primary='#ef4444', border='rgba(239, 68, 68, 0.7)', glow='rgba(239, 68, 68, 0.55)', bg='rgba(45, 12, 16, 0.78)',
       desc='能力越大，責任越大。先由每日堅持訓練開始！',
       identity='適合追求自體重量控制、核心敏捷與心肺的玩家。',
       quoteZh='每一次落地，都要比上一次更輕。', quoteEn='Every landing lighter than the last.',
       oathZh='我選擇不靠道具，只靠自己的身體。今天的汗水，是我織出來的網。', oathEn='I rely on my body alone. Today’s sweat is the web I weave.'),
  dict(id='captain-america', code='SENTINEL', name='美國隊長型', region='歐美', origin='美系 · 超級士兵型',
       physique='經典黃金比例胸肩、全能型力量與耐力', styleLabel='星藍盾衛型 · 黃金比例', title='黃金比例戰士', focus='athletic',
       primary='#3b82f6', border='rgba(59, 130, 246, 0.7)', glow='rgba(59, 130, 246, 0.55)', bg='rgba(10, 25, 60, 0.78)',
       desc='你可以一直堅持落去嗎？',
       identity='適合追求胸背肩均衡與耐力衝刺的玩家。',
       quoteZh='一直堅持下去，就是我唯一的超能力。', quoteEn='Never giving up is my only power.',
       oathZh='我選擇一直做落去。不是因為容易，而是因為我值得成為更好的自己。', oathEn='I choose to keep going. Not because it is easy, but because I deserve better.'),
  dict(id='saitama', code='BREAKER', name='一拳超人型', region='日式', origin='日系 · 極限突破型',
       physique='突破人類極限的日常基礎訓練流派', styleLabel='禿頭英雄型 · 基礎高次數', title='極限突破者', focus='athletic',
       primary='#eab308', border='rgba(234, 179, 8, 0.7)', glow='rgba(234, 179, 8, 0.55)', bg='rgba(40, 32, 6, 0.78)',
       desc='每日堅持唔放棄，你就一定會變強！',
       identity='適合追求高次數耐力與每日紀律打卡的玩家。',
       quoteZh='英雄，是一種興趣。', quoteEn='Being a hero is a hobby.',
       oathZh='我選擇無聊而正確的路。每一天的基礎訓練，都會累積成無法被超越的差距。', oathEn='I choose the boring, correct path. Basics, every day, until the gap cannot close.'),
  dict(id='iron-man', code='ARMOR', name='鋼鐵人型', region='歐美', origin='美系 · 裝甲科技型',
       physique='精準胸肩比例、科技感反應與核心穩定', styleLabel='赤金裝甲型 · 上身雕塑', title='赤紅裝甲者', focus='lean',
       primary='#dc2626', border='rgba(250, 204, 21, 0.7)', glow='rgba(220, 38, 38, 0.55)', bg='rgba(48, 12, 12, 0.8)',
       desc='有時你要先學識行，先可以飛得更高。準備好啟動裝甲未？',
       identity='適合追求上身雕塑、核心控制與爆發力的玩家。',
       quoteZh='天才只是把訓練排進日程。', quoteEn='Genius is a training plan on the calendar.',
       oathZh='我選擇精密。每一個動作都有數據，每一次訓練都在升級我的裝甲。', oathEn='I choose precision. Every rep is data; every session upgrades the armor.'),
  dict(id='thor', code='ASGARD', name='雷神索爾型', region='歐美', origin='美系 · 神域戰士型',
       physique='厚實肩背、極限推拉力量與王者體魄', styleLabel='雷霆鎧甲型 · 厚實肩背', title='雷霆之誓者', focus='strong',
       primary='#0ea5e9', border='rgba(14, 165, 233, 0.75)', glow='rgba(14, 165, 233, 0.6)', bg='rgba(8, 25, 45, 0.82)',
       desc='真正嘅力量唔止來自神兵，而係來自你唔肯放棄嘅靈魂。',
       identity='適合想提升大肌群力量、肩背寬度與核心的玩家。',
       quoteZh='雷鳴之前，必先有寂靜的訓練。', quoteEn='Before the thunder, there is quiet training.',
       oathZh='我選擇扛起重量。不是因為天生強大，而是我願意一次次舉起昨天舉不起的自己。', oathEn='I carry the weight. Not born strong, but willing to lift a heavier self.'),
  dict(id='black-panther', code='PANTHER', name='黑豹型', region='歐美', origin='美系 · 王族守護型',
       physique='低體脂豹式爆發力、敏捷靈活與均衡線條', styleLabel='紫金王族型 · 豹式敏捷', title='夜色王者', focus='lean',
       primary='#a855f7', border='rgba(168, 85, 247, 0.75)', glow='rgba(168, 85, 247, 0.55)', bg='rgba(28, 12, 42, 0.82)',
       desc='喺我哋嘅文化入面，放棄從來唔係一個選項。',
       identity='適合追求敏捷、全身協調與精實肌肉的玩家。',
       quoteZh='王座不在遠方，在我每天走過的路上。', quoteEn='The throne is not far. It is on my daily path.',
       oathZh='我選擇王者般的自律。安靜、敏捷、無聲地超越昨天的自己。', oathEn='I choose royal discipline. Quiet, agile, silently surpassing yesterday.'),
  dict(id='flash', code='VELOCITY', name='閃電俠型', region='歐美', origin='美系 · 極速行者型',
       physique='極高心肺耐力、修長腿部爆發與極速敏捷', styleLabel='赤橙疾風型 · 心肺耐力', title='光速追風者', focus='lean',
       primary='#f97316', border='rgba(249, 115, 22, 0.75)', glow='rgba(249, 115, 22, 0.55)', bg='rgba(42, 18, 6, 0.8)',
       desc='世界變得幾快都好，只要你繼續跑落去，就一定追得到。',
       identity='適合追求心肺耐力、下肢速度與輕盈核心的玩家。',
       quoteZh='只要不停下，時間就會追不上我。', quoteEn='If I never stop, time falls behind.',
       oathZh='我選擇不停下。今天多一組，明天就快一秒。', oathEn='I choose not to stop. One more set today, one second faster tomorrow.'),
  dict(id='scarlet-witch', code='CHAOS', name='緋紅女巫型', region='歐美', origin='美系 · 混沌魔法型',
       physique='優雅體態、柔軟核心控制與專注肌耐力', styleLabel='緋紅長袍型 · 核心雕塑', title='緋紅織咒者', focus='lean',
       primary='#e11d48', border='rgba(225, 29, 72, 0.75)', glow='rgba(225, 29, 72, 0.6)', bg='rgba(44, 6, 20, 0.82)',
       desc='你唔知道自己擁有幾強大嘅力量，直到你選擇釋放佢。',
       identity='適合追求核心雕塑、姿勢優雅與全身緊實的玩家。',
       quoteZh='混沌，也要用紀律去編織。', quoteEn='Even chaos must be woven with discipline.',
       oathZh='我選擇掌控混沌。每一次呼吸與伸展，都是我寫下的咒文。', oathEn='I command the chaos. Every breath is a spell I write.'),
  dict(id='captain-marvel', code='COSMIC', name='驚奇隊長型', region='歐美', origin='美系 · 宇宙戰士型',
       physique='強大上肢線條、全能戰士體能與核心穩定', styleLabel='星辰紅藍型 · 肩臂線條', title='星河衝鋒者', focus='athletic',
       primary='#06b6d4', border='rgba(245, 158, 11, 0.75)', glow='rgba(6, 182, 212, 0.6)', bg='rgba(8, 28, 42, 0.8)',
       desc='我唔需要向任何人證明自己，除咗我自己。',
       identity='適合追求全身力量、肩臂線條與高強度心肺的玩家。',
       quoteZh='更高、更遠、更快，只和自己比較。', quoteEn='Higher, further, faster: only against myself.',
       oathZh='我選擇自己定義極限。今天，我要比昨天的我飛得更高。', oathEn='I define my limits. Today I fly higher than yesterday.'),
  dict(id='kamen-rider-kuuga', code='HENSHIN', name='假面騎士空我型', region='日式', origin='日系 · 特攝騎士型',
       physique='特攝騎士靈敏體態、高爆發踢腿與鋼鐵核心', styleLabel='紅甲騎士型 · 踢腿爆發', title='變身覺醒者', focus='athletic',
       primary='#b91c1c', border='rgba(234, 179, 8, 0.8)', glow='rgba(185, 28, 28, 0.6)', bg='rgba(42, 8, 8, 0.85)',
       desc='唔好再喊啦，我想守護大家嘅笑容！睇好啦，我嘅變身！',
       identity='適合追求下肢爆發、踢腿敏捷與核心穩定的玩家。',
       quoteZh='變身不是奇蹟，是每天累積的決心。', quoteEn='Transformation is not a miracle. It is daily resolve.',
       oathZh='我選擇變身。今天的訓練，就是我保護大家笑容的力量。', oathEn='I transform. Today’s training is the power that protects every smile.'),
  dict(id='ultraman-tiga', code='LUMEN', name='超人力霸王迪卡型', region='日式', origin='日系 · 光之巨人型',
       physique='光之巨人勻稱比例、全能型肌耐力與爆發力', styleLabel='銀紫光之巨人型 · 全能均衡', title='光之巨人', focus='strong',
       primary='#6366f1', border='rgba(239, 68, 68, 0.75)', glow='rgba(99, 102, 241, 0.6)', bg='rgba(16, 16, 48, 0.84)',
       desc='每個人都可以靠自己嘅力量變成光！準備好迎戰未？',
       identity='適合追求全身力量、肩背比例與心肺續航的玩家。',
       quoteZh='巨人的身高，來自站在地上的人。', quoteEn='Giants stand on the ground they refuse to leave.',
       oathZh='我選擇成為光。即使能量只剩三分鐘，我也會把每一秒用盡。', oathEn='I become light. Even with three minutes left, I spend every second.'),
  dict(id='goku', code='SAIYAN', name='孫悟空型', region='日式', origin='日系 · 武道戰士型',
       physique='武道家精實肌肉、極致耐力與突破極限意志', styleLabel='橘藍道服型 · 全身爆發', title='極限之上者', focus='athletic',
       primary='#ea580c', border='rgba(250, 204, 21, 0.8)', glow='rgba(234, 88, 12, 0.65)', bg='rgba(46, 18, 4, 0.84)',
       desc='我仲未盡全力㗎！越強嘅對手，越令我熱血沸騰！',
       identity='適合追求全身爆發、耐力訓練與核心控制的玩家。',
       quoteZh='修行的終點，是下一個起點。', quoteEn='The end of training is the next beginning.',
       oathZh='我選擇不斷突破。今天的極限，只是明天的熱身。', oathEn='I break my limits. Today’s limit is tomorrow’s warm-up.'),
  dict(id='all-might', code='PEACE', name='歐爾麥特型', region='日式', origin='日系 · 和平象徵型',
       physique='和平象徵巨型體魄、超強推力與守護者氣場', styleLabel='紅藍巨人型 · 大肌群力量', title='和平象徵', focus='strong',
       primary='#2563eb', border='rgba(234, 179, 8, 0.8)', glow='rgba(37, 99, 235, 0.65)', bg='rgba(10, 22, 54, 0.84)',
       desc='因為我喺度！放心吧，今日你都會超越昨日嘅自己！',
       identity='適合追求大肌群力量、肩胸厚度與意志力的玩家。',
       quoteZh='和平，是用汗水守住的。', quoteEn='Peace is guarded with sweat.',
       oathZh='我選擇成為象徵。當有人想放棄，我希望他看到我還在練。', oathEn='I become the symbol. When someone wants to quit, I am still training.'),
  dict(id='mikasa', code='SCARF', name='三笠．阿卡曼型', region='日式', origin='日系 · 立體機動型',
       physique='立體機動核心力量、冷靜敏捷與高肌耐力', styleLabel='暗紅紅巾型 · 核心抗阻', title='紅巾守護者', focus='lean',
       primary='#991b1b', border='rgba(203, 213, 225, 0.7)', glow='rgba(153, 27, 27, 0.6)', bg='rgba(32, 12, 14, 0.85)',
       desc='只要我仲喺度，呢個世界就仲有希望。握緊雙手，出發！',
       identity='適合追求核心抗阻、上肢耐力與敏捷平衡的玩家。',
       quoteZh='這個世界很殘酷，所以我更強。', quoteEn='The world is cruel, so I am stronger.',
       oathZh='我選擇守護。冷靜地握住每一組，直到肩膀記得力量。', oathEn='I protect. Calmly hold every set until my shoulders remember strength.'),
  dict(id='sailor-moon', code='PRISM', name='美少女戰士型', region='日式', origin='日系 · 月棱晶型',
       physique='修長線條、優雅伸展與持續守護的韌性', styleLabel='月光水手服型 · 體態雕塑', title='月光守護者', focus='lean',
       primary='#ec4899', border='rgba(251, 191, 36, 0.75)', glow='rgba(236, 72, 153, 0.6)', bg='rgba(46, 12, 34, 0.82)',
       desc='我要代替月亮懲罰唔肯做運動嘅你！今晚一齊加油！',
       identity='適合追求體態雕塑、核心柔軟與有氧耐力的玩家。',
       quoteZh='月光之下，沒有人可以偷懶。', quoteEn='Under the moon, no one skips training.',
       oathZh='我選擇守護光芒。今天多伸展一次，明天就更優雅一分。', oathEn='I guard the light. One more stretch today, more grace tomorrow.'),
]


TRAITS = {
  'wonder-woman': ['下肢爆發', '核心穩定', '肩背線條'],
  'black-widow': ['全身協調', '心肺燃脂', '柔軟度'],
  'supergirl': ['均衡力量', '核心抗阻', '體能'],
  'batman': ['推拉爆發', '上身厚度', '核心抗擊'],
  'spiderman': ['自體重量', '核心敏捷', '心肺'],
  'captain-america': ['胸背肩均衡', '耐力', '穩定'],
  'saitama': ['高次數', '紀律', '基礎'],
  'iron-man': ['上身雕塑', '核心控制', '爆發力'],
  'thor': ['大肌群', '肩背寬度', '核心'],
  'black-panther': ['敏捷', '協調', '精實'],
  'flash': ['心肺耐力', '下肢速度', '輕盈'],
  'scarlet-witch': ['核心雕塑', '優雅', '緊實'],
  'captain-marvel': ['全身力量', '肩臂線條', '心肺'],
  'kamen-rider-kuuga': ['下肢爆發', '踢腿', '核心穩定'],
  'ultraman-tiga': ['全身力量', '肩背比例', '續航'],
  'goku': ['全身爆發', '耐力', '核心控制'],
  'all-might': ['大肌群', '肩胸厚度', '意志'],
  'mikasa': ['核心抗阻', '上肢耐力', '平衡'],
  'sailor-moon': ['體態雕塑', '核心柔軟', '有氧耐力'],
}

def parse_rgba(s):
    m = re.match(r'rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)', s)
    r, g, b, a = int(m.group(1)), int(m.group(2)), int(m.group(3)), float(m.group(4) or 1)
    return r, g, b, a


def hexrgb(h):
    h = h.lstrip('#'); return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def blend(fg, bg, a):
    return tuple(round(f * a + b * (1 - a)) for f, b in zip(fg, bg))


def hexc(t):
    return '#%02x%02x%02x' % t


base = hexrgb(BASE)
for h in HEROES:
    r, g, b, a = parse_rgba(h['bg'])
    soft = blend((r, g, b), base, a)
    mid = tuple(min(255, round(c * 1.18 + 6)) for c in soft)
    dark = blend(soft, base, 0.45)
    h['theme'] = dict(primary=h['primary'], accent=h['primary'], soft=hexc(soft), glow=h['glow'],
                      gradient=[BASE, hexc(mid), hexc(dark)])
    # accent: use border colour when it differs from primary, otherwise a lighter tint of primary
    br, bg_, bb, _ = parse_rgba(h['border'])
    if hexc((br, bg_, bb)) != h['primary'].lower():
        h['theme']['accent'] = hexc((br, bg_, bb))
    else:
        pr, pg, pb = hexrgb(h['primary'])
        h['theme']['accent'] = hexc(tuple(min(255, c + 90) for c in (pr, pg, pb)))

urls = json.load(open('/tmp/hero_urls.json')) if os.path.exists('/tmp/hero_urls.json') else {}
lines = []
for h in HEROES:
    url = urls.get(h['id'], '')
    def js(v):
        return json.dumps(v, ensure_ascii=False)
    lines.append(f"""  {{
    id: {js(h['id'])},
    name: {js(h['name'])},
    code: {js(h['code'])},
    origin: {js(h['origin'])},
    region: {js(h['region'])},
    physique: {js(h['physique'])},
    bodyRef: {js('目標體型：' + h['physique'] + '。')},
    styleLabel: {js(h['styleLabel'])},
    costume: {js('訓練重點：' + h['focusText'] if 'focusText' in h else '訓練重點：' + h['physique'] + '。')},
    description: {js(h['desc'])},
    identityNote: {js(h['identity'])},
    quoteZh: {js(h['quoteZh'])},
    quoteEn: {js(h['quoteEn'])},
    oathZh: {js(h['oathZh'])},
    oathEn: {js(h['oathEn'])},
    title: {js(h['title'])},
    focus: {js(h['focus'])},
    theme: {{ primary: {js(h['theme']['primary'])}, accent: {js(h['theme']['accent'])}, soft: {js(h['theme']['soft'])}, glow: {js(h['theme']['glow'])}, gradient: {js(h['theme']['gradient'])} }},
    traits: {js(TRAITS[h['id']])},
  }},""")

ids = " | ".join(f"'{h['id']}'" for h in HEROES)
url_lines = "\n".join(f"  '{h['id']}': '{urls.get(h['id'], '')}'," for h in HEROES)
out = f"""import type {{ Hero, HeroId, HeroTheme }} from './types';

/** Hero roster ported from the original solo-hero index.html (19 ids + images/{{id}}.png). */
const HERO_IMAGE_URLS: Record<HeroId, string> = {{
{url_lines}
}};

export const DEFAULT_HERO_ID: HeroId = 'saitama';

export function getHeroImage(id: HeroId): string {{
  return HERO_IMAGE_URLS[id] || HERO_IMAGE_URLS[DEFAULT_HERO_ID];
}}

export const CONTRACT_CYAN = '#72E6FF';
export const COLORS = {{
  background: '#050914',
  surface: '#0B1426',
  panel: '#101D32',
  line: '#27384F',
  text: '#EFF7FF',
  muted: '#8A9AAF',
  gold: '#F1D6A0',
  danger: '#FF6A75',
  success: '#72F1C0',
}};

export const DEFAULT_THEME: HeroTheme = {{
  primary: CONTRACT_CYAN,
  accent: '#F1D6A0',
  soft: '#152A3E',
  glow: 'rgba(114,230,255,0.18)',
  gradient: ['#050914', '#0B1E30', '#050914'],
}};

export const HEROES: Hero[] = [
{chr(10).join(lines)}
];

export const HERO_MAP = Object.fromEntries(HEROES.map((hero) => [hero.id, hero])) as Record<HeroId, Hero>;
export const HERO_IDS = HEROES.map((hero) => hero.id) as [HeroId, ...HeroId[]];
export function isHeroId(id: unknown): id is HeroId {{
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(HERO_MAP, id);
}}
export function getHero(id?: HeroId | string | null): Hero {{
  return (id && isHeroId(id) ? HERO_MAP[id] : HERO_MAP[DEFAULT_HERO_ID]);
}}
export const SIGIL_URL = '/manus-storage/public/sigil-transparent_5c60b8b3.png';
export const SIGIL_ICON_URL = '/manus-storage/public/sigil-icon_0cd2549a.png';
"""
open('/home/ubuntu/solohero/shared/game/heroes.ts', 'w').write(out)
print('ids:', ids)
print('written', len(HEROES))
