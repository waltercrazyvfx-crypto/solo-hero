import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { ArrowUpRight } from 'lucide-react';
import { CutPanel, DataRow, HeroImage, HudBack, MAGENTA, PageFrame, PrimaryButton, ProgressBar, SegControl, SectionLabel, Tag, tapFeedback, useTheme } from '@/game/ui';
import { Image, Pressable, Text, TextInput, View } from '@/game/primitives';
import { TUTORIALS } from '@shared/game/exercises';
import { getBmi, maxDiscipline, matchScore } from '@shared/game/engine';
import { COLORS, HEROES, getHero } from '@shared/game/heroes';
import { usePlayer } from '@/game/player-provider';
import type { HeroId } from '@shared/game/types';

const mono = '"SF Mono", ui-monospace, Menlo, monospace';
const genderLabel = { male: '男性', female: '女性', nonbinary: '非二元', undisclosed: '暫不透露' };
const equipmentLabel = { none: '無器材', dumbbell: '啞鈴', gym: '健身房' };
const experienceLabel = { beginner: '剛起步', intermediate: '有經驗', advanced: '進階' };
const injuryLabel = { knee: '膝蓋', shoulder: '肩膀', back: '腰背', wrist: '手腕' };
type Tab = 'stats' | 'vessel' | 'body' | 'codex' | 'system';

export default function Profile() {
  const { state, level, updateName, failToday, resetAll, prepareContract } = usePlayer();
  const theme = useTheme();
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<Tab>('stats');
  const [nameOpen, setNameOpen] = useState(false);
  const [name, setName] = useState(state.playerName);
  const [candidate, setCandidate] = useState<HeroId | null>(null);
  const [confirmHeroOpen, setConfirmHeroOpen] = useState(false);
  const [failureOpen, setFailureOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  if (!state.profile) return null;
  const userProfile = state.profile;
  const hero = getHero(state.heroId);
  const alreadyCheckedIn = !!state.checkins[state.taskDay];
  const failureTestLabel = alreadyCheckedIn ? '今日已打卡 · 測試示範結算' : '模擬今日未完成結算';
  const failureCopy = alreadyCheckedIn
    ? '今天的訓練已完成，打卡獎勵會保留；將以昨日示範結算扣除 20 EXP、15 紀律 HP，連勝歸零。此操作會影響目前進度並保存至你的裝置。'
    : '今天將扣除 20 EXP、15 紀律 HP，連勝歸零，且今天不能再領取訓練獎勵。此操作會保存至你的裝置。';

  const back = () => navigate('/');
  const saveName = () => { updateName(name); setNameOpen(false); tapFeedback(); };
  const changeHero = () => {
    if (!candidate) return;
    prepareContract({ ...userProfile, focus: getHero(candidate).focus }, candidate, state.playerName);
    setCandidate(null);
    setConfirmHeroOpen(false);
    navigate('/ceremony');
  };
  const confirmFailure = () => { failToday(); setFailureOpen(false); };
  const confirmReset = () => { resetAll(); setResetOpen(false); navigate('/'); };

  const modal = (open: boolean, close: () => void, children: React.ReactNode, accent?: string) => open && (
    <View style={{ position: 'absolute', inset: 0, backgroundColor: '#000000D9', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 22, zIndex: 50 }}>
      <div className="sh-fadein" style={{ display: 'flex', flexDirection: 'column', width: '100%', maxWidth: 420 }}>
        <CutPanel line={accent ?? 'rgba(64,64,78,0.9)'} bracket={accent ?? theme.primary} fill="#0d0d12">
          <View style={{ padding: 22, gap: 8 }}>{children}</View>
        </CutPanel>
      </div>
    </View>
  );

  let dock: React.ReactNode;
  if (tab === 'vessel') {
    dock = candidate ? (
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <PrimaryButton title="取消" secondary onPress={() => setCandidate(null)} style={{ flex: 1 }} />
        <PrimaryButton title={`重新締約 · ${getHero(candidate).name}`} sub="CHANGE AVATAR" onPress={() => setConfirmHeroOpen(true)} style={{ flex: 2 }} />
      </View>
    ) : <PrimaryButton title="返回主基地" secondary onPress={back} />;
  } else if (tab === 'system') {
    dock = (
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <PrimaryButton title="修改代號" onPress={() => { setName(state.playerName); setNameOpen(true); }} style={{ flex: 1 }} />
          <PrimaryButton title={failureTestLabel.split(' · ')[0]} secondary onPress={() => setFailureOpen(true)} style={{ flex: 1 }} />
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="重置示範進度" onPress={() => setResetOpen(true)} style={{ alignItems: 'center', paddingVertical: 6 }}>
          <Text style={{ color: MAGENTA, fontSize: 11 }}>重置示範進度 · 重新轉生</Text>
        </Pressable>
      </View>
    );
  } else {
    dock = <PrimaryButton title="返回主基地" sub="BACK TO BASE" onPress={back} />;
  }

  return (
    <PageFrame
      code="TERM-00"
      page="SYS"
      title="英雄終端"
      sub={`PLAYER TERMINAL · ${state.playerName} · LV.${String(level.level).padStart(2, '0')}`}
      vertical="終端"
      accent={theme.primary}
      noTabBar
      back={<HudBack onClick={back} label="主基地" />}
      right={<span style={{ color: theme.primary }}>{matchScore(userProfile, state.heroId)}% MATCH</span>}
      dock={dock}
    >
      <CutPanel style={{ flexShrink: 0 }} line={`${theme.primary}55`}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8 }}>
          <View style={{ width: 76, height: 84, position: 'relative', background: `radial-gradient(circle, ${theme.soft}, #07070b)`, flexShrink: 0, clipPath: 'polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)' }}>
            <HeroImage heroId={state.heroId} contained />
          </View>
          <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
            <Text numberOfLines={1} style={{ color: COLORS.text, fontSize: 20, fontWeight: 900, letterSpacing: 1.5 }}>{hero.name}</Text>
            <Text style={{ color: theme.primary, fontSize: 9, fontFamily: mono, letterSpacing: 1.2 }}>{hero.code} · {hero.title}</Text>
            <Text numberOfLines={1} style={{ color: '#9a9aa8', fontSize: 10 }}>{hero.physique}</Text>
            <View style={{ flexDirection: 'row', gap: 4, marginTop: 2, flexWrap: 'wrap' }}>
              {hero.traits.map((t) => <Tag key={t} label={t} />)}
              <Tag label={`PRESENTATION · ${genderLabel[userProfile.gender]}`} active />
            </View>
          </View>
        </View>
      </CutPanel>
      <SegControl value={tab} options={[{ value: 'stats', label: '屬性' }, { value: 'vessel', label: '化身' }, { value: 'body', label: '數據' }, { value: 'codex', label: '圖鑑' }, { value: 'system', label: '系統' }]} onChange={setTab} accent={theme.primary} />

      {tab === 'stats' && (
        <View style={{ flex: 1, minHeight: 0, gap: 10 }}>
          <CutPanel>
            <View style={{ padding: '12px 14px', gap: 8 }}>
              <SectionLabel index="XP" title="HERO EXP" code={`TOTAL ${state.totalExp}`} right={<Text style={{ fontFamily: mono, fontSize: 11, color: theme.primary }}>{level.xp} / {level.next}</Text>} accent={theme.primary} />
              <ProgressBar value={level.xp / level.next} />
            </View>
          </CutPanel>
          <CutPanel style={{ flex: 1, minHeight: 0 }}>
            <View style={{ padding: '8px 14px', flex: 1, minHeight: 0, overflow: 'auto' }}>
              <SectionLabel index="A" title="英雄屬性" code="ATTRIBUTES" accent={theme.primary} />
              <DataRow label="力量 POWER" value={`LV.${state.attributes.power} · STR ${24 + state.attributes.power * 2}`} />
              <DataRow label="敏捷 AGILITY" value={`LV.${state.attributes.agility} · AGI ${22 + state.attributes.agility * 2}`} />
              <DataRow label="體質 VITALITY" value={`LV.${state.attributes.vitality} · VIT ${24 + state.attributes.vitality * 2}`} />
              <DataRow label="紀律 DISCIPLINE" value={`${state.discipline} / ${maxDiscipline(level.level, state.attributes.vitality)}`} />
              <DataRow label="連勝 / 最佳" value={`${state.streak} / ${state.bestStreak} 天`} />
              <DataRow label="HERO SP" value={String(state.sp)} />
              <Text style={{ color: '#8b8b98', fontSize: 10, lineHeight: '16px', marginTop: 6 }}>力量、敏捷、體質是遊戲屬性，不代表真實身體能力。升級請到 BOSS 頁面使用 HERO SP。</Text>
            </View>
          </CutPanel>
        </View>
      )}

      {tab === 'vessel' && (
        <View style={{ flex: 1, minHeight: 0 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6, overflow: 'auto', minHeight: 0, flex: 1, alignContent: 'start' }}>
            {HEROES.map((item) => {
              const isCurrent = state.heroId === item.id;
              const isCand = candidate === item.id;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={`選擇${item.name}`}
                  accessibilityState={{ selected: isCurrent }}
                  onPress={() => { tapFeedback(); setCandidate(isCand ? null : item.id); }}
                  style={{
                    height: 92, padding: 4, alignItems: 'center', gap: 2, background: isCand ? `${item.theme.primary}22` : 'rgba(10,10,15,0.92)',
                    borderWidth: 1, borderStyle: 'solid', borderLeftColor: isCand ? item.theme.primary : isCurrent ? `${item.theme.primary}88` : '#2c2c36', borderRightColor: isCand ? item.theme.primary : isCurrent ? `${item.theme.primary}88` : '#2c2c36', borderBottomColor: isCand ? item.theme.primary : isCurrent ? `${item.theme.primary}88` : '#2c2c36',
                    borderTopWidth: 3, borderTopColor: item.theme.primary, clipPath: 'polygon(0 0, 100% 0, 100% calc(100% - 9px), calc(100% - 9px) 100%, 0 100%)',
                  }}
                >
                  <View style={{ flex: 1, width: '100%', position: 'relative', minHeight: 0 }}>
                    <HeroImage heroId={item.id} contained />
                  </View>
                  <Text numberOfLines={1} style={{ color: isCand ? item.theme.primary : COLORS.text, fontSize: 9, fontWeight: 800, maxWidth: '100%' }}>{item.name.replace(/型$/, '')}</Text>
                  <Text style={{ fontFamily: mono, fontSize: 7, color: '#6b6b78' }}>{isCurrent ? '● CURRENT' : `${matchScore(userProfile, item.id)}%`}</Text>
                </Pressable>
              );
            })}
          </div>
          <Text style={{ color: '#8b8b98', fontSize: 10, marginTop: 6, flexShrink: 0 }}>
            {candidate ? `已選：${getHero(candidate).name} · ${getHero(candidate).physique}` : '點選化身以更換目標。更換需再次完成契約儀式，EXP、連勝及隊伍保留。'}
          </Text>
        </View>
      )}

      {tab === 'body' && (
        <CutPanel style={{ flex: 1, minHeight: 0 }}>
          <View style={{ padding: '8px 14px', flex: 1, minHeight: 0, overflow: 'auto' }}>
            <SectionLabel index="B" title="身體座標" code="LOCAL ONLY · 本機保存" accent={theme.primary} />
            <DataRow label="身份呈現" value={genderLabel[userProfile.gender]} />
            <DataRow label="年齡" value={`${userProfile.age} 歲`} />
            <DataRow label="身高 / 體重" value={`${userProfile.heightCm} cm / ${userProfile.weightKg} kg`} />
            <DataRow label="體脂參考" value={userProfile.bodyFat === undefined ? '未填寫' : `${userProfile.bodyFat}%`} />
            <DataRow label="BMI 輕量參考" value={getBmi(userProfile).toFixed(1)} />
            <DataRow label="經驗 / 器材" value={`${experienceLabel[userProfile.experience]} / ${equipmentLabel[userProfile.equipment]}`} />
            <DataRow label="可用時間" value={`${userProfile.minutes} 分鐘 · ${userProfile.daysPerWeek} 天 / 週`} />
            <DataRow label="傷患替代" value={userProfile.injuries.length ? userProfile.injuries.map((item) => injuryLabel[item]).join('、') : '目前無不適'} />
            <Text style={{ color: '#8b8b98', fontSize: 10, lineHeight: '16px', marginTop: 8 }}>BMI 只作身高體重比參考，不是健康評分。身體數據只留在本機；隊伍只共享遊戲暱稱與進度。</Text>
          </View>
        </CutPanel>
      )}

      {tab === 'codex' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gridTemplateRows: 'repeat(3, 1fr)', gap: 6, flex: 1, minHeight: 0 }}>
          {TUTORIALS.map((tutorial) => (
            <Pressable key={tutorial.id} accessibilityRole="button" accessibilityLabel={`查看${tutorial.name}教學`} onPress={() => navigate(`/tutorial/${tutorial.id}`)}
              style={{ position: 'relative', minHeight: 0, border: '1px solid #2c2c36', background: '#0a0a0f', overflow: 'hidden', clipPath: 'polygon(0 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%)' }}>
              <Image source={tutorial.image} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} contentFit="cover" />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 30%, rgba(6,6,10,0.92))' }} />
              <span className="sh-corner-label" style={{ left: 6, top: 5, color: theme.primary }}>{tutorial.code}</span>
              <ArrowUpRight size={12} color={theme.primary} style={{ position: 'absolute', right: 6, top: 5 }} />
              <View style={{ position: 'absolute', left: 7, right: 6, bottom: 6, gap: 1 }}>
                <Text style={{ color: COLORS.text, fontSize: 11, fontWeight: 800 }}>{tutorial.name}</Text>
                <Text numberOfLines={1} style={{ color: '#8b8b98', fontSize: 8 }}>{tutorial.target}</Text>
              </View>
            </Pressable>
          ))}
        </div>
      )}

      {tab === 'system' && (
        <CutPanel style={{ flex: 1, minHeight: 0 }}>
          <View style={{ padding: '8px 14px', flex: 1, minHeight: 0, overflow: 'auto' }}>
            <SectionLabel index="S" title="成長實驗室" code="TEST MODE" accent={theme.primary} />
            <Text style={{ color: '#9a9aa8', fontSize: 11, lineHeight: '18px' }}>「{failureTestLabel}」會立即測試紅光警告 → EXP −20 → 連勝中斷 → 紀律 HP −15。完成今日打卡後，會改用昨日示範結算，保留今天的訓練獎勵。</Text>
            <Text style={{ color: '#9a9aa8', fontSize: 11, lineHeight: '18px', marginTop: 8 }}>「重置示範進度」會清除個人等級、訓練與屬性；已加入的隊伍資料保留，可到隊伍頁退出。</Text>
            <SectionLabel index="I" title="包容與安全" code="INCLUSION" accent={theme.primary} />
            <Text style={{ color: '#9a9aa8', fontSize: 11, lineHeight: '18px' }}>任何性別都可以選擇任意英雄、屬性與身形目標。所有訓練以你的身體條件為準；懷孕、康復期或慢性病等情況，請先諮詢專業人員。</Text>
            <Text style={{ color: '#6b6b78', fontFamily: mono, fontSize: 8, letterSpacing: 1, marginTop: 12 }}>SOLO / HERO · VERSION 1.2 · WEB BUILD · GUEST PLAYER PROFILE</Text>
            <Text style={{ color: '#6b6b78', fontSize: 9, lineHeight: '15px', marginTop: 6 }}>英雄化身只作訓練靈感；角色名稱與形象屬其各自權利人，非任何官方授權。動態效果會遵循裝置的「減少動態」設定。</Text>
          </View>
        </CutPanel>
      )}

      {modal(nameOpen, () => setNameOpen(false), (
        <>
          <Text style={{ color: '#8b8b98', fontFamily: mono, fontSize: 9, letterSpacing: 2 }}>UPDATE CALLSIGN</Text>
          <Text style={{ color: COLORS.text, fontSize: 22, fontWeight: 900 }}>更新英雄代號</Text>
          <Text style={{ color: '#9a9aa8', fontSize: 12 }}>隊友會看到這個暱稱，不包含真實姓名或健康資料。</Text>
          <TextInput value={name} onChangeText={setName} maxLength={20} placeholder="無名英雄" placeholderTextColor="#5d5d6c" selectionColor={theme.primary}
            style={{ color: COLORS.text, font: `700 18px/1.3 ${mono}`, minHeight: 52, borderBottom: `1px solid ${theme.primary}` }} />
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
            <PrimaryButton title="取消" secondary onPress={() => setNameOpen(false)} style={{ flex: 1 }} />
            <PrimaryButton title="保存代號" onPress={saveName} style={{ flex: 1 }} />
          </View>
        </>
      ))}

      {modal(confirmHeroOpen && !!candidate, () => setConfirmHeroOpen(false), candidate ? (
        <>
          <Text style={{ color: getHero(candidate).theme.primary, fontFamily: mono, fontSize: 9, letterSpacing: 2 }}>CHANGE YOUR AVATAR</Text>
          <Text style={{ color: COLORS.text, fontSize: 22, fontWeight: 900 }}>{getHero(candidate).name}</Text>
          <Text style={{ color: '#9a9aa8', fontSize: 12, lineHeight: '19px' }}>更換目標化身會再次進行契約儀式，並更新介面主題與訓練重點。目前的 EXP、連勝及隊伍不變。</Text>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
            <PrimaryButton title="暫時不換" secondary onPress={() => setConfirmHeroOpen(false)} style={{ flex: 1 }} />
            <PrimaryButton title="重新締約" onPress={changeHero} style={{ flex: 1 }} />
          </View>
        </>
      ) : null, candidate ? getHero(candidate).theme.primary : undefined)}

      {modal(failureOpen, () => setFailureOpen(false), (
        <>
          <Text style={{ color: COLORS.danger, fontFamily: mono, fontSize: 9, letterSpacing: 2 }}>CONTRACT INTERRUPTED</Text>
          <Text style={{ color: COLORS.text, fontSize: 22, fontWeight: 900 }}>確認模擬失敗結算？</Text>
          <Text style={{ color: '#9a9aa8', fontSize: 12, lineHeight: '19px' }}>{failureCopy}</Text>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
            <PrimaryButton title="取消" secondary onPress={() => setFailureOpen(false)} style={{ flex: 1 }} />
            <PrimaryButton title="確認測試" onPress={confirmFailure} style={{ flex: 1 }} />
          </View>
        </>
      ), '#FF6A7599')}

      {modal(resetOpen, () => setResetOpen(false), (
        <>
          <Text style={{ color: COLORS.text, fontSize: 22, fontWeight: 900 }}>重新轉生？</Text>
          <Text style={{ color: '#9a9aa8', fontSize: 12, lineHeight: '19px' }}>將清除你的身體資料、等級、EXP、SP、連勝、屬性及 BOSS 輸出。隊伍身份會保留，建議先到隊伍頁退出。此操作不可復原。</Text>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
            <PrimaryButton title="保留現在的我" secondary onPress={() => setResetOpen(false)} style={{ flex: 1 }} />
            <PrimaryButton title="重新開始" onPress={confirmReset} style={{ flex: 1 }} />
          </View>
        </>
      ))}
    </PageFrame>
  );
}
