import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Captions} from '../captions';
import {Background, Kicker, Sfx, Stack, Title, TopBrand, Wipe} from '../components';
import {EndCard} from '../scenes/EndCard';
import {END_CARD_SEC} from '../pacing';
import {C, F, FPS, SAFE} from '../theme';
import type {Pose} from '../types';
import {leadFrames, sceneVoice, voiceSeconds, type VoiceData, type VoiceScene} from '../voice';

// "BotSkit": short dev-humor sketches starring an animated Dynabot.
// Same file shape as the other shorts (hook → slides → outro), so voice.py and render.mjs work as is:
// the hook is the setup ("When the client says it's a tiny change"), each slide is a beat of the joke.

/** How the bot moves during a beat. */
export type Move = 'idle' | 'enter' | 'bounce' | 'shake' | 'panic' | 'celebrate' | 'faint' | 'zoom' | 'spin' | 'peek';
/** Extra effect on a beat. */
export type Fx = 'error' | 'confetti' | 'sweat' | 'zzz' | 'check' | 'alarm' | 'dizzy' | 'loading';

export type SkitBeat = {
  pose: Pose;
  move?: Move;
  /** Speech bubble from the bot (keep it under ~60 characters). */
  bubble?: string;
  /** Typed mono line, e.g. a command or a client message (under ~32 characters). Shown in the error card with fx "error". */
  label?: string;
  fx?: Fx;
  /** Mirror the bot horizontally. */
  flip?: boolean;
  say?: string;
  seconds?: number;
};

export type SkitProps = {
  hook: {kicker?: string; title: string; sub?: string; bot?: Pose; say?: string; seconds?: number};
  slides: SkitBeat[];
  outro?: {say?: string; seconds?: number; tagline?: string; cta?: string; url?: string};
  musicVolume?: number;
  captions?: boolean;
  voiceId?: string | null;
  voice?: VoiceData | null;
};

const clampOpts = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Every pose is drawn at the same height; width follows each PNG's aspect ratio (public/img/dynabot-*.png).
const BOT_H = 560;
const ASPECT: Record<Pose, number> = {ai: 886 / 1238, code: 1079 / 1045, fix: 878 / 1215, fly: 853 / 1270, shield: 856 / 1248, wave: 763 / 1387};
const GROUND = 1320; // bottom of the bot; captions start at 1350
const CX = 640; // bot center, right of the bubble column and inside the safe area

// ── Timing ──────────────────────────────────────────────────────────────────

const words = (...parts: (string | undefined)[]) =>
  parts
    .filter(Boolean)
    .join(' ')
    .split(/\s+/)
    .filter((w) => w.length > 0).length;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export const skitTimeline = (p: SkitProps) => {
  const v = (i: number, say?: string) => voiceSeconds(sceneVoice(p.voice, i, say));
  const secs = [
    p.hook.seconds ?? Math.max(clamp(1.6 + words(p.hook.kicker, p.hook.title, p.hook.sub) / 3, 3.2, 5.5), v(0, p.hook.say)),
    ...p.slides.map((b, i) => b.seconds ?? Math.max(clamp(1.2 + words(b.bubble, b.label) / 2.6, 2.8, 7), v(i + 1, b.say))),
    p.outro?.seconds ?? Math.max(END_CARD_SEC, v(p.slides.length + 1, p.outro?.say)),
  ];
  const lengths = secs.map((s) => Math.round(s * FPS));
  const starts = lengths.map((_, i) => lengths.slice(0, i).reduce((a, b) => a + b, 0));
  return {starts, lengths, total: starts[starts.length - 1] + lengths[lengths.length - 1]};
};

// ── Bot motion ──────────────────────────────────────────────────────────────

type Motion = {dx: number; dy: number; rot: number; sx: number; sy: number; scale: number; origin: string};

const motion = (move: Move, f: number, fps: number): Motion => {
  const m: Motion = {dx: 0, dy: Math.sin(f / 12) * 10, rot: Math.sin(f / 18) * 2, sx: 1, sy: 1, scale: 1, origin: '50% 100%'};
  const hop = (period: number, height: number) => {
    const t = ((f / period) % 1 + 1) % 1;
    const k = Math.max(0, 1 - Math.min(t, 1 - t) / 0.12); // squash near the ground
    return {dy: -4 * t * (1 - t) * height, sx: 1 + 0.12 * k, sy: 1 - 0.16 * k, t};
  };
  switch (move) {
    case 'enter': {
      const e = spring({frame: f - 2, fps, config: {damping: 12, stiffness: 90}});
      m.dx = (1 - e) * 900;
      m.rot += (1 - e) * 25;
      break;
    }
    case 'bounce': {
      const h = hop(fps * 0.5, 130);
      Object.assign(m, {dy: h.dy, sx: h.sx, sy: h.sy});
      break;
    }
    case 'celebrate': {
      const h = hop(fps * 0.4, 210);
      Object.assign(m, {dy: h.dy, sx: h.sx, sy: h.sy, rot: Math.sin(h.t * Math.PI * 2) * 12});
      break;
    }
    case 'shake':
      m.dx = Math.sin(f * 2.3) * 16;
      m.rot = Math.sin(f * 3.1) * 4;
      m.dy = 0;
      break;
    case 'panic':
      m.dx = Math.sin(f / 5) * 200;
      m.rot = Math.cos(f / 5) * -12;
      m.dy = -Math.abs(Math.sin(f / 2.5)) * 24;
      break;
    case 'faint': {
      const p = spring({frame: f - 10, fps, config: {damping: 11, stiffness: 70}});
      m.rot = p * -84;
      m.dx = p * 110;
      m.dy = 0;
      m.scale = 1 - p * 0.12;
      break;
    }
    case 'zoom': {
      const z = spring({frame: f - 4, fps, config: {damping: 20, stiffness: 60}});
      m.scale = 1 + z * 0.4;
      m.dx = -z * 120 + Math.sin(f * 1.7) * 3 * z;
      m.dy = 0;
      m.rot = 0;
      break;
    }
    case 'spin': {
      const s = spring({frame: f - 4, fps, config: {damping: 14, stiffness: 60}});
      m.rot = s * 360;
      m.origin = '50% 55%';
      break;
    }
    case 'peek': {
      const p = spring({frame: f - 4, fps, config: {damping: 15, stiffness: 70}});
      m.dy = interpolate(p, [0, 1], [BOT_H, BOT_H * 0.3]) + Math.sin(f / 14) * 8;
      m.rot = Math.sin(f / 10) * 5;
      break;
    }
    case 'idle':
      break;
  }
  return m;
};

// Effects that ride along with the bot (positions are fractions of the bot box)
const BotFx: React.FC<{fx?: Fx; w: number}> = ({fx, w}) => {
  const frame = useCurrentFrame();
  if (fx === 'sweat') {
    return (
      <>
        {[0, 1, 2].map((i) => {
          const t = ((frame + i * 9) % 26) / 26;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: w * (i === 1 ? 0.06 : 0.82 + i * 0.04),
                top: BOT_H * (0.08 + i * 0.03) + t * 110,
                width: 26,
                height: 26,
                borderRadius: '0 50% 50% 50%',
                transform: 'rotate(45deg)',
                background: '#9CEFE1',
                opacity: 1 - t,
              }}
            />
          );
        })}
      </>
    );
  }
  if (fx === 'zzz') {
    return (
      <>
        {[0, 1, 2].map((i) => {
          const t = ((frame + i * 14) % 42) / 42;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: w * 0.75 + t * 90,
                top: BOT_H * 0.1 - t * 180,
                fontFamily: F.mono,
                fontWeight: 500,
                fontSize: 40 + t * 40,
                color: C.white,
                opacity: Math.sin(t * Math.PI),
              }}
            >
              Z
            </div>
          );
        })}
      </>
    );
  }
  if (fx === 'dizzy') {
    return (
      <>
        {[0, 1, 2, 3, 4].map((i) => {
          const a = frame / 7 + (i * Math.PI * 2) / 5;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: w / 2 + Math.cos(a) * w * 0.38 - 11,
                top: BOT_H * 0.02 + Math.sin(a) * 28 - 11,
                width: 22,
                height: 22,
                borderRadius: 11,
                background: C.yellow,
                boxShadow: '0 0 18px rgba(255,201,74,0.7)',
                opacity: 0.6 + 0.4 * Math.sin(a),
              }}
            />
          );
        })}
      </>
    );
  }
  return null;
};

const SkitBot: React.FC<{beat: SkitBeat; changed: boolean}> = ({beat, changed}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const m = motion(beat.move ?? 'idle', frame, fps);
  // a new pose pops in with a little squash
  const pop = changed ? spring({frame, fps, config: {damping: 9, stiffness: 220, mass: 0.6}}) : 1;
  const w = BOT_H * ASPECT[beat.pose];
  const sx = m.sx * (0.8 + 0.2 * pop) * (beat.flip ? -1 : 1);
  const sy = m.sy * (0.7 + 0.3 * pop);
  return (
    <div
      style={{
        position: 'absolute',
        left: CX - w / 2 + m.dx,
        top: GROUND - BOT_H + m.dy,
        width: w,
        height: BOT_H,
        transformOrigin: m.origin,
        transform: `rotate(${m.rot}deg) scale(${m.scale})`,
      }}
    >
      <div style={{width: '100%', height: '100%', transformOrigin: '50% 100%', transform: `scale(${sx}, ${sy})`}}>
        <Img src={staticFile(`img/dynabot-${beat.pose}.png`)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
      </div>
      <BotFx fx={beat.fx} w={w} />
    </div>
  );
};

// ── Beat text and screen effects ────────────────────────────────────────────

const Bubble: React.FC<{text: string; at: number}> = ({text, at}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at, fps, config: {damping: 11, stiffness: 190}});
  return (
    <div style={{alignSelf: 'flex-start', position: 'relative', maxWidth: 640, transform: `scale(${s})`, transformOrigin: '80% 100%', opacity: Math.min(1, s * 1.5)}}>
      <div
        style={{
          background: C.white,
          color: C.bgDeep,
          fontFamily: F.head,
          fontWeight: 700,
          fontSize: 50,
          lineHeight: 1.18,
          letterSpacing: -0.5,
          padding: '26px 34px',
          borderRadius: 34,
          boxShadow: '0 20px 50px rgba(0,0,0,0.35)',
        }}
      >
        {text}
      </div>
      <div
        style={{
          position: 'absolute',
          right: 70,
          bottom: -26,
          width: 0,
          height: 0,
          borderLeft: '22px solid transparent',
          borderRight: '22px solid transparent',
          borderTop: `30px solid ${C.white}`,
        }}
      />
    </div>
  );
};

/** Mono line typed out, like a command or a chat message. */
const TypedLabel: React.FC<{text: string; at: number; error?: boolean}> = ({text, at, error}) => {
  const frame = useCurrentFrame();
  const chars = Math.max(0, Math.floor((frame - at) * 1.2));
  const o = interpolate(frame - at, [0, 6], [0, 1], clampOpts);
  const shake = error ? Math.sin(frame * 2.1) * interpolate(frame - at, [0, 20], [10, 2], clampOpts) : 0;
  const color = error ? C.orange : C.yellow;
  return (
    <div
      style={{
        alignSelf: 'flex-start',
        opacity: o,
        transform: `translateX(${shake}px)`,
        background: error ? 'rgba(255,122,47,0.14)' : 'rgba(42,42,61,0.94)',
        border: `3px solid ${error ? C.orange : 'rgba(255,255,255,0.08)'}`,
        borderRadius: 24,
        padding: '20px 30px',
        fontFamily: F.mono,
        fontWeight: 500,
        fontSize: 40,
        color,
        maxWidth: 846,
        boxShadow: '0 20px 50px rgba(0,0,0,0.35)',
      }}
    >
      {error ? <span>✖ </span> : <span style={{color: C.teal}}>$ </span>}
      {text.slice(0, chars)}
      {chars < text.length && frame >= at ? <span style={{color: C.teal}}>▍</span> : null}
    </div>
  );
};

/** A progress bar that races to 99%… and stays there. */
const Loading: React.FC<{length: number; at: number}> = ({length, at}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - at, [0, Math.max(20, length * 0.45)], [0, 99], {...clampOpts, easing: (t) => 1 - (1 - t) * (1 - t)});
  const blink = p >= 99 && Math.floor(frame / 10) % 2 === 0;
  return (
    <div style={{width: 700, opacity: interpolate(frame - at, [0, 6], [0, 1], clampOpts)}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.mono, fontSize: 36, color: C.muted, marginBottom: 14}}>
        <span>deploying…</span>
        <span style={{color: blink ? C.yellow : C.white}}>{Math.floor(p)}%</span>
      </div>
      <div style={{height: 26, borderRadius: 13, background: 'rgba(255,255,255,0.12)', overflow: 'hidden'}}>
        <div style={{width: `${p}%`, height: '100%', background: C.teal}} />
      </div>
    </div>
  );
};

const Confetti: React.FC = () => {
  const frame = useCurrentFrame();
  const colors = [C.teal, C.yellow, C.orange, C.white];
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {new Array(70).fill(0).map((_, i) => {
        const x0 = random(`x${i}`) * 1080;
        const delay = random(`d${i}`) * 14;
        const speed = 9 + random(`v${i}`) * 11;
        const t = Math.max(0, frame - delay);
        const y = -60 + t * speed;
        const size = 14 + random(`s${i}`) * 14;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x0 + Math.sin(t / 8 + i) * 40,
              top: y,
              width: size,
              height: size * 0.55,
              background: colors[i % colors.length],
              borderRadius: 3,
              transform: `rotate(${t * (6 + (i % 5) * 3)}deg)`,
              opacity: frame < delay ? 0 : 1,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const CheckBadge: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - 8, fps, config: {damping: 9, stiffness: 200}});
  return (
    <div
      style={{
        position: 'absolute',
        left: CX + 170,
        top: GROUND - BOT_H - 40,
        width: 150,
        height: 150,
        borderRadius: 75,
        background: C.teal,
        color: C.bgDeep,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: F.head,
        fontWeight: 800,
        fontSize: 96,
        transform: `scale(${s}) rotate(${(1 - s) * -40}deg)`,
        boxShadow: '0 0 60px rgba(0,201,167,0.6)',
      }}
    >
      ✓
    </div>
  );
};

/** Orange alert glow (with a red-ish flash on the first frames for "error"). */
const Alarm: React.FC<{flash?: boolean}> = ({flash}) => {
  const frame = useCurrentFrame();
  const pulse = 0.35 + 0.35 * Math.sin(frame / 4);
  const f = flash ? interpolate(frame, [0, 3, 10], [0, 0.35, 0], clampOpts) : 0;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {flash ? null : (
        <AbsoluteFill
          style={{
            opacity: pulse,
            background: 'radial-gradient(circle at 0% 0%, rgba(255,122,47,0.55), transparent 45%), radial-gradient(circle at 100% 0%, rgba(255,122,47,0.55), transparent 45%)',
          }}
        />
      )}
      <AbsoluteFill style={{background: C.orange, opacity: f}} />
    </AbsoluteFill>
  );
};

/** The setup line stays on top during the beats, like a meme caption. */
const Header: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 8], [0, 1], clampOpts);
  return (
    <div style={{position: 'absolute', top: 300, left: SAFE.left, right: SAFE.right, opacity: o, display: 'flex', gap: 22}}>
      <div style={{width: 8, borderRadius: 4, background: C.orange, flexShrink: 0}} />
      <div style={{fontFamily: F.head, fontWeight: 700, fontSize: text.length > 45 ? 50 : 58, lineHeight: 1.15, color: C.white, letterSpacing: -0.5}}>{text}</div>
    </div>
  );
};

const BeatScene: React.FC<{beat: SkitBeat; changed: boolean; length: number}> = ({beat, changed, length}) => {
  const error = beat.fx === 'error';
  const hasText = !!(beat.label || beat.bubble || beat.fx === 'loading');
  return (
    <AbsoluteFill>
      {beat.fx === 'alarm' ? <Alarm /> : null}
      {error ? <Alarm flash /> : null}
      {hasText ? (
        <Stack top={560} gap={30}>
          {beat.label ? <TypedLabel text={beat.label} at={6} error={error} /> : null}
          {beat.fx === 'loading' ? <Loading length={length} at={8} /> : null}
          {beat.bubble ? <Bubble text={beat.bubble} at={beat.label ? 24 : 8} /> : null}
        </Stack>
      ) : null}
      <SkitBot beat={beat} changed={changed} />
      {beat.fx === 'check' ? <CheckBadge /> : null}
      {beat.fx === 'confetti' ? <Confetti /> : null}
    </AbsoluteFill>
  );
};

const SetupScene: React.FC<{hook: SkitProps['hook']}> = ({hook}) => {
  const titleAt = Math.min(30, 8 + Math.ceil((hook.kicker ?? '// dev humor').length / 1.1));
  return (
    <AbsoluteFill>
      <Stack top={350} gap={34}>
        <Kicker text={hook.kicker ?? '// dev humor'} at={4} speed={1.1} color={C.orange} />
        <Title text={hook.title} at={titleAt} big />
        {hook.sub ? <div style={{fontFamily: F.body, fontWeight: 500, fontSize: 56, color: C.muted}}>{hook.sub}</div> : null}
      </Stack>
      <SkitBot beat={{pose: hook.bot ?? 'ai', move: 'peek'}} changed={false} />
    </AbsoluteFill>
  );
};

const SceneVoice: React.FC<{scene: VoiceScene | null; from: number; length: number; captions: boolean}> = ({scene, from, length, captions}) =>
  scene ? (
    <Sequence from={from} durationInFrames={length} layout="none">
      <Sequence from={leadFrames} layout="none">
        <Audio src={staticFile(scene.file)} />
      </Sequence>
      {captions ? <Captions words={scene.words} lead={leadFrames} /> : null}
    </Sequence>
  ) : null;

export const BotSkit: React.FC<SkitProps> = (props) => {
  const {hook, slides, outro, musicVolume = 0.5, voice, captions: captionsOn = true} = props;
  const {starts, lengths, total} = skitTimeline(props);
  const endIdx = starts.length - 1;
  const lines = [hook.say, ...slides.map((s) => s.say), outro?.say].map((say, i) => sceneVoice(voice, i, say));
  const hasVoice = lines.some(Boolean);
  const captions = captionsOn && hasVoice;
  const music = hasVoice ? musicVolume * 0.35 : musicVolume;

  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <Background />
      <Sequence from={starts[0]} durationInFrames={lengths[0]}>
        <SetupScene hook={hook} />
      </Sequence>
      {slides.map((b, i) => (
        <Sequence key={i} from={starts[i + 1]} durationInFrames={lengths[i + 1]}>
          <BeatScene beat={b} changed={i === 0 || slides[i - 1].pose !== b.pose} length={lengths[i + 1]} />
        </Sequence>
      ))}
      <Sequence from={starts[1]} durationInFrames={starts[endIdx] - starts[1]}>
        <Header text={hook.title} />
      </Sequence>
      <Sequence from={starts[endIdx]} durationInFrames={lengths[endIdx]}>
        <EndCard tagline={outro?.tagline} cta={outro?.cta} url={outro?.url} />
      </Sequence>
      <Sequence from={0} durationInFrames={starts[endIdx]}>
        <TopBrand />
      </Sequence>
      <Wipe at={starts[1]} />
      <Wipe at={starts[endIdx]} />

      <Audio src={staticFile('audio/music-bed.mp3')} volume={(f) => interpolate(f, [0, 10, total - 40, total], [0, music, music, 0], clampOpts)} />
      {lines.map((scene, i) => (
        <SceneVoice key={i} scene={scene} from={starts[i]} length={lengths[i]} captions={captions && i !== endIdx} />
      ))}

      <Sfx src="whoosh.wav" at={0} volume={0.7} />
      <Sfx src="pop.wav" at={20} volume={0.6} />
      {slides.map((b, i) => {
        const t0 = starts[i + 1];
        return (
          <React.Fragment key={i}>
            {i > 0 ? <Sfx src="pop.wav" at={t0} volume={0.5} /> : <Sfx src="whoosh.wav" at={t0 - 10} volume={0.55} />}
            {b.label ? <Sfx src="keys.wav" at={t0 + 6} volume={0.7} /> : null}
            {b.bubble ? <Sfx src="pop.wav" at={t0 + (b.label ? 24 : 8)} volume={0.45} /> : null}
            {b.fx === 'error' ? <Sfx src="impact.wav" at={t0} volume={0.7} /> : null}
            {b.move === 'faint' ? <Sfx src="impact.wav" at={t0 + 22} volume={0.6} /> : null}
            {b.move === 'zoom' || b.move === 'spin' ? <Sfx src="whoosh.wav" at={t0 + 4} volume={0.5} /> : null}
            {b.fx === 'check' || b.fx === 'confetti' ? <Sfx src="ding.wav" at={t0 + 10} volume={0.55} /> : null}
          </React.Fragment>
        );
      })}
      <Sfx src="whoosh.wav" at={starts[endIdx] - 10} volume={0.5} />
      <Sfx src="impact.wav" at={starts[endIdx]} volume={0.75} />
      <Sfx src="ding.wav" at={starts[endIdx] + 70} volume={0.6} />
    </AbsoluteFill>
  );
};
