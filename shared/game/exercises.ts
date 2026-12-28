const storage = '/manus-storage/public';

export interface Tutorial {
  id: string;
  name: string;
  code: string;
  target: string;
  image: string;
  level: string;
  steps: string[];
  mistakes: string[];
  cautions: string[];
  modification: string;
  injuryTags: string[];
}

const images = {
  pushup: `${storage}/tut-pushup_33a37a6e.webp`,
  squat: `${storage}/tut-squat_c89412e7.webp`,
  row: `${storage}/tut-row_24870ff2.webp`,
  hinge: `${storage}/tut-hinge_cfda562d.webp`,
  shoulder: `${storage}/tut-shoulder_71ba0864.webp`,
  deadbug: `${storage}/tut-deadbug_f9305808.webp`,
  bridge: `${storage}/tut-bridge_0c9e69e9.webp`,
  rest: `${storage}/tut-rest_80fd989a.webp`,
  walk: `${storage}/tut-walk_dee05286.webp`,
};

export const TUTORIALS: Tutorial[] = [
  {
    id: 'pushup', name: '斜面／地面俯臥撐', code: 'PUSH FORCE', target: '胸肌 · 肩膀 · 手臂 · 核心', image: images.pushup, level: '入門至進階',
    steps: ['將雙手略寬於肩，手指向前，手腕保持舒服角度。', '收緊腹部與臀部，從頭到腳跟形成一條直線。', '屈肘約 45 度，讓胸口下降；不要聳肩或塌腰。', '呼氣推回起始位置，全程保持頸部自然。'],
    mistakes: ['臀部翹起或腰部下陷', '手肘完全向兩側張開', '只動頭部，沒有胸口下降'],
    cautions: ['手腕或肩膀疼痛時，改做牆面版本；仍痛便停止。', '不要憋氣，也不要追求胸碰地。', '肩膀受傷或正腰痛時請選擇本日替代動作。'],
    modification: '初學者在牆面或穩固高枱做斜面版；選擇能連續完成且姿勢穩定的高度，不是越低越好。',
    injuryTags: ['shoulder', 'wrist', 'back'],
  },
  {
    id: 'squat', name: '椅子深蹲', code: 'GROUND POWER', target: '大腿 · 臀部 · 下肢控制', image: images.squat, level: '入門至進階',
    steps: ['雙腳與髖同寬，腳尖自然略外。', '向後推髖，膝蓋沿腳趾方向彎曲。', '大腿後側輕碰身後椅子，不要重重坐下。', '腳掌發力站起，膝蓋不要突然鎖死。'],
    mistakes: ['膝蓋向內扣', '腳跟離地', '腰部圓背或膝痛仍硬做'],
    cautions: ['椅子必須穩固，背後不留尖角。', '膝痛、腳踝不適或平衡不足時，改做臀橋。', '只下降到無痛、可控的高度。'],
    modification: '需要時扶住穩固椅背；膝傷時以臀橋及低衝擊步行代替。',
    injuryTags: ['knee', 'back'],
  },
  {
    id: 'row', name: '啞鈴單臂划船', code: 'PULL BACK', target: '背部 · 二頭肌 · 軀幹穩定', image: images.row, level: '啞鈴／健身房',
    steps: ['同側手與膝支撐在穩固長凳，背部保持平直。', '另一手握啞鈴，手臂自然垂下。', '用背部發力，把肘部拉向腰側。', '慢慢放下，控制 2–3 秒，不甩動身體。'],
    mistakes: ['肩膀聳起', '腰背扭轉或甩動啞鈴', '只彎曲手腕，沒有帶動肩胛'],
    cautions: ['選擇可控重量；腰部有傷時不要用長凳姿勢。', '先確認長凳穩固及防滑。', '沒有合適長凳／背部不適時，改做低衝擊步行或休息。'],
    modification: '本版不要求用重物硬撐；無安全器材時採替代動作。',
    injuryTags: ['shoulder', 'back', 'wrist'],
  },
  {
    id: 'hinge', name: '徒手髖鉸鏈', code: 'HINGE CRAFT', target: '臀部 · 腿後側 · 動作控制', image: images.hinge, level: '入門',
    steps: ['雙腳與髖同寬，膝蓋微彎但不深蹲。', '把臀部向後推，胸口自然前傾。', '背部保持長直，直到感到大腿後側輕微拉伸。', '腳掌發力，收緊臀部回到站立。'],
    mistakes: ['低頭圓背', '膝蓋彎得太深變成深蹲', '急著回到站立，沒有控制'],
    cautions: ['只做無痛活動幅度。', '腰痛或腿後側劇痛時停止，改做臀橋。', '不要負重；不使用圓背硬拉。'],
    modification: '靠牆做髖向後輕碰動作，減少平衡負擔；腰背不適改做仰臥呼吸。',
    injuryTags: ['back', 'knee'],
  },
  {
    id: 'shoulder', name: '啞鈴肩推', code: 'SKY PRESS', target: '肩膀 · 手臂 · 上背穩定', image: images.shoulder, level: '啞鈴／健身房',
    steps: ['坐穩或站穩，雙腳與髖同寬。', '握輕啞鈴在肩旁，手腕保持中立。', '收緊核心，向上推出至手肘不鎖死。', '呼氣推出，吸氣控制回到肩旁。'],
    mistakes: ['拱腰借力', '手腕過度折曲', '肩膀聳到耳朵'],
    cautions: ['肩膀痛或有傷，改做核心訓練，不要強行上推。', '重量越輕越能練習穩定。', '不要把啞鈴甩向頭頂，避免碰撞。'],
    modification: '無器材時不進行；改成肩胛周圍無痛活動或休息。',
    injuryTags: ['shoulder', 'wrist', 'back'],
  },
  {
    id: 'deadbug', name: '死蟲式核心', code: 'CORE SEAL', target: '腹部 · 核心 · 軀幹控制', image: images.deadbug, level: '入門至進階',
    steps: ['仰臥，雙臂朝天花板，髖與膝彎成 90 度。', '輕收下巴，讓腰背舒服地貼近墊面。', '緩慢伸出對側手和腳，保持腰背穩定。', '回到中間，換另一側；速度慢，不憋氣。'],
    mistakes: ['腰部拱起', '伸手腳太快', '頭部用力抬得太高'],
    cautions: ['腰部不適時只維持姿勢，不伸手腳。', '手臂過頭不舒服時手留在胸口上方。', '若頸痛，頭放在小枕頭上。'],
    modification: '只做交替腳尖輕碰墊面，或縮短伸手腳幅度。',
    injuryTags: [],
  },
  {
    id: 'bridge', name: '臀橋', code: 'HORIZON LIFT', target: '臀部 · 腿後側 · 低衝擊力量', image: images.bridge, level: '入門',
    steps: ['仰臥屈膝，雙腳踩穩，略窄於髖。', '呼氣輕收腹部與臀部，抬髖離地少許。', '保持肩、髖、膝大致成斜線，不要拱腰。', '慢慢放下，在肩背著地時再次開始。'],
    mistakes: ['用力拱腰追高度', '膝蓋向內倒', '腳掌滑動'],
    cautions: ['膝痛時縮小幅度；腰痛時停止。', '使用防滑墊，頭不要抬起。', '不需要追求高橋或極限幅度。'],
    modification: '只做收緊臀部的等長橋，不抬太高；腰背不適改用仰臥呼吸。',
    injuryTags: ['back', 'knee'],
  },
  {
    id: 'walk', name: '低衝擊步行', code: 'ZONE RECOVERY', target: '心肺 · 耐力 · 恢復', image: images.walk, level: '所有程度',
    steps: ['選安全、平坦、光線充足的路線。', '以可說話的節奏步行，肩膀放鬆。', '保持自然呼吸，不追極限速度。', '感覺良好才逐步增加時間。'],
    mistakes: ['在昏暗或車輛附近行走', '忽略胸痛、暈眩或過度氣喘', '把恢復步行當成罰跑'],
    cautions: ['急性不適、胸痛或頭暈時停止活動並尋求協助。', '夜間使用反光衣物，不戴雙耳耳機。', '本日只做能完成的活動，不補跑、不逞強。'],
    modification: '可改為室內原地慢走，扶穩支撐物並使用無障礙坡道。',
    injuryTags: [],
  },
  {
    id: 'rest', name: '呼吸與恢復', code: 'SYSTEM PAUSE', target: '神經系統 · 睡眠 · 恢復', image: images.rest, level: '所有程度',
    steps: ['找舒服坐姿，眼睛可閉上或看地面。', '輕吸氣約 4 秒，再自然呼氣約 6 秒。', '感覺肩膀和下巴放鬆，不強行深呼吸。', '重複直至身體開始放鬆；頭暈便正常呼吸。'],
    mistakes: ['過度用力吸氣', '在呼吸中憋氣', '把休息當作不夠努力'],
    cautions: ['頭暈或喘不過氣時立即停止，改為正常呼吸。', '不做長時間閉氣或水中呼吸練習。', '睡眠不足、生病或急性痛楚時應休息。'],
    modification: '以自然呼吸代替計時，休息也是成長的一部分。',
    injuryTags: [],
  },
];

export const TUTORIAL_MAP = Object.fromEntries(TUTORIALS.map((item) => [item.id, item]));

export const SAFETY_RULES = [
  '若有胸痛、昏厥、呼吸困難、急性關節劇痛，立即停止訓練並尋求專業協助。',
  '先完成 3–5 分鐘輕鬆暖身；有傷患先取得醫生／物理治療師許可。',
  '本遊戲不是醫療建議，也不保證減脂、增肌或任何身形改變。',
  '不與他人比較、不為連勝硬撐；睡眠、飲食與恢復是訓練的一部分。',
];
