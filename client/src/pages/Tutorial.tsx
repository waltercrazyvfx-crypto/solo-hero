import React, { useState } from 'react';
import { useLocation, useParams } from 'wouter';
import { SkipBack, SkipForward } from 'lucide-react';
import { CutPanel, HudBack, MAGENTA, PageFrame, PrimaryButton, SegControl, SectionLabel, Tag, tapFeedback, useTheme } from '@/game/ui';
import { Image, Pressable, Text, View } from '@/game/primitives';
import { SAFETY_RULES, TUTORIALS, TUTORIAL_MAP } from '@shared/game/exercises';
import { COLORS } from '@shared/game/heroes';

const mono = '"SF Mono", ui-monospace, Menlo, monospace';
type Tab = 'steps' | 'mistakes' | 'cautions' | 'easier' | 'rules';

export default function Tutorial() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<Tab>('steps');
  const theme = useTheme();
  const tutorial = TUTORIAL_MAP[params.id ?? ''];
  const back = () => (typeof window !== 'undefined' && window.history.length > 1 ? window.history.back() : navigate('/training'));
  if (!tutorial) {
    return (
      <PageFrame code="CODEX-404" title="找不到動作" noTabBar back={<HudBack onClick={back} label="返回" />} dock={<PrimaryButton title="返回訓練" onPress={() => navigate('/training')} />}>
        <Text style={{ color: COLORS.text }}>找不到這個動作。</Text>
      </PageFrame>
    );
  }
  const index = TUTORIALS.findIndex((t) => t.id === tutorial.id);
  const prev = TUTORIALS[index - 1];
  const next = TUTORIALS[index + 1];
  const go = (id?: string) => { if (!id) return; tapFeedback(); setTab('steps'); navigate(`/tutorial/${id}`); };

  let content: React.ReactNode;
  if (tab === 'steps') {
    content = tutorial.steps.map((step, i) => (
      <View key={step} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
        <span className="sh-sec-chip" style={{ ['--sec' as string]: theme.primary, background: theme.primary, minWidth: 28, height: 20 }}>{String(i + 1).padStart(2, '0')}</span>
        <Text style={{ color: COLORS.text, fontSize: 13, lineHeight: '21px', flex: 1 }}>{step}</Text>
      </View>
    ));
  } else if (tab === 'mistakes') {
    content = tutorial.mistakes.map((item, i) => (
      <Text key={item} style={{ color: '#d8d8e0', fontSize: 13, lineHeight: '21px' }}>
        <span style={{ color: MAGENTA, fontFamily: mono, marginRight: 8 }}>✕{String(i + 1).padStart(2, '0')}</span>{item}
      </Text>
    ));
  } else if (tab === 'cautions') {
    content = (
      <>
        {tutorial.cautions.map((item) => <Text key={item} style={{ color: '#ffb4bb', fontSize: 13, lineHeight: '21px' }}>▲ {item}</Text>)}
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
          <Tag label="無痛幅度" /><Tag label="呼吸自然" /><Tag label="循序漸進" />
        </View>
      </>
    );
  } else if (tab === 'easier') {
    content = (
      <>
        <Text style={{ color: COLORS.text, fontSize: 13, lineHeight: '21px' }}>{tutorial.modification}</Text>
        <Text style={{ color: '#9a9aa8', fontSize: 12, lineHeight: '20px' }}>先練會正確動作，再增加次數或難度。若仍感到疼痛，不要用「意志」代替安全。</Text>
      </>
    );
  } else {
    content = SAFETY_RULES.map((rule, i) => <Text key={rule} style={{ color: '#b8b8c4', fontSize: 11, lineHeight: '18px' }}><span style={{ color: theme.primary, fontFamily: mono, marginRight: 6 }}>{i + 1}.</span>{rule}</Text>);
  }

  return (
    <PageFrame
      code={`CODEX-${String(index + 1).padStart(2, '0')}`}
      page={`${index + 1}/${TUTORIALS.length}`}
      title={tutorial.name}
      sub={`${tutorial.code} · ${tutorial.level}`}
      vertical="圖鑑"
      accent={theme.primary}
      noTabBar
      back={<HudBack onClick={back} label="返回" />}
      right={<span style={{ color: theme.primary }}>{tutorial.target}</span>}
      dock={(
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="上一個動作" disabled={!prev} onPress={() => go(prev?.id)} style={navBtn(!prev)}>
            <SkipBack size={16} color="#b8b8c4" />
          </Pressable>
          <PrimaryButton title="返回訓練" sub="BACK TO TRAINING" onPress={() => navigate('/training')} style={{ flex: 1 }} />
          <Pressable accessibilityRole="button" accessibilityLabel="下一個動作" disabled={!next} onPress={() => go(next?.id)} style={navBtn(!next)}>
            <SkipForward size={16} color="#b8b8c4" />
          </Pressable>
        </View>
      )}
    >
      <CutPanel line={`${theme.primary}55`} style={{ flexShrink: 0, height: '34%', minHeight: 140 }}>
        <View style={{ position: 'relative', flex: 1, minHeight: 0 }}>
          <Image source={tutorial.image} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} contentFit="cover" accessibilityLabel={`${tutorial.name}教學插畫`} />
          <span className="sh-corner-label" style={{ left: 10, top: 8, color: theme.primary }}>DEMO // {tutorial.code}</span>
        </View>
      </CutPanel>
      <SegControl value={tab} options={[
        { value: 'steps', label: '分解' }, { value: 'mistakes', label: '錯誤' }, { value: 'cautions', label: '安全' }, { value: 'easier', label: '易化' }, { value: 'rules', label: '協議' },
      ]} onChange={setTab} accent={theme.primary} />
      <CutPanel style={{ flex: 1, minHeight: 0 }} line={tab === 'cautions' ? `${MAGENTA}88` : 'rgba(64,64,78,0.9)'}>
        <View style={{ padding: '10px 14px', gap: 8, flex: 1, minHeight: 0, overflow: 'auto' }}>
          <SectionLabel index={tab === 'steps' ? '▶' : tab === 'mistakes' ? '✕' : tab === 'cautions' ? '▲' : tab === 'easier' ? '↓' : '!'}
            title={{ steps: '分解動作', mistakes: '常見錯誤', cautions: '注意事項', easier: '更容易的版本', rules: '訓練安全協議' }[tab]}
            code={tab === 'steps' ? 'STEP BY STEP' : tab === 'cautions' ? 'SAFETY FIRST' : undefined}
            accent={tab === 'cautions' ? MAGENTA : theme.primary} />
          {content}
        </View>
      </CutPanel>
      <Text style={{ color: '#6b6b78', fontSize: 9, lineHeight: '14px', flexShrink: 0 }}>一般動作示範，不是個人醫療建議。不確定版本時，請諮詢醫生或合資格教練。</Text>
    </PageFrame>
  );
}

function navBtn(disabled: boolean) {
  return { width: 46, minHeight: 50, alignItems: 'center', justifyContent: 'center', border: `1px solid ${disabled ? '#26262f' : '#3a3a46'}`, opacity: disabled ? 0.4 : 1, background: 'rgba(255,255,255,0.02)' } as const;
}
