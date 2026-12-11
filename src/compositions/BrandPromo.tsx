import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Background, Body, Bot, Chip, Kicker, Stack, Title, TopBrand, Sfx, Wipe} from '../components';
import {Captions} from '../captions';
import {EndCard} from '../scenes/EndCard';
import {C, F, FPS} from '../theme';
import {leadFrames, sceneVoice, voiceSeconds, type VoiceData} from '../voice';

// The first test short ("Fix. Build. Done."), re-timed about 1.5x slower after feedback.
// Scene lengths in frames: Fix, Build, Done, end card. With a voiceover, a scene stretches to fit its line.
const BASE = [170, 170, 140, 165];

export type PromoProps = {
  /** Voiceover per scene: [Fix, Build, Done, end card]. */
  scenes?: {say?: string}[];
  voiceId?: string | null;
  voice?: VoiceData | null;
  captions?: boolean;
};

export const promoTimeline = (p: PromoProps) => {
  const lengths = BASE.map((b, i) => Math.max(b, Math.round(voiceSeconds(sceneVoice(p.voice, i, p.scenes?.[i]?.say)) * FPS)));
  const starts = lengths.map((_, i) => lengths.slice(0, i).reduce((a, b) => a + b, 0));
  return {starts, lengths, total: starts[3] + lengths[3]};
};

const SceneFix: React.FC<{captions: boolean}> = ({captions}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame: frame - 6, fps, config: {damping: 16, stiffness: 55, mass: 1}});
  return (
    <AbsoluteFill>
      <Stack top={350} gap={30}>
        <Kicker text="// site down? checkout broken?" at={4} />
        <Title text="Fix." at={38} size={300} />
        <Body text={'Broken WordPress site?\nBack online, fast.'} at={58} />
      </Stack>
      <Chip text="add_action( 'init', … );" at={80} x={84} y={1090} color={C.yellow} size={34} />
      <Chip text="site back online" check at={104} x={84} y={1230} />
      <Bot
        pose="fly"
        width={captions ? 340 : 400}
        x={interpolate(enter, [0, 1], [-650, captions ? 670 : 610])}
        y={interpolate(enter, [0, 1], [1750, captions ? 840 : 930])}
        rotate={interpolate(enter, [0, 1], [32, 6])}
        glow
      />
    </AbsoluteFill>
  );
};

const CODE = ["add_action('init', $plugin);", 'const app = await build();', 'n8n → HubSpot → Slack', '✓ deployed to production'];

const Terminal: React.FC<{at: number}> = ({at}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at + 10, fps, config: {damping: 14, stiffness: 120}});
  let budget = Math.max(0, Math.floor(frame - at));
  const colors = [C.yellow, C.white, C.orange, C.teal];
  return (
    <div
      style={{
        position: 'absolute',
        left: 84,
        top: 1010,
        width: 600,
        borderRadius: 28,
        background: 'rgba(42,42,61,0.95)',
        border: '2px solid rgba(255,255,255,0.08)',
        boxShadow: '0 30px 80px rgba(0,0,0,0.45)',
        transform: `translateY(${(1 - s) * 80}px)`,
        opacity: s,
        overflow: 'hidden',
      }}
    >
      <div style={{display: 'flex', gap: 12, padding: '22px 26px', borderBottom: '2px solid rgba(255,255,255,0.06)'}}>
        {[C.orange, C.yellow, C.teal].map((c) => (
          <div key={c} style={{width: 18, height: 18, borderRadius: 9, background: c, opacity: 0.85}} />
        ))}
      </div>
      <div style={{padding: '26px 30px 34px', fontFamily: F.mono, fontWeight: 500, fontSize: 29, lineHeight: 1.75}}>
        {CODE.map((t, i) => {
          const n = Math.min(t.length, budget);
          budget -= n;
          return (
            <div key={i} style={{color: colors[i], minHeight: '1.75em', whiteSpace: 'nowrap'}}>
              <span style={{color: C.muted, opacity: 0.5}}>{i + 1} </span>
              {t.slice(0, n)}
              {n > 0 && n < t.length ? <span style={{color: C.teal}}>▍</span> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const SceneBuild: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const rise = spring({frame: frame - 6, fps, config: {damping: 15, stiffness: 80}});
  return (
    <AbsoluteFill>
      <Stack top={350} gap={30}>
        <div style={{height: 50}} />
        <Title text="Build." at={8} size={300} />
        <Body text={'Custom plugins, web apps\nand AI automations.'} at={28} />
      </Stack>
      <Terminal at={36} />
      <Bot pose="code" width={340} x={720} y={interpolate(rise, [0, 1], [1700, 1010])} bob={8} />
    </AbsoluteFill>
  );
};

const SceneDone: React.FC = () => {
  const frame = useCurrentFrame();
  const cross = interpolate(frame, [20, 120], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const ease = cross * cross * (3 - 2 * cross);
  return (
    <AbsoluteFill>
      <Stack top={350} gap={30}>
        <div style={{height: 50}} />
        <Title text="Done." at={6} size={300} color={C.teal} />
      </Stack>
      {['Tested', 'Shipped', 'On time'].map((t, i) => (
        <Chip key={t} text={t} check at={30 + i * 24} x={84} y={830 + i * 150} color={C.white} size={48} />
      ))}
      <Bot pose="fly" width={360} x={interpolate(ease, [0, 1], [-520, 1180])} y={interpolate(ease, [0, 1], [1550, 700])} rotate={38} glow bob={4} />
    </AbsoluteFill>
  );
};

export const BrandPromo: React.FC<PromoProps> = (props) => {
  const {starts, lengths, total} = promoTimeline(props);
  const [, S2, S3, S4] = starts;
  const lines = [0, 1, 2, 3].map((i) => sceneVoice(props.voice, i, props.scenes?.[i]?.say));
  const hasVoice = lines.some(Boolean);
  const captions = (props.captions ?? true) && hasVoice;
  const music = hasVoice ? 0.5 * 0.35 : 0.5;
  return (
  <AbsoluteFill style={{backgroundColor: C.bg}}>
    <Background />
    <Sequence from={0} durationInFrames={S2}>
      <SceneFix captions={captions} />
    </Sequence>
    <Sequence from={S2} durationInFrames={S3 - S2}>
      <SceneBuild />
    </Sequence>
    <Sequence from={S3} durationInFrames={S4 - S3}>
      <SceneDone />
    </Sequence>
    <Sequence from={S4} durationInFrames={total - S4}>
      <EndCard />
    </Sequence>
    <Sequence from={0} durationInFrames={S4}>
      <TopBrand />
    </Sequence>
    <Wipe at={S2} />
    <Wipe at={S3} />
    <Wipe at={S4} />

    <Audio
      src={staticFile('audio/music-bed.mp3')}
      volume={(f) => interpolate(f, [0, 10, total - 40, total], [0, music, music, 0], {extrapolateRight: 'clamp'})}
    />
    {lines.map((scene, i) =>
      scene ? (
        <Sequence key={i} from={starts[i]} durationInFrames={lengths[i]} layout="none">
          <Sequence from={leadFrames} layout="none">
            <Audio src={staticFile(scene.file)} />
          </Sequence>
          {captions && i < 3 ? <Captions words={scene.words} lead={leadFrames} /> : null}
        </Sequence>
      ) : null,
    )}
    <Sfx src="whoosh.wav" at={0} volume={0.8} />
    <Sfx src="pop.wav" at={38} volume={0.7} />
    <Sfx src="pop.wav" at={80} volume={0.45} />
    <Sfx src="ding.wav" at={104} volume={0.6} />
    <Sfx src="whoosh.wav" at={S2 - 10} volume={0.6} />
    <Sfx src="pop.wav" at={S2 + 8} volume={0.7} />
    <Sfx src="keys.wav" at={S2 + 36} volume={0.9} />
    <Sfx src="keys.wav" at={S2 + 90} volume={0.6} />
    <Sfx src="whoosh.wav" at={S3 - 10} volume={0.6} />
    <Sfx src="pop.wav" at={S3 + 6} volume={0.7} />
    {[0, 1, 2].map((i) => (
      <Sfx key={i} src="pop.wav" at={S3 + 30 + i * 24} volume={0.5} />
    ))}
    <Sfx src="whoosh.wav" at={S3 + 40} volume={0.6} />
    <Sfx src="whoosh.wav" at={S4 - 10} volume={0.5} />
    <Sfx src="impact.wav" at={S4} volume={0.8} />
    <Sfx src="ding.wav" at={S4 + 70} volume={0.6} />
  </AbsoluteFill>
  );
};


