import React from 'react';
import { useLocation, useParams } from 'wouter';
import { ChevronLeft, ShieldAlert } from 'lucide-react';
import { PageShell, Panel, ScreenTitle, SectionLabel, Tag } from '@/game/ui';
import { Image, Pressable, ScrollView, Text, View, type StyleInput } from '@/game/primitives';
import { SAFETY_RULES, TUTORIAL_MAP } from '@shared/game/exercises';
import { COLORS } from '@shared/game/heroes';

const mono = 'ui-monospace, SFMono-Regular, Menlo, monospace';

export default function Tutorial() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const tutorial = TUTORIAL_MAP[params.id ?? ''];
  const back = () => (typeof window !== 'undefined' && window.history.length > 1 ? window.history.back() : navigate('/profile'));
  if (!tutorial) {
    return (
      <PageShell>
        <View style={{ padding: 24, gap: 16 }}>
          <Text style={{ color: COLORS.text }}>找不到這個動作。</Text>
          <Pressable onPress={() => navigate('/training')}><Text style={{ color: '#72E6FF' }}>‹ 返回訓練</Text></Pressable>
        </View>
      </PageShell>
    );
  }
  return (
    <PageShell>
      <ScrollView contentContainerStyle={styles.content} className="rn-scroll">
        <View style={styles.top}>
          <Pressable accessibilityRole="button" accessibilityLabel="返回訓練" onPress={back} style={{ padding: 8 }}>
            <ChevronLeft size={28} color={COLORS.text} />
          </Pressable>
          <Text style={styles.code}>{tutorial.code}</Text>
          <View style={{ width: 44 }} />
        </View>

        <ScreenTitle kicker="MOVEMENT CODEX / 動作圖鑑" title={tutorial.name} subtitle={`${tutorial.target} · ${tutorial.level}`} />

        <View style={styles.imageWrap}>
          <Image source={tutorial.image} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} contentFit="cover" accessibilityLabel={`${tutorial.name}原創教學插畫`} />
        </View>
        <Text style={styles.caption}>動作圖鑑示意 · 姿勢會因個人身型而異；先以無痛、可控的版本開始。</Text>

        <SectionLabel title="分解動作" />
        <View style={{ gap: 12 }}>
          {tutorial.steps.map((step, index) => (
            <View key={step} style={styles.step}>
              <View style={styles.stepNumber}><Text style={styles.stepNumberText}>{String(index + 1).padStart(2, '0')}</Text></View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>

        <Panel style={{ marginTop: 24 }}>
          <SectionLabel title="常見錯誤 · 避免借力" />
          {tutorial.mistakes.map((item) => <Text key={item} style={styles.bullet}>— {item}</Text>)}
        </Panel>

        <Panel style={{ marginTop: 16, borderColor: '#FF6A7540', backgroundColor: '#2A1420' }}>
          <SectionLabel title="注意事項 · 安全優先" right={<ShieldAlert size={20} color={COLORS.danger} />} />
          {tutorial.cautions.map((item) => <Text key={item} style={styles.caution}>• {item}</Text>)}
          <View style={styles.tags}>
            <Tag label="無痛幅度" />
            <Tag label="呼吸自然" />
            <Tag label="循序漸進" />
          </View>
        </Panel>

        <Panel style={{ marginTop: 16 }} glow>
          <SectionLabel title="更容易的版本" />
          <Text style={styles.body}>{tutorial.modification}</Text>
          <Text style={styles.body}>先練會正確動作，再增加次數或難度。若仍感到疼痛，不要用「意志」代替安全。</Text>
        </Panel>

        <View style={styles.rules}>
          <SectionLabel title="訓練安全協議" />
          {SAFETY_RULES.map((rule, index) => <Text key={rule} style={styles.rule}>{index + 1}. {rule}</Text>)}
        </View>
        <Text style={styles.caption}>本圖鑑為一般動作示範，不是個人醫療、康復或營養建議。未確定自己適合哪個版本時，請諮詢醫生或合資格教練。</Text>
      </ScrollView>
    </PageShell>
  );
}

const styles = {
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 40 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  code: { color: COLORS.muted, fontFamily: mono, fontSize: 9, letterSpacing: 2 },
  imageWrap: { width: '100%', aspectRatio: '16 / 9', borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderStyle: 'solid', borderColor: COLORS.line, backgroundColor: '#0B1727', position: 'relative' },
  caption: { color: COLORS.muted, fontSize: 10, lineHeight: '18px', marginTop: 12, marginBottom: 18 },
  step: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  stepNumber: { width: 35, height: 31, borderRadius: 9, backgroundColor: '#72E6FF0B', borderWidth: 1, borderStyle: 'solid', borderColor: '#72E6FF35', alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  stepNumberText: { fontFamily: mono, color: '#72E6FF', fontSize: 10 },
  stepText: { color: COLORS.text, fontSize: 13, lineHeight: '22px', flex: 1 },
  bullet: { color: COLORS.muted, fontSize: 12, lineHeight: '21px', marginBottom: 6 },
  caution: { color: '#FFB4BB', fontSize: 12, lineHeight: '21px', marginBottom: 7 },
  body: { color: COLORS.muted, fontSize: 12, lineHeight: '21px', marginBottom: 8 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  rules: { marginTop: 26 },
  rule: { color: COLORS.muted, fontSize: 10, lineHeight: '19px', marginBottom: 5 },
} as Record<string, StyleInput>;
