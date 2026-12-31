import React, { useEffect, useRef, useState } from 'react';
import { Crown, Dices, Link2, LogOut, RefreshCw } from 'lucide-react';
import { AlertStrip, CutPanel, MAGENTA, PageFrame, PrimaryButton, SegControl, SectionLabel, StatStrip, Tag, successFeedback, tapFeedback, useTheme } from '@/game/ui';
import { Image, Pressable, Text, TextInput, View, type StyleInput } from '@/game/primitives';
import { COLORS, getHero, getHeroImage } from '@shared/game/heroes';
import { trpc } from '@/lib/trpc';
import { usePlayer } from '@/game/player-provider';

const mono = '"SF Mono", ui-monospace, Menlo, monospace';
const INVITE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function makeCode() { return Array.from({ length: 6 }, () => INVITE_ALPHABET[Math.floor(Math.random() * INVITE_ALPHABET.length)]).join(''); }
function readInviteCode() {
  if (typeof window === 'undefined') return '';
  return (new URLSearchParams(window.location.search).get('invite') ?? '').toUpperCase().replace(/[^A-Z2-9]/g, '').slice(0, 6);
}

type Member = { guestId: string; name: string; heroId: string; level: number; streak: number; todayDone: number; isLeader: boolean; isMe: boolean };

function MemberCell({ member }: { member: Member }) {
  const hero = getHero(member.heroId);
  return (
    <View className="sh-member-cell" style={{ ['--mc' as string]: hero.theme.primary, flex: 1, minWidth: 0, alignItems: 'center', gap: 4, paddingVertical: 8 }}>
      <View style={{ width: 48, height: 48, position: 'relative', border: `1px solid ${hero.theme.primary}88`, background: `${hero.theme.soft}`, clipPath: 'polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)' }}>
        <Image source={getHeroImage(getHero(member.heroId).id)} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} contentFit="contain" />
        {member.isLeader && <Crown size={12} color={COLORS.gold} style={{ position: 'absolute', right: -3, top: -5 }} />}
        <div style={{ position: 'absolute', right: -3, bottom: -3, width: 9, height: 9, background: member.todayDone ? COLORS.success : '#4a4a58', boxShadow: member.todayDone ? `0 0 8px ${COLORS.success}` : 'none' }} />
      </View>
      <Text numberOfLines={1} style={{ color: member.isMe ? hero.theme.primary : COLORS.text, fontSize: 10, fontWeight: 800, maxWidth: '100%' }}>{member.name}{member.isMe ? '·你' : ''}</Text>
      <Text style={{ fontFamily: mono, fontSize: 8, color: '#8b8b98' }}>LV.{member.level} · {member.streak}D</Text>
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
  const copyInvite = async (text: string) => {
    try {
      if (navigator.clipboard) await navigator.clipboard.writeText(text);
      else throw new Error('no clipboard');
      setMessage('已複製到剪貼簿。');
    } catch { setMessage('複製不可用，請手動選取邀請碼。'); }
  };
  const shareInvite = async () => {
    tapFeedback();
    if (typeof navigator !== 'undefined' && navigator.share) {
      try { await navigator.share({ title: '英雄隊伍契約邀請', text: inviteText }); return; } catch { return; }
    }
    await copyInvite(inviteText);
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

  const messageEl = !!message && (
    <AlertStrip color={/失敗|找不到|已滿|無法/.test(message) ? MAGENTA : theme.primary}>
      <Text accessibilityLiveRegion="polite" style={{ color: COLORS.text, fontSize: 11, flex: 1 }}>{message}</Text>
    </AlertStrip>
  );

  const dock = guild ? (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <PrimaryButton title="分享邀請" onPress={() => void shareInvite()} style={{ flex: 1 }} />
        <PrimaryButton title="複製邀請" secondary onPress={() => void copyInvite(inviteText)} style={{ flex: 1 }} />
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="退出目前隊伍" onPress={() => setLeaving(true)} style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, minHeight: 28 }}>
        <LogOut size={12} color="#8b8b98" />
        <Text style={{ color: '#8b8b98', fontSize: 11 }}>退出目前隊伍</Text>
      </Pressable>
    </View>
  ) : mode === 'create' ? (
    <PrimaryButton title="刻下隊伍契約" sub="CREATE PARTY CONTRACT" disabled={create.isPending} onPress={() => void doCreate()} />
  ) : (
    <PrimaryButton title="加入隊伍 · 開啟共同契約" sub="LINK PARTY" disabled={join.isPending} onPress={() => void doJoin()} />
  );

  return (
    <PageFrame
      code="TEAM-LINK"
      page="04/04"
      title="契約隊伍"
      sub={guild ? `PARTY CONTRACT · ${guild.name}` : 'PARTY CONTRACT · NO LINK'}
      vertical="羈絆"
      accent={theme.primary}
      dock={dock}
      right={<span style={{ color: theme.primary }}>{guild ? `${guild.members.length}/8 LINKED` : '2–8 · +20%'}</span>}
    >
      {messageEl}
      {guild ? (
        <>
          <CutPanel className="sh-party-panel" line={`${theme.primary}99`} bracket={theme.primary} fill="rgba(12,17,25,0.94)">
            <View style={{ padding: '10px 14px 12px', gap: 6 }}>
              <SectionLabel index="ID" title={guild.name} code="INVITE CODE" right={<Tag label={`${guild.members.length} / 8`} active />} accent={theme.primary} />
              <Text selectable className="sh-invite-grid" style={{ fontFamily: mono, color: theme.primary }}>{[...guild.code].map((char, index) => <span key={`${char}-${index}`} className="sh-invite-digit">{char}</span>)}</Text>
              <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                <Link2 size={14} color={guild.members.length >= 2 ? COLORS.success : '#8b8b98'} />
                <Text style={{ color: guild.members.length >= 2 ? COLORS.success : '#9a9aa8', fontSize: 11, flex: 1 }}>
                  {guild.members.length >= 2 ? '團隊契約啟動 · EXP +20% 已生效' : '還差一位同伴 · 分享邀請碼啟動加成'}
                </Text>
              </View>
            </View>
          </CutPanel>
          <StatStrip items={[
            { k: 'MEMBER 成員', v: <>{guild.members.length}<small>/8</small></> },
            { k: 'TODAY 打卡', v: <>{guild.members.filter((m) => m.todayDone).length}<small>人</small></> },
            { k: 'EXP BONUS', v: <>{guild.members.length >= 2 ? '+20%' : '—'}</>, color: guild.members.length >= 2 ? COLORS.success : undefined },
          ]} />
          <View style={{ flex: 1, minHeight: 0 }}>
            <SectionLabel index="R" title="今日隊伍名單" code="LIVE ROSTER"
              right={<Pressable accessibilityLabel="同步隊伍" onPress={() => void syncNow()} style={{ padding: 4 }}><RefreshCw size={15} color={theme.primary} style={{ animation: syncBusy ? 'sh-spin 1s linear infinite' : undefined }} /></Pressable>} accent={theme.primary} />
            <CutPanel className="sh-party-roster" style={{ flex: 1, marginTop: 6, minHeight: 0 }} line={`${theme.primary}44`}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', rowGap: 4, columnGap: 2, padding: 6, flex: 1, minHeight: 0 }}>
                {Array.from({ length: 8 }).map((_, i) => {
                  const member = [...guild.members].sort((a, b) => Number(b.isMe) - Number(a.isMe) || Number(b.isLeader) - Number(a.isLeader))[i];
                  return member ? <MemberCell key={member.guestId} member={member} /> : (
                    <View className="sh-empty-slot" key={`empty-${i}`} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                      <View style={{ width: 46, height: 46, border: '1px dashed #3a3a46', alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ color: '#4a4a58', fontFamily: mono, fontSize: 16 }}>+</Text>
                      </View>
                      <Text style={{ fontFamily: mono, fontSize: 8, color: '#4a4a58' }}>SLOT {String(i + 1).padStart(2, '0')}</Text>
                    </View>
                  );
                })}
              </div>
            </CutPanel>
          </View>
        </>
      ) : (
        <>
          <SegControl value={mode} options={[{ value: 'create', label: '創立隊伍' }, { value: 'join', label: '輸入邀請碼' }]} onChange={setMode} accent={theme.primary} />
          <CutPanel className="sh-party-link-panel" style={{ flex: 1, minHeight: 0 }} bracket={theme.primary}>
            {mode === 'create' ? (
              <View style={{ padding: '14px 16px', gap: 8 }}>
                <SectionLabel index="01" title="隊伍名稱" code="PARTY NAME" accent={theme.primary} />
                <TextInput value={guildName} onChangeText={setGuildName} maxLength={20} placeholder="你的隊伍名稱" placeholderTextColor="#5d5d6c" selectionColor={theme.primary}
                  style={{ color: COLORS.text, font: `700 22px/1.2 ${mono}`, letterSpacing: 2, minHeight: 48, borderBottom: `1px solid ${theme.primary}66` }} />
                <View style={{ flexDirection: 'row', alignItems: 'flex-end', marginTop: 12 }}>
                  <SectionLabel index="02" title="契約代號" code="6-CHAR CODE" accent={theme.primary} />
                  <Pressable accessibilityLabel="重新產生邀請碼" onPress={() => { tapFeedback(); setCode(makeCode()); }} style={{ width: 36, height: 30, alignItems: 'center', justifyContent: 'center', border: `1px solid ${theme.primary}66` }}>
                    <Dices size={17} color={theme.primary} />
                  </Pressable>
                </View>
                <TextInput value={code} onChangeText={(text) => setCode(text.toUpperCase().replace(/[^A-Z2-9]/g, '').slice(0, 6))} maxLength={6} autoCapitalize="characters" selectionColor={theme.primary}
                  style={{ color: theme.primary, font: `800 34px/1.1 ${mono}`, letterSpacing: 10, minHeight: 56, borderBottom: `1px solid ${theme.primary}66`, textShadow: `0 0 18px ${theme.glow}` }} />
                <Text style={{ color: '#8b8b98', fontSize: 10, lineHeight: '16px', marginTop: 10 }}>2–8 人隊伍。分享邀請碼，二人以上完成打卡可獲 EXP +20%。</Text>
                <View style={{ marginTop: 18, gap: 6 }}>
                  <Text style={{ fontFamily: mono, fontSize: 9, color: '#5d5d6c', letterSpacing: 2 }}>PARTY SLOTS · 0 / 8</Text>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className={i === 0 ? 'sh-slot-cell occupied' : 'sh-slot-cell'} style={{ ['--slot' as string]: theme.primary, aspectRatio: '1 / 1', border: '1px dashed #34343f', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: mono, fontSize: 10, color: '#4a4a58' }}>
                        {i === 0 ? 'YOU' : String(i + 1).padStart(2, '0')}
                      </div>
                    ))}
                  </div>
                </View>
              </View>
            ) : (
              <View style={{ padding: '14px 16px', gap: 8 }}>
                <SectionLabel index="02" title="輸入朋友邀請碼" code="ENTER 6-CHAR CODE" accent={theme.primary} />
                <TextInput value={joinCode} onChangeText={(text) => setJoinCode(text.toUpperCase().replace(/[^A-Z2-9]/g, '').slice(0, 6))} maxLength={6} autoCapitalize="characters" placeholder="XXXXXX" placeholderTextColor="#3d3d49" selectionColor={theme.primary}
                  style={{ color: theme.primary, font: `800 40px/1.2 ${mono}`, letterSpacing: 12, textAlign: 'center', minHeight: 72, borderBottom: `1px solid ${theme.primary}66` }} />
                <Text style={{ color: '#8b8b98', fontSize: 10, lineHeight: '16px', marginTop: 10 }}>邀請碼為 6 位英文或數字。隊伍名單只有遊戲暱稱與訓練進度，不會分享身體數據。</Text>
              </View>
            )}
          </CutPanel>
          <CutPanel line="rgba(64,64,78,0.9)">
            <View style={{ padding: '9px 12px' }}>
              <Text style={{ color: '#8b8b98', fontSize: 10, lineHeight: '16px' }}>隊伍合約：每個人的身體與節奏都不同。不用比較體重、極限次數或連勝；不公開身體數據，不鼓勵逞強。</Text>
            </View>
          </CutPanel>
        </>
      )}
      {teamQuery.error && <Text style={{ color: '#8b8b98', fontSize: 10 }}>暫時無法連線到隊伍服務；個人訓練和進度仍可正常使用。</Text>}

      {leaving && (
        <View style={modalBackdrop}>
          <div className="sh-fadein" style={{ display: 'flex', flexDirection: 'column', width: '100%', maxWidth: 420 }}>
            <CutPanel line="#FF6A7599" bracket={MAGENTA} fill="#0d0b12">
              <View style={{ padding: 22, gap: 10 }}>
                <Text style={{ fontFamily: mono, fontSize: 9, color: MAGENTA, letterSpacing: 2 }}>DISSOLVE PARTY LINK</Text>
                <Text style={{ color: COLORS.text, fontSize: 21, fontWeight: 900, letterSpacing: 2 }}>解除這段隊伍契約？</Text>
                <Text style={{ color: '#9a9aa8', fontSize: 12, lineHeight: '19px' }}>你仍會保留個人等級、訓練進度和 HERO SP。團隊加成會在離開後停止。</Text>
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
                  <PrimaryButton title="取消" secondary onPress={() => setLeaving(false)} style={{ flex: 1 }} />
                  <PrimaryButton title="確認退出" disabled={leave.isPending} onPress={() => void doLeave()} style={{ flex: 1 }} />
                </View>
              </View>
            </CutPanel>
          </div>
        </View>
      )}
    </PageFrame>
  );
}

const modalBackdrop: StyleInput = { position: 'absolute', inset: 0, backgroundColor: '#000000D9', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, zIndex: 50 };
