import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { ArrowUpRight, CheckCircle2, ChevronLeft } from 'lucide-react';
import { DataRow, GhostButton, HeroImage, PageShell, Panel, PrimaryButton, ProgressBar, ScanOverlay, SectionLabel, Tag, tapFeedback, useTheme } from '@/game/ui';
import { Pressable, ScrollView, Text, TextInput, View, type StyleInput } from '@/game/primitives';
import { TUTORIALS } from '@shared/game/exercises';
import { getBmi, maxDiscipline, matchScore } from '@shared/game/engine';
import { COLORS, HEROES, getHero } from '@shared/game/heroes';
import { usePlayer } from '@/game/player-provider';
import type { HeroId } from '@shared/game/types';

const mono = 'ui-monospace, SFMono-Regular, Menlo, monospace';
const genderLabel = { male: '男性', female: '女性', nonbinary: '非二元', undisclosed: '暫不透露' };
const equipmentLabel = { none: '無器材', dumbbell: '啞鈴', gym: '健身房' };
const experienceLabel = { beginner: '剛起步', intermediate: '有經驗', advanced: '進階' };
const injuryLabel = { knee: '膝蓋', shoulder: '肩膀', back: '腰背', wrist: '手腕' };

export default function Profile() {
  const { state, level, updateName, failToday, resetAll, prepareContract } = usePlayer();
  const theme = useTheme();
  const [, navigate] = useLocation();
  const [nameOpen, setNameOpen] = useState(false);
  const [name, setName] = useState(state.playerName);
  const [candidate, setCandidate] = useState<HeroId | null>(null);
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
    navigate('/ceremony');
  };
  const confirmFailure = () => { failToday(); setFailureOpen(false); };
  const confirmReset = () => { resetAll(); setResetOpen(false); navigate('/'); };

  const modal = (open: boolean, close: () => void, children: React.ReactNode, accent?: string) => open && (
    <View style={styles.backdrop}>
      <View className="sh-fadein" style={[styles.modal, accent ? { borderColor: accent } : null]}>{children}</View>
    </View>
  );

  return (
    <PageShell>
      <ScrollView contentContainerStyle={styles.content} className="rn-scroll">
        <View style={styles.topbar}>
          <Pressable accessibilityRole="button" accessibilityLabel="返回主基地" onPress={back} style={{ padding: 8 }}>
            <ChevronLeft size={28} color={COLORS.text} />
          </Pressable>
          <Text style={styles.kicker}>PLAYER TERMINAL · 英雄終端</Text>
          <View style={{ width: 44 }} />
        </View>

        <View style={styles.heroStage}>
          <HeroImage heroId={state.heroId} position="top" />
          <ScanOverlay />
          <View style={styles.heroOverlay}>
            <Tag label={`${hero.code} · AVATAR`} active />
            <Text style={styles.heroName}>{hero.name}</Text>
            <Text style={styles.muted}>{hero.title} · {hero.physique}</Text>
            <Text style={[styles.heroStyle, { color: theme.primary }]}>{hero.styleLabel}</Text>
          </View>
        </View>

        <View style={styles.identityRow}>
          <View>
            <Text style={styles.playerName}>{state.playerName}</Text>
            <Text style={styles.muted}>LV.{level.level} · 從 {state.createdAt.slice(0, 10)} 開始的契約</Text>
          </View>
          <GhostButton title="修改代號" onPress={() => { setName(state.playerName); setNameOpen(true); }} />
        </View>

        <Panel>
          <View style={styles.levelRow}>
            <Text style={styles.sectionCode}>HERO EXP</Text>
            <Text style={[styles.codeValue, { color: theme.primary }]}>{level.xp} / {level.next}</Text>
          </View>
          <ProgressBar value={level.xp / level.next} />
          <View style={styles.miniStats}>
            <View><Text style={styles.miniValue}>{state.totalExp}</Text><Text style={styles.muted}>總 EXP</Text></View>
            <View><Text style={styles.miniValue}>{state.streak}</Text><Text style={styles.muted}>連勝</Text></View>
            <View><Text style={styles.miniValue}>{state.bestStreak}</Text><Text style={styles.muted}>最佳連勝</Text></View>
            <View><Text style={[styles.miniValue, { color: COLORS.gold }]}>{state.sp}</Text><Text style={styles.muted}>HERO SP</Text></View>
          </View>
        </Panel>

        <SectionLabel title="英雄屬性" />
        <Panel>
          <DataRow label="力量 POWER" value={`LV.${state.attributes.power} · STR ${24 + state.attributes.power * 2}`} />
          <DataRow label="敏捷 AGILITY" value={`LV.${state.attributes.agility} · AGI ${22 + state.attributes.agility * 2}`} />
          <DataRow label="體質 VITALITY" value={`LV.${state.attributes.vitality} · VIT ${24 + state.attributes.vitality * 2}`} />
          <DataRow label="紀律 DISCIPLINE" value={`${state.discipline} / ${maxDiscipline(level.level, state.attributes.vitality)}`} />
          <DataRow label="英雄目標契合度" value={`${matchScore(userProfile, state.heroId)}%`} />
          <Text style={styles.muted}>力量、敏捷、體質是遊戲屬性，不代表真實身體能力。升級請到 BOSS 頁面使用 HERO SP。</Text>
        </Panel>

        <SectionLabel title="你的身形與戰衣參考" />
        <Text style={styles.muted}>{hero.bodyRef}</Text>
        <Text style={styles.costumeText}>{hero.costume}</Text>
        <View style={styles.heroGrid}>
          {HEROES.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={`選擇${item.name}目標`}
              onPress={() => { tapFeedback(); setCandidate(item.id); }}
              style={({ pressed }: { pressed: boolean }) => [styles.heroOption, { borderColor: state.heroId === item.id ? item.theme.primary : COLORS.line, opacity: pressed ? 0.7 : 1 }]}
            >
              <View style={styles.optionImage}><HeroImage heroId={item.id} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.optionName}>{item.name}</Text>
                <Text style={styles.muted}>{item.region} · {item.physique}</Text>
                <Text style={[styles.optionStyle, { color: item.theme.primary }]}>{item.styleLabel}</Text>
                <Text style={[styles.optionMatch, { color: item.theme.primary }]}>{matchScore(userProfile, item.id)}% MATCH</Text>
              </View>
              {state.heroId === item.id && <CheckCircle2 size={21} color={item.theme.primary} />}
            </Pressable>
          ))}
        </View>
        <Text style={styles.muted}>更換英雄需再次完成契約儀式。介面配色、目標與訓練會同步更新；進度保留。</Text>

        <SectionLabel title="身體座標 · 裝置本機保存" />
        <Panel>
          <DataRow label="身份呈現" value={genderLabel[state.profile.gender]} />
          <DataRow label="年齡" value={`${state.profile.age} 歲`} />
          <DataRow label="身高 / 體重" value={`${state.profile.heightCm} cm / ${state.profile.weightKg} kg`} />
          <DataRow label="體脂參考" value={state.profile.bodyFat === undefined ? '未填寫' : `${state.profile.bodyFat}%`} />
          <DataRow label="BMI 輕量參考" value={getBmi(state.profile).toFixed(1)} />
          <DataRow label="經驗 / 器材" value={`${experienceLabel[state.profile.experience]} / ${equipmentLabel[state.profile.equipment]}`} />
          <DataRow label="可用時間" value={`${state.profile.minutes} 分鐘 · ${state.profile.daysPerWeek} 天 / 週`} />
          <DataRow label="傷患替代" value={state.profile.injuries.length ? state.profile.injuries.map((item) => injuryLabel[item]).join('、') : '目前無不適'} />
          <Text style={styles.muted}>BMI 只作身高體重比參考，不是健康評分。我們不以低體脂、極端節食或超高強度作目標。需要調整身體數據，可重新轉生。</Text>
        </Panel>

        <SectionLabel title="動作圖鑑 · 教學與安全" />
        <Text style={styles.muted}>先看動作細節、常見錯誤與替代版本，再開始今天的訓練。</Text>
        <View style={styles.tutorialGrid}>
          {TUTORIALS.map((tutorial) => (
            <Pressable key={tutorial.id} accessibilityRole="button" accessibilityLabel={`查看${tutorial.name}教學`} onPress={() => navigate(`/tutorial/${tutorial.id}`)} style={styles.tutorial}>
              <View style={{ flex: 1 }}>
                <Text style={styles.tutorialCode}>{tutorial.code}</Text>
                <Text style={styles.tutorialName}>{tutorial.name}</Text>
                <Text style={styles.muted}>{tutorial.target}</Text>
              </View>
              <ArrowUpRight size={19} color={theme.primary} />
            </Pressable>
          ))}
        </View>

        <SectionLabel title="成長實驗室 · 測試模式" />
        <Panel>
          <Text style={styles.safetyHeading}>模擬任務失敗</Text>
          <Text style={styles.muted}>立即測試「紅光警告 → EXP −20 → 連勝中斷 → 紀律 HP −15」。完成今日打卡後，會改用昨日示範結算，保留今天的訓練獎勵。</Text>
          <PrimaryButton title={failureTestLabel} secondary onPress={() => setFailureOpen(true)} style={{ marginTop: 16, borderColor: COLORS.danger }} />
          <GhostButton title="重置示範進度 · 重新轉生" onPress={() => setResetOpen(true)} style={{ marginTop: 12 }} />
          <Text style={styles.muted}>重置會清除個人等級、訓練與屬性；已加入的隊伍資料保留，可到隊伍頁退出。</Text>
        </Panel>

        <SectionLabel title="包容與安全" />
        <Text style={styles.muted}>無論男性、女性或非二元，都可以選擇任意英雄、屬性與身形目標。我們不把英雄分成「男生的角色」或「女生的角色」。所有訓練都應以你的身體條件為準；懷孕、康復期或慢性病等情況，請先諮詢專業人員。</Text>

        <View style={styles.about}>
          <Text style={styles.kicker}>SOLO / HERO · YOUR OWN HEROIC STORY</Text>
          <Text style={styles.muted}>英雄戰衣參考歐美與日式經典類型，以原創徽記、服裝剪裁及雙語誓言建立獨立角色。不直接複製既有英雄、品牌、武器或官方台詞。身體數據不上傳，隊伍只共享遊戲暱稱與進度。</Text>
          <Text style={styles.muted}>動態效果會遵循裝置的「減少動態」設定；契約頁也提供輕觸締約的無障礙選項。</Text>
          <Text style={styles.muted}>VERSION 1.1 · WEB BUILD · GUEST PLAYER PROFILE</Text>
        </View>
      </ScrollView>

      {modal(nameOpen, () => setNameOpen(false), (
        <>
          <Text style={styles.modalTitle}>更新英雄代號</Text>
          <Text style={styles.muted}>隊友會看到這個暱稱，不包含真實姓名或健康資料。</Text>
          <TextInput value={name} onChangeText={setName} maxLength={20} placeholder="無名英雄" placeholderTextColor="#687B92" selectionColor={theme.primary} style={[styles.input, { borderColor: theme.primary }]} />
          <View style={styles.modalActions}>
            <PrimaryButton title="取消" secondary onPress={() => setNameOpen(false)} style={{ flex: 1 }} />
            <PrimaryButton title="保存代號" onPress={saveName} style={{ flex: 1 }} />
          </View>
        </>
      ))}

      {modal(!!candidate, () => setCandidate(null), candidate ? (
        <>
          <Text style={[styles.kicker, { color: getHero(candidate).theme.primary }]}>CHANGE YOUR VESSEL</Text>
          <Text style={styles.modalTitle}>{getHero(candidate).name}</Text>
          <Text style={styles.muted}>更換目標英雄會再次進行全螢幕契約儀式，並隨之更新介面主題與訓練重點。目前的 EXP、連勝及隊伍不變。</Text>
          <View style={styles.modalActions}>
            <PrimaryButton title="暫時不換" secondary onPress={() => setCandidate(null)} style={{ flex: 1 }} />
            <PrimaryButton title="重新締約" onPress={changeHero} style={{ flex: 1 }} />
          </View>
        </>
      ) : null)}

      {modal(failureOpen, () => setFailureOpen(false), (
        <>
          <Text style={[styles.kicker, { color: COLORS.danger }]}>CONTRACT INTERRUPTED</Text>
          <Text style={styles.modalTitle}>確認模擬失敗結算？</Text>
          <Text style={styles.muted}>{failureCopy}</Text>
          <View style={styles.modalActions}>
            <PrimaryButton title="取消" secondary onPress={() => setFailureOpen(false)} style={{ flex: 1 }} />
            <PrimaryButton title="確認測試" onPress={confirmFailure} style={{ flex: 1 }} />
          </View>
        </>
      ), '#FF6A7566')}

      {modal(resetOpen, () => setResetOpen(false), (
        <>
          <Text style={styles.modalTitle}>重新轉生？</Text>
          <Text style={styles.muted}>將清除你的身體資料、等級、EXP、SP、連勝、屬性及 BOSS 輸出。隊伍身份會保留，建議先到隊伍頁退出。此操作不可復原。</Text>
          <View style={styles.modalActions}>
            <PrimaryButton title="保留現在的我" secondary onPress={() => setResetOpen(false)} style={{ flex: 1 }} />
            <PrimaryButton title="重新開始" onPress={confirmReset} style={{ flex: 1 }} />
          </View>
        </>
      ))}
    </PageShell>
  );
}

const styles = {
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 40 },
  topbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  kicker: { color: COLORS.muted, fontFamily: mono, fontSize: 9, letterSpacing: 1.5 },
  heroStage: { position: 'relative', height: 246, borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderStyle: 'solid', borderColor: COLORS.line, backgroundColor: '#0B1727', marginBottom: 20 },
  heroOverlay: { position: 'absolute', bottom: 18, left: 18, right: 18, gap: 8 },
  heroName: { color: COLORS.text, fontSize: 27, fontWeight: 900, marginTop: 8 },
  heroStyle: { fontSize: 10, lineHeight: '15px', fontWeight: 700 },
  muted: { color: COLORS.muted, fontSize: 11, lineHeight: '19px', marginTop: 6 },
  costumeText: { color: COLORS.text, fontSize: 12, lineHeight: '20px', borderTopWidth: 1, borderTopStyle: 'solid', marginTop: 14, paddingTop: 14 },
  identityRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, gap: 10 },
  playerName: { color: COLORS.text, fontSize: 22, fontWeight: 800 },
  levelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 9 },
  sectionCode: { color: COLORS.muted, fontFamily: mono, fontSize: 9 },
  codeValue: { fontFamily: mono, fontSize: 11 },
  miniStats: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 18, paddingTop: 14, borderTopWidth: 1, borderTopStyle: 'solid', borderTopColor: COLORS.line },
  miniValue: { color: COLORS.text, fontFamily: mono, fontSize: 20, fontWeight: 700 },
  heroGrid: { gap: 9, marginVertical: 12 },
  heroOption: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, borderWidth: 1, borderStyle: 'solid', paddingRight: 14, backgroundColor: '#0B1727', overflow: 'hidden' },
  optionImage: { width: 68, height: 100, position: 'relative' },
  optionName: { color: COLORS.text, fontWeight: 800, fontSize: 14 },
  optionStyle: { fontSize: 9, lineHeight: '15px', marginTop: 4 },
  optionMatch: { fontFamily: mono, fontSize: 8, marginTop: 6 },
  tutorialGrid: { gap: 8, marginTop: 12 },
  tutorial: { flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomStyle: 'solid', borderBottomColor: COLORS.line, paddingVertical: 13 },
  tutorialCode: { color: COLORS.muted, fontFamily: mono, fontSize: 8, letterSpacing: 1 },
  tutorialName: { color: COLORS.text, fontWeight: 700, fontSize: 13, marginTop: 5 },
  safetyHeading: { color: COLORS.text, fontWeight: 800, fontSize: 14 },
  about: { marginTop: 24, gap: 10, paddingTop: 20, borderTopWidth: 1, borderTopStyle: 'solid', borderTopColor: COLORS.line },
  backdrop: { position: 'absolute', inset: 0, backgroundColor: '#000000D9', display: 'flex', justifyContent: 'center', padding: 26, zIndex: 50 },
  modal: { backgroundColor: '#0B1727', borderWidth: 1, borderStyle: 'solid', borderColor: COLORS.line, borderRadius: 22, padding: 22 },
  modalTitle: { color: COLORS.text, fontSize: 22, fontWeight: 800, marginTop: 10 },
  input: { color: COLORS.text, fontSize: 17, borderBottomWidth: 1, borderBottomStyle: 'solid', minHeight: 55, marginVertical: 18 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 22 },
} as Record<string, StyleInput>;
