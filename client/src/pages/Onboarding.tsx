import React, { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { Check } from 'lucide-react';
import { CutPanel, FadeIn, GhostButton, HudBack, HudBar, PageShell, Panel, PrimaryButton, ProgressBar, ScanOverlay, SegControl, Spinning, Tag, TitleBand, tapFeedback, useReducedMotion, useTheme } from '@/game/ui';
import { Image, LinearGradient, Pressable, ScrollView, Text, TextInput, View, type StyleInput } from '@/game/primitives';
import { Circle, Svg } from '@/game/svg';
import { SAFETY_RULES } from '@shared/game/exercises';
import { COLORS, DEFAULT_HERO_ID, HEROES, SIGIL_URL, getHero, getHeroImage } from '@shared/game/heroes';
import { matchScore } from '@shared/game/engine';
import { usePlayer } from '@/game/player-provider';
import type { Equipment, Experience, Focus, Gender, HeroId, Injury, PlayerProfile } from '@shared/game/types';

const mono = 'ui-monospace, SFMono-Regular, Menlo, monospace';
const DEFAULT_PROFILE: PlayerProfile = { age: 28, heightCm: 170, weightKg: 65, bodyFat: undefined, gender: 'undisclosed', experience: 'beginner', daysPerWeek: 3, minutes: 25, equipment: 'none', injuries: [], focus: 'athletic', safetyAccepted: false };

function ScanField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

function Choices<T extends string | number>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (value: T) => void }) {
  const theme = useTheme();
  return (
    <View style={styles.choices}>
      {options.map((option) => (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: value === option.value }}
          key={String(option.value)}
          onPress={() => { tapFeedback(); onChange(option.value); }}
          className={value === option.value ? 'sh-opt on' : 'sh-opt'}
          style={({ pressed }: { pressed: boolean }) => [styles.choice, { ['--opt' as string]: theme.primary, borderColor: value === option.value ? theme.primary : 'rgba(72,72,86,0.9)', backgroundColor: value === option.value ? theme.primary : 'rgba(10,10,15,0.7)', opacity: pressed ? 0.7 : 1 }]}
        >
          <Text style={[styles.choiceText, { color: value === option.value ? '#06060a' : COLORS.muted }]}>{option.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function BodyScan({ profile }: { profile: PlayerProfile }) {
  const theme = useTheme();
  return (
    <View style={styles.scanBox}>
      <ScanOverlay />
      <View style={{ padding: 16 }}>
        <Text style={[styles.scanCode, { color: theme.primary }]}>LIFE SIGNAL / SYNCING</Text>
        <Text style={styles.scanTitle}>身體座標登錄</Text>
        <Text style={styles.scanSub}>數據僅存於此裝置 · 不作醫療判斷</Text>
        <View style={styles.scanPills}>
          <Tag label={`${profile.age} YEARS`} active />
          <Tag label={`${profile.heightCm} CM`} />
          <Tag label={`${profile.weightKg} KG`} />
        </View>
      </View>
      <div
        key={`${profile.age}-${profile.heightCm}-${profile.weightKg}`}
        className="sh-laser"
        style={{ position: 'absolute', left: 16, right: 16, top: 20, height: 1, opacity: 0.65, backgroundColor: theme.primary, boxShadow: `0 0 12px ${theme.primary}` }}
      />
    </View>
  );
}

function TransferAnimation({ onDone }: { onDone: () => void }) {
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    const timeout = window.setTimeout(onDone, reducedMotion ? 1400 : 4200);
    return () => window.clearTimeout(timeout);
  }, [onDone, reducedMotion]);
  return (
    <View style={styles.transfer} className="sh-transfer-shell">
      <div className="sh-transfer-noise" aria-hidden="true" />
      <div className="sh-transfer-corners" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="sh-transfer-topline"><span>REINCARNATION PROTOCOL</span><b>SYNC // 04</b></div>
      <View style={styles.transferTitle}>
        <Text style={styles.transferKicker}>REINCARNATION PROTOCOL</Text>
        <Text style={styles.transferHeading}>轉生座標計算中</Text>
      </View>
      <View style={styles.gate} className="sh-transfer-gate">
        <Spinning duration={12000} style={{ position: 'absolute' }}>
          <Svg width="300" height="300" viewBox="0 0 300 300">
            <Circle cx="150" cy="150" r="142" fill="none" stroke="#72E6FF" strokeOpacity=".28" strokeDasharray="20 40" strokeWidth="1" />
            <Circle cx="150" cy="150" r="112" fill="none" stroke="#72E6FF" strokeOpacity=".2" strokeDasharray="1 9" />
            <Circle cx="150" cy="150" r="84" fill="none" stroke="#72E6FF" strokeOpacity=".15" />
          </Svg>
        </Spinning>
        <div className="sh-transfer-orbit orbit-a" />
        <div className="sh-transfer-orbit orbit-b" />
        <div className="sh-pulse" style={{ position: 'absolute', width: 170, height: 170, borderRadius: 85, backgroundColor: '#72E6FF22', pointerEvents: 'none' }} />
        <Image source={SIGIL_URL} style={{ width: 210, height: 210, position: 'relative' }} contentFit="contain" />
        <div style={{ position: 'absolute', width: 230, height: 1, backgroundColor: '#72E6FF', opacity: 0.5, bottom: 32 }} />
        <div className="sh-transfer-crosshair" aria-hidden="true"><i /><i /><i /><i /></div>
      </View>
      <View style={{ alignItems: 'center', gap: 14 }}>
        <Text style={styles.transferLine}>{'>'} 你的身體，就是通往新世界的鑰匙。</Text>
        <Text style={styles.transferCode}>SELF. STRENGTH. POSSIBILITY.</Text>
        <View style={{ width: 260 }}><FadeIn><ProgressBar value={1} /></FadeIn></View>
      </View>
      <div className="sh-transfer-status" aria-hidden="true"><span>BODY</span><i /><span>FOCUS</span><i /><span>OATH</span><i /><b>READY</b></div>
    </View>
  );
}

function HeroSelect({ profile, onContinue, onBack }: { profile: PlayerProfile; onContinue: (id: HeroId) => void; onBack: () => void }) {
  const [selected, setSelected] = useState<HeroId>(DEFAULT_HERO_ID);
  const hero = getHero(selected);
  return (
    <PageShell>
      <div className="sh-page">
        <HudBar code="03/04 · VESSEL" page="選英雄" right={<HudBack onClick={onBack} label="數據" />} />
        <TitleBand title="選擇英雄化身" sub={`CHOOSE THE BODY YOU WANT TO BUILD · ${HEROES.length} 個座標`} accent={hero.theme.primary} />
        <div className="sh-page-body" style={{ gap: 8 }}>
          <div className="sh-hero-grid">
            {HEROES.map((item) => {
              const on = selected === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={on ? 'sh-hero-tile on' : 'sh-hero-tile'}
                  aria-pressed={on}
                  aria-label={`選擇${item.name}`}
                  onClick={() => { tapFeedback(); setSelected(item.id); }}
                  style={{ ['--ht' as string]: item.theme.primary }}
                >
                  <Image source={getHeroImage(item.id)} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} contentFit="cover" contentPosition="top" />
                  <LinearGradient colors={['transparent', 'rgba(4,4,7,0.15)', 'rgba(4,4,7,0.92)']} locations={[0, 0.55, 1]} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
                  <span className="sh-hero-tile-code">{item.code}</span>
                  <span className="sh-hero-tile-name">{item.name.replace(/型$/, '')}</span>
                  {on && <span className="sh-hero-tile-tick">SELECTED</span>}
                </button>
              );
            })}
          </div>
          <div className="sh-fadein" key={hero.id} style={{ flexShrink: 0, position: 'relative', padding: 1, clipPath: 'polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)', background: `${hero.theme.primary}99` }}>
            <div style={{ padding: '10px 12px 11px', display: 'flex', flexDirection: 'column', gap: 4, background: `linear-gradient(180deg, ${hero.theme.soft} 0%, rgba(6,6,10,0.96) 60%)`, clipPath: 'polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)', boxShadow: `inset 0 0 30px ${hero.theme.primary}22` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontFamily: mono, fontSize: 9, letterSpacing: 1.6, color: hero.theme.primary }}>{hero.code} · {hero.styleLabel}</span>
                <span style={{ marginLeft: 'auto', fontFamily: mono, fontSize: 10, fontWeight: 700, color: hero.theme.primary }}>{matchScore(profile, selected)}% MATCH</span>
              </div>
              <div style={{ color: COLORS.text, fontSize: 17, fontWeight: 800, letterSpacing: 1 }}>{hero.name}<span style={{ color: COLORS.muted, fontSize: 11, fontWeight: 500, letterSpacing: 0 }}>　{hero.title}</span></div>
              <div className="sh-hero-detail-quote" style={{ color: '#b9b9c6', fontSize: 12, lineHeight: '19px', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>「{hero.quoteZh}」</div>
              <div className="sh-hide-short" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 2 }}>{hero.traits.slice(0, 3).map((trait) => <Tag key={trait} label={trait} active />)}</div>
            </div>
          </div>
        </div>
        <div className="sh-dock" style={{ ['--dock-accent' as string]: hero.theme.primary, marginBottom: 'max(10px, env(safe-area-inset-bottom))' }}>
          <PrimaryButton title="確認目標 · 啟動英雄契約" sub="HERO CONTRACT / READY" onPress={() => onContinue(selected)} />
          <Text style={styles.small}>英雄化身只作訓練靈感 · 非任何角色官方授權 · 不以極端身形或節食為訓練目標</Text>
        </div>
      </div>
    </PageShell>
  );
}

export default function Onboarding() {
  const theme = useTheme();
  const { state, prepareContract } = usePlayer();
  const [, navigate] = useLocation();
  const [step, setStep] = useState(0);
  const [bodyTab, setBodyTab] = useState<'body' | 'goal' | 'gear' | 'safe'>('body');
  const [rejected, setRejected] = useState(false);
  const [paused, setPaused] = useState(false);
  const [name, setName] = useState(state.playerName === '無名英雄' ? '' : state.playerName);
  const [profile, setProfile] = useState<PlayerProfile>({ ...DEFAULT_PROFILE });
  const [error, setError] = useState('');
  const [transferring, setTransferring] = useState(false);
  const update = <K extends keyof PlayerProfile>(key: K, value: PlayerProfile[K]) => setProfile((prev) => ({ ...prev, [key]: value }));

  const finishHero = (heroId: HeroId) => {
    prepareContract({ ...profile, focus: getHero(heroId).focus }, heroId, name);
    navigate('/ceremony');
  };
  const confirmBody = () => {
    const bmi = profile.weightKg / ((profile.heightCm / 100) ** 2);
    if (profile.age < 18 || profile.age > 99 || profile.heightCm < 100 || profile.heightCm > 230 || profile.weightKg < 25 || profile.weightKg > 300) { setError('請輸入有效資料：18–99 歲、身高 100–230 cm、體重 25–300 kg。'); return; }
    if (profile.bodyFat !== undefined && (Number.isNaN(profile.bodyFat) || profile.bodyFat < 3 || profile.bodyFat > 70)) { setError('體脂可留空；如填寫，請輸入 3–70%。'); return; }
    if (bmi < 13 || bmi > 50) { setError('此體重與身高組合需要專業評估。請先諮詢醫生，再調整目標與訓練強度。'); return; }
    if (!profile.safetyAccepted) { setError('請先閱讀並同意安全原則，才能開始契約。'); return; }
    setError('');
    setTransferring(true);
  };

  if (transferring) {
    return (
      <View style={styles.screen}>
        <TransferAnimation onDone={() => { setTransferring(false); setStep(2); }} />
      </View>
    );
  }

  if (paused) {
    return (
      <View style={styles.screen}>
        <View style={styles.restScreen}>
          <Image source={getHeroImage(HEROES[1].id)} contentFit="cover" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '76%', opacity: 0.55 }} />
          <LinearGradient colors={['#050914', 'transparent', '#050914']} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
          <View style={{ marginTop: 'auto', padding: 28, paddingBottom: 36, gap: 18 }}>
            <Text style={styles.kicker}>THE REST AREA · SAFE ZONE</Text>
            <Text style={styles.heading}>異世界，<Text style={{ color: theme.primary }}>也允許你慢慢準備。</Text></Text>
            <Text style={styles.sub}>今天不開始訓練也沒關係。英雄不是天生的，休息與了解自己，也是成為英雄的一部分。</Text>
            <PrimaryButton title="我再想一想" onPress={() => setPaused(false)} />
            <GhostButton title="暫時離開遊戲" onPress={() => setPaused(false)} />
          </View>
        </View>
      </View>
    );
  }

  if (step === 2) {
    return <View style={styles.screen}><HeroSelect profile={profile} onContinue={finishHero} onBack={() => setStep(1)} /></View>;
  }

  if (step === 1) {
    const bmi = profile.heightCm > 0 ? (profile.weightKg / ((profile.heightCm / 100) ** 2)).toFixed(1) : '--';
    const tabs = [
      { value: 'body', label: '身型' },
      { value: 'goal', label: '目標' },
      { value: 'gear', label: '器材' },
      { value: 'safe', label: '安全' },
    ] as const;
    const tabIndex = tabs.findIndex((t) => t.value === bodyTab);
    const nextTab = tabs[tabIndex + 1]?.value as 'goal' | 'gear' | 'safe' | undefined;
    const nextLabel: Record<string, string> = { goal: '訓練目標', gear: '器材傷患', safe: '安全原則' };
    return (
      <PageShell>
        <div className="sh-page">
          <HudBar code="02/04 · BODY" page="座標登錄" right={<HudBack onClick={() => setStep(0)} label="起點" />} />
          <TitleBand title="身體座標登錄" sub="LIFE SIGNAL / SYNCING · 數據只存於此裝置" accent={theme.primary} />
          <div className="sh-page-body" style={{ gap: 8 }}>
            <div className="sh-scanline" style={{ ['--sc' as string]: theme.primary }}>
              <span style={{ fontFamily: mono, fontSize: 9, letterSpacing: 1.6, color: theme.primary }}>AGE {String(profile.age || '--').padStart(2, '0')} · H {profile.heightCm || '--'} · W {profile.weightKg || '--'} · BMI {bmi}</span>
            </div>
            <SegControl value={bodyTab} onChange={setBodyTab} accent={theme.primary} options={tabs.map((t) => ({ value: t.value, label: t.label }))} />
            <ScrollView className="rn-scroll sh-ob-scroll" style={{ flex: 1, minHeight: 0 }} contentContainerStyle={{ paddingBottom: 4 }}>
              {bodyTab === 'body' && (
                <View>
                  <ScanField label="英雄代號 · 顯示暱稱">
                    <TextInput value={name} onChangeText={setName} maxLength={20} placeholder="無名英雄" placeholderTextColor="#687B92" selectionColor={theme.primary} style={styles.compactText} />
                  </ScanField>
                  <View style={{ flexDirection: 'row', gap: 14 }}>
                    <View style={{ flex: 1 }}>
                      <ScanField label="年齡（18–99）">
                        <View style={styles.unitInput}>
                          <TextInput value={profile.age ? String(profile.age) : ''} keyboardType="number-pad" maxLength={2} selectionColor={theme.primary} onChangeText={(text) => update('age', Number(text.replace(/\D/g, '')) || 0)} style={styles.compactNum} />
                          <Text style={styles.unit}>歲</Text>
                        </View>
                      </ScanField>
                    </View>
                    <View style={{ flex: 1 }}>
                      <ScanField label="身高">
                        <View style={styles.unitInput}>
                          <TextInput value={profile.heightCm ? String(profile.heightCm) : ''} keyboardType="decimal-pad" selectionColor={theme.primary} onChangeText={(text) => update('heightCm', Number(text) || 0)} style={styles.compactNum} />
                          <Text style={styles.unit}>cm</Text>
                        </View>
                      </ScanField>
                    </View>
                    <View style={{ flex: 1 }}>
                      <ScanField label="體重">
                        <View style={styles.unitInput}>
                          <TextInput value={profile.weightKg ? String(profile.weightKg) : ''} keyboardType="decimal-pad" selectionColor={theme.primary} onChangeText={(text) => update('weightKg', Number(text) || 0)} style={styles.compactNum} />
                          <Text style={styles.unit}>kg</Text>
                        </View>
                      </ScanField>
                    </View>
                  </View>
                  <ScanField label="體脂率 · 可留空（估算即可）">
                    <View style={styles.unitInput}>
                      <TextInput value={profile.bodyFat === undefined ? '' : String(profile.bodyFat)} keyboardType="decimal-pad" placeholder="不填也沒關係" placeholderTextColor="#687B92" selectionColor={theme.primary} onChangeText={(text) => { const n = Number(text.replace(/[^\d.]/g, '')); update('bodyFat', text && !Number.isNaN(n) ? n : undefined); }} style={styles.compactNum} />
                      <Text style={styles.unit}>%</Text>
                    </View>
                  </ScanField>
                  <ScanField label="身份認同 · 只用於尊重你的呈現偏好">
                    <Choices<Gender> value={profile.gender} onChange={(value) => update('gender', value)} options={[{ value: 'male', label: '男性' }, { value: 'female', label: '女性' }, { value: 'nonbinary', label: '非二元' }, { value: 'undisclosed', label: '不透露' }]} />
                  </ScanField>
                  <View className="sh-note" style={{ ['--nc' as string]: theme.primary }}>
                    <Text style={{ color: theme.primary, fontFamily: mono, fontSize: 9, letterSpacing: 1.6 }}>// SYNC NOTE</Text>
                    <Text style={styles.small}>數據只用來安排合身的任務，不上傳健康資料。你不需要填寫完美數字。</Text>
                  </View>
                </View>
              )}
              {bodyTab === 'goal' && (
                <View>
                  <ScanField label="訓練經驗">
                    <Choices<Experience> value={profile.experience} onChange={(value) => update('experience', value)} options={[{ value: 'beginner', label: '剛起步' }, { value: 'intermediate', label: '有經驗' }, { value: 'advanced', label: '進階' }]} />
                  </ScanField>
                  <ScanField label="身形目標">
                    <Choices<Focus> value={profile.focus} onChange={(value) => update('focus', value)} options={[{ value: 'lean', label: '精實線條' }, { value: 'athletic', label: '運動身形' }, { value: 'strong', label: '力量體格' }]} />
                  </ScanField>
                  <ScanField label="每週可訓練日數">
                    <Choices<number> value={profile.daysPerWeek} onChange={(value) => update('daysPerWeek', value)} options={[2, 3, 4, 5, 6].map((n) => ({ value: n, label: `${n} 天` }))} />
                  </ScanField>
                  <ScanField label="每次願意投入的時間">
                    <Choices<15 | 25 | 40> value={profile.minutes} onChange={(value) => update('minutes', value)} options={[{ value: 15, label: '15 分鐘' }, { value: 25, label: '25 分鐘' }, { value: 40, label: '40 分鐘' }]} />
                  </ScanField>
                </View>
              )}
              {bodyTab === 'gear' && (
                <View>
                  <ScanField label="可用器材">
                    <Choices<Equipment> value={profile.equipment} onChange={(value) => update('equipment', value)} options={[{ value: 'none', label: '無器材' }, { value: 'dumbbell', label: '啞鈴' }, { value: 'gym', label: '健身房' }]} />
                  </ScanField>
                  <ScanField label="目前不適／傷患 · 可多選">
                    <Choices<Injury | 'none'>
                      value={(profile.injuries[0] ?? 'none') as Injury | 'none'}
                      onChange={(value) => update('injuries', value === 'none' ? [] : profile.injuries.includes(value) ? profile.injuries.filter((item) => item !== value) : [...profile.injuries, value])}
                      options={[{ value: 'none', label: '目前無不適' }, { value: 'knee', label: '膝蓋' }, { value: 'shoulder', label: '肩膀' }, { value: 'back', label: '腰背' }, { value: 'wrist', label: '手腕' }]}
                    />
                    {profile.injuries.length > 1 && <Text style={styles.small}>已選：{profile.injuries.map((i) => ({ knee: '膝蓋', shoulder: '肩膀', back: '腰背', wrist: '手腕' }[i])).join('、')}</Text>}
                    <Text style={styles.small}>傷患動作會被替換。開始前請先取得醫生／物理治療師許可，遊戲不能取代診療。</Text>
                  </ScanField>
                </View>
              )}
              {bodyTab === 'safe' && (
                <CutPanel line="rgba(72,72,86,0.9)">
                  <View style={{ padding: 12 }}>
                    <Text style={styles.safetyTitle}>安全與契約原則</Text>
                    {SAFETY_RULES.map((rule, index) => <Text key={rule} style={styles.safetyText}><Text style={{ color: theme.primary }}>{String(index + 1).padStart(2, '0')} </Text>{rule}</Text>)}
                    <Pressable
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: profile.safetyAccepted }}
                      onPress={() => { tapFeedback(); update('safetyAccepted', !profile.safetyAccepted); }}
                      style={styles.consent}
                    >
                      <View style={[styles.checkBox, { borderColor: profile.safetyAccepted ? theme.primary : COLORS.line, backgroundColor: profile.safetyAccepted ? theme.primary : 'transparent' }]}>
                        {profile.safetyAccepted && <Check size={15} color="#07101B" strokeWidth={3} />}
                      </View>
                      <Text style={styles.consentText}>我已閱讀安全原則，會聆聽身體、循序漸進，並為自己的訓練負責。</Text>
                    </Pressable>
                  </View>
                </CutPanel>
              )}
            </ScrollView>
          </div>
          <div className="sh-dock" style={{ ['--dock-accent' as string]: theme.primary, marginBottom: 'max(10px, env(safe-area-inset-bottom))' }}>
            {!!error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <View style={{ flex: 1 }}><ProgressBar value={[0.2, 0.4, 0.6, 0.8][Math.max(0, tabIndex)]} /></View>
              <Text style={{ fontFamily: mono, fontSize: 9, letterSpacing: 1.2, color: COLORS.muted }}>{bodyTab === 'safe' ? 'SYNC READY' : `${tabIndex + 1} / 4`}</Text>
            </View>
            {nextTab ? (
              <PrimaryButton title={`下一步 · ${nextLabel[nextTab]}`} sub="NEXT STEP ▸" onPress={() => setBodyTab(nextTab)} />
            ) : (
              <PrimaryButton title="計算異世界座標" sub="TRANSFER ▸" onPress={confirmBody} />
            )}
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 28 }} className="rn-scroll">
        <View style={styles.introTop}>
          <Image source={SIGIL_URL} style={{ width: 42, height: 42 }} contentFit="contain" />
          <View>
            <Text style={styles.brandSmall}>獨自成英雄</Text>
            <Text style={styles.stepCode}>SYSTEM BOOT · 00:00</Text>
          </View>
          <View style={{ flex: 1 }} />
          <Text style={[styles.bootStatus, { color: theme.primary }]}>● ONLINE</Text>
        </View>
        <View className="sh-intro-area" style={styles.questionArea}>
          <View style={styles.verticalWrap}>
            {'你想成為心目中的英雄嗎'.split('').map((char, index) => (
              <FadeIn key={`${char}-${index}`} delay={index * 65} style={{ marginBottom: char === '嗎' ? 8 : 3 }}>
                <Text style={[styles.verticalChar, char === '嗎' ? { color: theme.primary } : {}]}>{char}</Text>
              </FadeIn>
            ))}
          </View>
          <View style={styles.questionRight}>
            <FadeIn delay={300}>
              <Text style={styles.kicker}>A QUESTION BEFORE AWAKENING</Text>
              <Text style={styles.introTitle}>不是成為別人。</Text>
              <Text style={styles.introTitle}>是成為<Text style={{ color: theme.primary }}>自己</Text>的英雄。</Text>
              <View style={styles.line} />
              <Text style={styles.introBody}>每天一個回合，將想成為的模樣，練成明天的身體。</Text>
              <View style={styles.rings}>
                <div className="sh-pulse" style={styles.outerRing}>
                  <div style={styles.middleRing}>
                    <div style={styles.innerRing}>
                      <Image source={SIGIL_URL} style={styles.innerSigil} contentFit="contain" />
                    </div>
                  </div>
                </div>
              </View>
            </FadeIn>
          </View>
        </View>
        <View style={styles.introBottom}>
          <Text style={styles.answerPrompt}>{rejected ? '答案沒有標準。準備好，再開始。' : '你，準備好回應了嗎？'}</Text>
          <View style={styles.answerRow}>
            <PrimaryButton title="是 · 覺醒" onPress={() => setStep(1)} style={{ flex: 1 }} />
            <PrimaryButton title="否 · 再等等" secondary onPress={() => { setRejected(true); setPaused(true); }} style={{ flex: 1 }} />
          </View>
          <Text style={styles.footerText}>FITNESS × HERO CONTRACT × ANOTHER WORLD</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = {
  screen: { flex: 1, minHeight: 0, backgroundColor: COLORS.background, position: 'relative' },
  content: { paddingHorizontal: 22, paddingTop: 12, paddingBottom: 48 },
  introTop: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingTop: 24, gap: 12 },
  brandSmall: { color: COLORS.text, fontWeight: 800, fontSize: 17, letterSpacing: 4 },
  bootStatus: { fontSize: 9, fontFamily: mono },
  stepCode: { color: COLORS.muted, fontFamily: mono, letterSpacing: 1.5, fontSize: 9, marginTop: 4 },
  questionArea: { flex: 1, flexDirection: 'row', paddingHorizontal: 26, gap: 26, alignItems: 'center', minHeight: 0, paddingTop: 30, paddingBottom: 30 },
  verticalWrap: { alignItems: 'center', width: 52, paddingTop: 20, flexShrink: 0 },
  verticalChar: { fontSize: 37, lineHeight: '47px', fontWeight: 800, color: COLORS.text, writingMode: 'horizontal-tb' },
  questionRight: { flex: 1, gap: 12 },
  kicker: { color: COLORS.muted, fontSize: 9, fontFamily: mono, letterSpacing: 2, marginBottom: 12 },
  introTitle: { color: COLORS.text, fontSize: 23, fontWeight: 700, letterSpacing: 1, lineHeight: '33px' },
  line: { width: 45, height: 2, backgroundColor: COLORS.gold, marginVertical: 8 },
  introBody: { color: COLORS.muted, fontSize: 13, lineHeight: '23px' },
  rings: { alignSelf: 'center', marginTop: 30, transform: 'rotate(-8deg)' },
  outerRing: { width: 154, height: 154, borderWidth: 1, borderStyle: 'solid', borderColor: '#72E6FF38', borderRadius: 80, alignItems: 'center', justifyContent: 'center', transform: 'rotate(45deg)', position: 'relative' },
  middleRing: { width: 120, height: 120, borderWidth: 1, borderStyle: 'solid', borderColor: '#72E6FF22', borderRadius: 60, alignItems: 'center', justifyContent: 'center' },
  innerRing: { width: 88, height: 88, borderRadius: 44, backgroundColor: '#72E6FF0A', borderColor: '#72E6FF44', borderWidth: 1, borderStyle: 'solid', alignItems: 'center', justifyContent: 'center' },
  innerSigil: { width: 76, height: 76 },
  introBottom: { paddingHorizontal: 24, gap: 16, marginTop: 'auto' },
  answerPrompt: { color: COLORS.text, fontSize: 14, textAlign: 'center', letterSpacing: 1 },
  answerRow: { flexDirection: 'row', gap: 10 },
  footerText: { color: '#52637A', textAlign: 'center', fontFamily: mono, fontSize: 8, letterSpacing: 1.4 },
  restScreen: { flex: 1, position: 'relative' },
  stepBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  backText: { color: COLORS.muted, fontSize: 12 },
  heading: { color: COLORS.text, fontSize: 28, lineHeight: '37px', fontWeight: 800, marginBottom: 12 },
  sub: { color: COLORS.muted, fontSize: 13, lineHeight: '21px' },
  scanBox: { borderWidth: 1, borderStyle: 'solid', borderColor: '#72E6FF33', borderRadius: 18, backgroundColor: '#0C1827', overflow: 'hidden', marginTop: 10, marginBottom: 28, minHeight: 148, position: 'relative' },
  scanCode: { fontFamily: mono, fontSize: 9, letterSpacing: 2 },
  scanTitle: { color: COLORS.text, fontWeight: 700, fontSize: 18, marginTop: 10, marginBottom: 4 },
  scanSub: { color: COLORS.muted, fontSize: 10, marginBottom: 12 },
  scanPills: { flexDirection: 'row', gap: 6 },
  field: { marginBottom: 11, position: 'relative' },
  fieldLabel: { color: '#b9b9c6', fontFamily: mono, fontSize: 10, letterSpacing: 1.2, fontWeight: 700, marginBottom: 6 },
  compactText: { minHeight: 38, borderBottomWidth: 1, borderBottomStyle: 'solid', borderBottomColor: 'rgba(72,72,86,0.9)', color: COLORS.text, fontSize: 16, paddingHorizontal: 2 },
  compactNum: { minHeight: 38, borderBottomWidth: 1, borderBottomStyle: 'solid', borderBottomColor: 'rgba(72,72,86,0.9)', color: COLORS.text, fontSize: 18, fontFamily: mono, fontWeight: 700, flex: 1, minWidth: 0, padding: 0 },
  textInput: { borderBottomColor: COLORS.line, borderBottomWidth: 1, borderBottomStyle: 'solid', minHeight: 48, color: COLORS.text, fontSize: 15, paddingHorizontal: 2 },
  numberInput: { minHeight: 48, borderBottomWidth: 1, borderBottomStyle: 'solid', borderBottomColor: COLORS.line, color: COLORS.text, fontSize: 24, fontFamily: mono, fontWeight: 700, flex: 1, padding: 0 },
  unit: { color: COLORS.muted, fontFamily: mono, fontSize: 12 },
  unitInput: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  row: { flexDirection: 'row', gap: 26 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: { minHeight: 36, minWidth: 0, borderWidth: 1, borderStyle: 'solid', paddingHorizontal: 8, paddingVertical: 7, alignItems: 'center', justifyContent: 'center', flexGrow: 1, clipPath: 'polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 0 100%)', transition: 'background-color .18s, color .18s' },
  choiceText: { fontSize: 12, fontWeight: 600 },
  choiceRow: { flexDirection: 'row', gap: 8, marginTop: 14 },
  safetyTitle: { color: COLORS.text, fontWeight: 800, marginBottom: 10, fontSize: 13 },
  safetyText: { color: COLORS.muted, fontSize: 11, lineHeight: '19px', marginBottom: 8 },
  consent: { flexDirection: 'row', gap: 10, marginTop: 10, alignItems: 'flex-start' },
  checkBox: { width: 22, height: 22, borderWidth: 1, borderStyle: 'solid', borderRadius: 5, alignItems: 'center', justifyContent: 'center', marginTop: 1, flexShrink: 0 },
  consentText: { flex: 1, color: COLORS.text, fontSize: 12, lineHeight: '20px' },
  small: { color: COLORS.muted, fontSize: 10, lineHeight: '18px', marginTop: 10 },
  error: { color: COLORS.danger, fontSize: 12, lineHeight: '18px', marginBottom: 8 },
  transfer: { flex: 1, alignItems: 'center', justifyContent: 'space-around', padding: 30 },
  transferTitle: { alignItems: 'center', gap: 12, marginTop: 30 },
  transferKicker: { color: '#72E6FF', fontFamily: mono, letterSpacing: 3, fontSize: 9 },
  transferHeading: { color: COLORS.text, fontSize: 27, fontWeight: 700, letterSpacing: 2 },
  gate: { width: 310, height: 310, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  transferLine: { color: COLORS.text, fontSize: 13 },
  transferCode: { color: COLORS.muted, fontFamily: mono, fontSize: 8, letterSpacing: 3 },
  cards: { gap: 10, marginTop: 24, marginBottom: 20 },
  heroCard: { flexDirection: 'row', alignItems: 'stretch', borderRadius: 16, borderWidth: 1, borderStyle: 'solid', overflow: 'hidden', minHeight: 166, position: 'relative' },
  heroThumb: { width: 124, backgroundColor: '#091626', position: 'relative' },
  heroCode: { fontFamily: mono, fontSize: 9, color: COLORS.muted },
  heroName: { color: COLORS.text, fontSize: 18, fontWeight: 800 },
  heroPhysique: { color: COLORS.muted, fontSize: 11 },
  heroStyle: { fontSize: 10, lineHeight: '15px', fontWeight: 700 },
  heroFit: { color: '#8A9AAF', fontSize: 10, lineHeight: '16px' },
  match: { fontSize: 9, fontFamily: mono, letterSpacing: 1, marginTop: 2 },
  costumeText: { color: COLORS.text, fontSize: 12, lineHeight: '20px', borderTopWidth: 1, borderTopStyle: 'solid', marginTop: 14, paddingTop: 14 },
  originalNote: { color: COLORS.muted, fontSize: 9, lineHeight: '16px', marginTop: 8 },
  selectGlyph: { position: 'absolute', right: 12, top: 12, width: 24, height: 24, borderRadius: 12, borderWidth: 1, borderStyle: 'solid', alignItems: 'center', justifyContent: 'center' },
  bodyRef: { color: COLORS.muted, fontSize: 12, lineHeight: '20px' },
  quote: { color: COLORS.text, fontSize: 16, fontWeight: 700, lineHeight: '25px' },
  quoteEn: { fontFamily: mono, fontSize: 11, lineHeight: '18px', marginTop: 8 },
} as Record<string, StyleInput>;
