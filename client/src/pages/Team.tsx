import React, { useEffect, useRef, useState } from 'react';
import { Crown, Dices, Link2, RefreshCw, UserPlus } from 'lucide-react';
import { FadeIn, GhostButton, PageShell, Panel, PrimaryButton, ScreenTitle, SectionLabel, Tag, successFeedback, tapFeedback, useTheme } from '@/game/ui';
import { Image, Pressable, ScrollView, Text, TextInput, View, type StyleInput } from '@/game/primitives';
import { COLORS, getHero, getHeroImage } from '@shared/game/heroes';
import { trpc } from '@/lib/trpc';
import { usePlayer } from '@/game/player-provider';
import type { HeroId } from '@shared/game/types';

const mono = 'ui-monospace, SFMono-Regular, Menlo, monospace';
const INVITE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function makeCode() { return Array.from({ length: 6 }, () => INVITE_ALPHABET[Math.floor(Math.random() * INVITE_ALPHABET.length)]).join(''); }
function readInviteCode() {
  if (typeof window === 'undefined') return '';
  return (new URLSearchParams(window.location.search).get('invite') ?? '').toUpperCase().replace(/[^A-Z2-9]/g, '').slice(0, 6);
}

type Member = { guestId: string; name: string; heroId: string; level: number; streak: number; todayDone: number; isLeader: boolean; isMe: boolean };

function MemberRow({ member }: { member: Member }) {
  const hero = getHero(member.heroId as HeroId);
  return (
    <View style={styles.member}>
      <View style={[styles.memberAvatar, { borderColor: `${hero.theme.primary}55` }]}>
        <Image source={getHeroImage(hero.id)} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} contentFit="cover" />
      </View>
      <View style={{ flex: 1, gap: 5 }}>
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <Text style={styles.memberName}>{member.name}{member.isMe ? ' · 你' : ''}</Text>
          {member.isLeader && <Crown size={14} color={COLORS.gold} />}
        </View>
        <Text style={styles.muted}>{hero.name} · LV.{member.level}</Text>
        <Text style={styles.muted}>連勝 {member.streak} 天</Text>
      </View>
      <Tag label={member.todayDone ? '今日已修練' : '等待打卡'} active={!!member.todayDone} />
    </View>
  );
}

export default function Team() {
  const { state, level, setTeam } = usePlayer();
  const theme = useTheme();
  const initialInvite = useRef(readInviteCode());
  const [mode, setMode] = useState<'create' | 'join'>(initialInvite.current ? 'join' : 'create');
  const [guildName, setGuildName] = useState('晨星遠征隊');
  const [code, setCode] = useState(makeCode);
  const [joinCode, setJoinCode] = useState(initialInvite.current);
  const [message, setMessage] = useState('');
  const [leaving, setLeaving] = useState(false);
  const [syncBusy, setSyncBusy] = useState(false);
  const lastSync = useRef('');
  const currentGuildId = useRef(state.guildId);
  currentGuildId.current = state.guildId;

  const teamQuery = trpc.team.get.useQuery(
    { guestId: state.guestId },
    { enabled: state.onboarded, retry: false, refetchInterval: state.guildId ? 25000 : false },
  );
  const create = trpc.team.create.useMutation();
  const join = trpc.team.join.useMutation();
  const sync = trpc.team.sync.useMutation();
  const leave = trpc.team.leave.useMutation();
  const guild = teamQuery.data ?? null;

  const playerInput = () => ({
    guestId: state.guestId,
    name: state.playerName,
    heroId: state.heroId,
    level: level.level,
    streak: state.streak,
    discipline: state.discipline,
    todayDone: !!state.checkins[state.taskDay],
    lastCheckInDay: state.lastCheckinDay,
  });
  const applied = (data: { id: string; code: string; name: string; members: unknown[] } | null) => {
    if (!data) { setMessage('隊伍資料未能建立，請再試一次。'); return; }
    setTeam({ guildId: data.id, guildCode: data.code, guildName: data.name, members: data.members.length });
    void teamQuery.refetch();
  };
  const errorText = (error: unknown, fallback: string) => (error instanceof Error ? error.message : fallback);
  const syncNow = async () => {
    if (!currentGuildId.current) return;
    setSyncBusy(true);
    try { await sync.mutateAsync(playerInput()); await teamQuery.refetch(); } catch (error) { setMessage(errorText(error, '暫時未能同步，個人進度已保存。')); } finally { setSyncBusy(false); }
  };

  useEffect(() => {
    if (!teamQuery.isSuccess) return;
    if (guild) {
      if (state.guildId !== guild.id || state.guildMembers !== guild.members.length || state.guildCode !== guild.code) {
        setTeam({ guildId: guild.id, guildCode: guild.code, guildName: guild.name, members: guild.members.length });
      }
    } else if (state.guildId) {
      setTeam({ guildId: null, guildCode: null, guildName: null, members: 0 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guild?.id, guild?.members.length, guild?.code, teamQuery.isSuccess, state.guildId]);

  useEffect(() => {
    const key = `${state.guildId}|${state.totalExp}|${state.streak}|${state.checkins[state.taskDay]?.kind ?? 'none'}|${state.discipline}`;
    if (!state.guildId || lastSync.current === key) return;
    lastSync.current = key;
    const timeout = window.setTimeout(() => { void sync.mutateAsync(playerInput()).then(() => teamQuery.refetch()).catch(() => undefined); }, 500);
    return () => window.clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.guildId, state.totalExp, state.streak, state.checkins, state.taskDay, state.discipline]);

  const doCreate = async () => {
    if (guildName.trim().length < 2) { setMessage('請輸入至少 2 個字的隊伍名稱。'); return; }
    setMessage('');
    try {
      const data = await create.mutateAsync({ ...playerInput(), code, guildName: guildName.trim() });
      applied(data);
      successFeedback();
      setMessage('英雄隊伍已建立。把邀請碼分享給同伴吧。');
    } catch (error) { setMessage(errorText(error, '建立失敗，請稍後再試。')); }
  };
  const doJoin = async () => {
    if (joinCode.length !== 6) { setMessage('邀請碼為 6 位英文或數字。'); return; }
    setMessage('');
    try {
      const data = await join.mutateAsync({ ...playerInput(), code: joinCode });
      applied(data);
      successFeedback();
      setMessage('契約連結成功，隊友已在同一支隊伍。');
      if (typeof window !== 'undefined') window.history.replaceState(null, '', '/team');
    } catch (error) { setMessage(errorText(error, '加入失敗，請檢查邀請碼。')); }
  };

  const inviteLink = typeof window !== 'undefined' && state.guildCode ? `${window.location.origin}/?invite=${state.guildCode}` : '';
  const inviteText = `我已在「獨自成英雄」覺醒！和我一起組隊每日訓練，契約代號：${state.guildCode ?? '尚未建立'}。${inviteLink ? `\n${inviteLink}` : ''}\n輸入邀請碼加入，二人以上訓練 EXP +20%。`;
  const shareInvite = async () => {
    tapFeedback();
    if (typeof navigator !== 'undefined' && navigator.share) {
      try { await navigator.share({ title: '英雄隊伍契約邀請', text: inviteText }); return; } catch { /* user cancelled */ return; }
    }
    await copyInvite(inviteText);
  };
  const copyInvite = async (text: string) => {
    try {
      if (navigator.clipboard) await navigator.clipboard.writeText(text);
      else throw new Error('no clipboard');
      setMessage('已複製到剪貼簿。');
    } catch { setMessage('複製不可用，請手動選取邀請碼。'); }
  };
  const doLeave = async () => {
    if (!state.guildId) return;
    try {
      await leave.mutateAsync({ guestId: state.guestId, guildId: state.guildId });
      setTeam({ guildId: null, guildCode: null, guildName: null, members: 0 });
      setLeaving(false);
      setMessage('已退出隊伍。隊友仍可繼續前行。');
      void teamQuery.refetch();
    } catch (error) { setLeaving(false); setMessage(errorText(error, '暫時未能退出，請再試。')); }
  };

  return (
    <PageShell>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 118 }]} className="rn-scroll">
        <ScreenTitle kicker="PARTY CONTRACT / FRIEND SYSTEM" title="不必一個人變強。" subtitle="每個人有自己的身體、目標與節奏。邀請朋友，並肩完成每日訓練；你的健康數據不會被分享。" />

        <FadeIn>
          <View style={styles.partyHero}>
            <View style={styles.orbitA} />
            <View style={styles.orbitB} />
            <View style={styles.partySigil}><UserPlus size={52} color={theme.primary} strokeWidth={1.25} /></View>
            <Text style={styles.partyTitle}>{guild ? guild.name : '一個人的起點，兩個人的遠征。'}</Text>
            <Text style={styles.muted}>{guild ? `${guild.members.length} / 8 位契約成員` : '2–8 人 · 6 碼邀請 · 二人以上 EXP +20%'}</Text>
          </View>
        </FadeIn>

        {guild ? (
          <Panel style={{ marginTop: 18 }}>
            <SectionLabel title="契約邀請碼" right={<Tag label={`${guild.members.length} / 8`} active />} />
            <Text style={[styles.inviteCode, { color: theme.primary }]} selectable>{guild.code}</Text>
            <Text style={styles.muted}>邀請碼可讓朋友加入同一支隊伍。請只分享給你信任的朋友；隊伍名單只有遊戲暱稱與訓練進度。</Text>
            <View style={styles.inviteActions}>
              <PrimaryButton title="分享邀請" onPress={() => void shareInvite()} style={{ flex: 1 }} />
              <PrimaryButton title="複製邀請" secondary onPress={() => void copyInvite(inviteText)} style={{ flex: 1 }} />
            </View>
            <View style={[styles.bonusBanner, { backgroundColor: `${theme.primary}0B`, borderColor: `${theme.primary}35` }]}>
              <Link2 size={23} color={theme.primary} strokeWidth={1.75} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.bonusTitle, { color: theme.primary }]}>{guild.members.length >= 2 ? '團隊契約啟動 · EXP +20%' : '還差一位同伴 · 啟動團隊加成'}</Text>
                <Text style={styles.muted}>{guild.members.length >= 2 ? '今天和以後完成打卡，均會以隊伍加成計算。' : '分享邀請碼，讓朋友以任何身份加入。'}</Text>
              </View>
            </View>
          </Panel>
        ) : (
          <Panel style={{ marginTop: 18 }}>
            <SectionLabel title="建立你的第一支英雄隊伍" />
            <View style={styles.modeRow}>
              <Pressable onPress={() => { tapFeedback(); setMode('create'); }} style={[styles.mode, { borderColor: mode === 'create' ? theme.primary : COLORS.line, backgroundColor: mode === 'create' ? `${theme.primary}12` : 'transparent' }]}>
                <Text style={{ color: mode === 'create' ? theme.primary : COLORS.muted, fontWeight: 700, fontSize: 12 }}>創立隊伍</Text>
              </Pressable>
              <Pressable onPress={() => { tapFeedback(); setMode('join'); }} style={[styles.mode, { borderColor: mode === 'join' ? theme.primary : COLORS.line, backgroundColor: mode === 'join' ? `${theme.primary}12` : 'transparent' }]}>
                <Text style={{ color: mode === 'join' ? theme.primary : COLORS.muted, fontWeight: 700, fontSize: 12 }}>輸入邀請碼</Text>
              </Pressable>
            </View>
            {mode === 'create' ? (
              <>
                <Text style={styles.fieldLabel}>隊伍名稱</Text>
                <TextInput value={guildName} onChangeText={setGuildName} maxLength={20} placeholder="你的隊伍名稱" placeholderTextColor="#687B92" selectionColor={theme.primary} style={styles.input} />
                <Text style={styles.fieldLabel}>隊伍契約代號</Text>
                <View style={styles.codeRow}>
                  <TextInput value={code} onChangeText={(text) => setCode(text.toUpperCase().replace(/[^A-Z2-9]/g, '').slice(0, 6))} maxLength={6} autoCapitalize="characters" selectionColor={theme.primary} style={[styles.codeInput, { color: theme.primary }]} />
                  <Pressable accessibilityLabel="重新產生邀請碼" onPress={() => setCode(makeCode())} style={styles.refreshCode}>
                    <Dices size={21} color={theme.primary} />
                  </Pressable>
                </View>
                <PrimaryButton title="刻下隊伍契約" disabled={create.isPending} onPress={() => void doCreate()} style={{ marginTop: 20 }} />
              </>
            ) : (
              <>
                <Text style={styles.fieldLabel}>朋友傳給你的 6 碼邀請碼</Text>
                <TextInput value={joinCode} onChangeText={(text) => setJoinCode(text.toUpperCase().replace(/[^A-Z2-9]/g, '').slice(0, 6))} maxLength={6} autoCapitalize="characters" placeholder="EX: HERO28" placeholderTextColor="#687B92" selectionColor={theme.primary} style={[styles.input, { color: theme.primary, fontFamily: mono, fontSize: 25, letterSpacing: 5, textAlign: 'center', minHeight: 64 }]} />
                <PrimaryButton title="加入隊伍 · 開啟共同契約" disabled={join.isPending} onPress={() => void doJoin()} style={{ marginTop: 20 }} />
              </>
            )}
          </Panel>
        )}

        {!!message && (
          <Text accessibilityLiveRegion="polite" style={[styles.message, { borderColor: `${theme.primary}40`, color: /失敗|找不到|已滿|無法/.test(message) ? COLORS.danger : COLORS.text }]}>{message}</Text>
        )}

        {guild && (
          <>
            <View style={styles.memberHeader}>
              <SectionLabel
                title="今日隊伍名單"
                right={
                  <Pressable accessibilityLabel="同步隊伍" onPress={() => void syncNow()} style={{ padding: 8 }}>
                    <RefreshCw size={20} color={theme.primary} style={{ animation: syncBusy ? 'sh-spin 1s linear infinite' : undefined }} />
                  </Pressable>
                }
              />
              <Text style={styles.muted}>打卡後會自動同步，讓隊友看到你今天的回合。名字和進度跨裝置保存。</Text>
            </View>
            <Panel style={{ paddingVertical: 5, paddingHorizontal: 18 }}>
              {[...guild.members].sort((a, b) => Number(b.isMe) - Number(a.isMe)).map((member) => <MemberRow key={member.guestId} member={member} />)}
            </Panel>
            <GhostButton title="退出目前隊伍" onPress={() => setLeaving(true)} style={{ marginTop: 12 }} />
          </>
        )}

        <Panel style={{ marginTop: 18 }}>
          <SectionLabel title="隊伍合約 · 尊重每一個身體" />
          <Text style={styles.muted}>每個人的訓練目標不同。不用比較體重、極限次數或連勝；不公開身體數據，不鼓勵逞強。連勝中斷也可以重新出發。</Text>
          <Text style={styles.muted}>健康資料只留在你的裝置。隊伍伺服器只保存暱稱、英雄、等級、連勝和今日打卡狀態。</Text>
        </Panel>

        {teamQuery.error && <Text style={styles.muted}>暫時無法連線到隊伍服務；個人訓練和進度仍可正常使用。</Text>}
        <Text style={styles.footer}>PARTY SYSTEM · BETTER TOGETHER, NEVER THE SAME</Text>
      </ScrollView>

      {leaving && (
        <View style={styles.modalBackdrop}>
          <View className="sh-fadein" style={styles.modalCard}>
            <Text style={styles.modalTitle}>解除這段隊伍契約？</Text>
            <Text style={styles.muted}>你仍會保留個人等級、訓練進度和 HERO SP。團隊加成會在離開後停止。</Text>
            <View style={styles.inviteActions}>
              <PrimaryButton title="取消" secondary onPress={() => setLeaving(false)} style={{ flex: 1 }} />
              <PrimaryButton title="確認退出" disabled={leave.isPending} onPress={() => void doLeave()} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      )}
    </PageShell>
  );
}

const styles = {
  content: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 36 },
  partyHero: { minHeight: 184, borderRadius: 24, borderWidth: 1, borderStyle: 'solid', borderColor: COLORS.line, backgroundColor: '#0B1727', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', padding: 20, position: 'relative' },
  orbitA: { position: 'absolute', width: 320, height: 110, borderRadius: 160, borderWidth: 1, borderStyle: 'solid', borderColor: '#72E6FF20', transform: 'rotate(20deg)' },
  orbitB: { position: 'absolute', width: 290, height: 100, borderRadius: 160, borderWidth: 1, borderStyle: 'solid', borderColor: '#72E6FF15', transform: 'rotate(-20deg)' },
  partySigil: { width: 90, height: 90, borderRadius: 30, borderWidth: 1, borderStyle: 'solid', borderColor: '#72E6FF30', backgroundColor: '#72E6FF0A', alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  partyTitle: { color: COLORS.text, fontSize: 18, fontWeight: 800, textAlign: 'center', marginBottom: 8 },
  muted: { color: COLORS.muted, fontSize: 10, lineHeight: '18px', marginTop: 6 },
  inviteCode: { fontSize: 44, fontFamily: mono, fontWeight: 700, letterSpacing: 10, marginVertical: 12, textAlign: 'center' },
  inviteActions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  bonusBanner: { flexDirection: 'row', gap: 12, alignItems: 'center', padding: 14, borderRadius: 12, borderWidth: 1, borderStyle: 'solid', marginTop: 18 },
  bonusTitle: { fontSize: 11, fontWeight: 800 },
  modeRow: { flexDirection: 'row', gap: 10, marginBottom: 22 },
  mode: { flex: 1, borderWidth: 1, borderStyle: 'solid', borderRadius: 10, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  fieldLabel: { color: COLORS.text, fontSize: 12, fontWeight: 600, marginBottom: 10, marginTop: 8 },
  input: { color: COLORS.text, borderBottomWidth: 1, borderBottomStyle: 'solid', borderBottomColor: COLORS.line, minHeight: 48, fontSize: 15, paddingHorizontal: 2 },
  codeRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  codeInput: { fontFamily: mono, fontSize: 31, letterSpacing: 7, minHeight: 60, flex: 1, borderBottomWidth: 1, borderBottomStyle: 'solid', borderBottomColor: COLORS.line },
  refreshCode: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderStyle: 'solid', borderColor: COLORS.line, borderRadius: 10 },
  message: { borderWidth: 1, borderStyle: 'solid', borderRadius: 12, padding: 14, fontSize: 12, lineHeight: '19px', marginTop: 16 },
  memberHeader: { marginTop: 26, marginBottom: 14 },
  member: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomStyle: 'solid', borderBottomColor: COLORS.line },
  memberAvatar: { width: 48, height: 48, borderRadius: 15, borderWidth: 1, borderStyle: 'solid', overflow: 'hidden', position: 'relative' },
  memberName: { color: COLORS.text, fontSize: 13, fontWeight: 700 },
  footer: { color: '#52637A', fontFamily: mono, fontSize: 8, letterSpacing: 1, textAlign: 'center', marginTop: 22 },
  modalBackdrop: { position: 'absolute', inset: 0, backgroundColor: '#000000CC', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 28, zIndex: 50 },
  modalCard: { width: '100%', maxWidth: 420, borderRadius: 20, borderWidth: 1, borderStyle: 'solid', borderColor: COLORS.line, backgroundColor: '#0B1727', padding: 22 },
  modalTitle: { color: COLORS.text, fontSize: 21, fontWeight: 800, marginBottom: 14 },
} as Record<string, StyleInput>;
