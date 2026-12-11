import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {BRAND, C, F, SAFE} from './theme';
import type {Pose} from './types';

const clampOpts = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = frame * 0.5;
  const glowX = 50 + Math.sin(frame / 80) * 8;
  const glowY = 46 + Math.cos(frame / 100) * 6;
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.11) 2px, transparent 2.5px)`,
          backgroundSize: '44px 44px',
          backgroundPosition: `0px ${drift}px`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${glowX}% ${glowY}%, rgba(0,201,167,0.22) 0%, rgba(0,201,167,0.06) 32%, transparent 60%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(22,22,31,0.85) 0%, transparent 18%, transparent 78%, rgba(22,22,31,0.9) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Full logo (icon + wordmark), revealed left to right. */
export const LogoFull: React.FC<{width: number; at?: number}> = ({width, at = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at, fps, config: {damping: 14, stiffness: 110}});
  const reveal = interpolate(frame - at, [0, 18], [0, 100], clampOpts);
  return (
    <Img
      src={staticFile(BRAND.logoFull)}
      style={{
        width,
        opacity: Math.min(1, s * 1.4),
        transform: `scale(${0.9 + 0.1 * s})`,
        clipPath: `inset(0 ${100 - reveal}% 0 0)`,
      }}
    />
  );
};

export const LogoIcon: React.FC<{width: number; at?: number}> = ({width, at = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at, fps, config: {damping: 10, stiffness: 160}});
  return (
    <Img
      src={staticFile(BRAND.logoIcon)}
      style={{width, transform: `scale(${s}) rotate(${(1 - s) * -25}deg)`, opacity: Math.min(1, s * 1.5)}}
    />
  );
};

export const TopBrand: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 14], [0, 1], clampOpts);
  return (
    <div style={{position: 'absolute', top: 140, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}>
      <Img src={staticFile(BRAND.logoFull)} style={{height: 66}} />
    </div>
  );
};

/** Typed mono line, e.g. "// quick tip". */
export const Kicker: React.FC<{text: string; at?: number; color?: string; speed?: number}> = ({
  text,
  at = 0,
  color = C.teal,
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const chars = Math.max(0, Math.floor((frame - at) * speed));
  const caret = frame - at >= 0 && Math.floor(frame / 9) % 2 === 0;
  return (
    <div style={{fontFamily: F.mono, fontWeight: 500, fontSize: 40, color, minHeight: 50}}>
      {text.slice(0, chars)}
      <span style={{opacity: caret ? 1 : 0}}>▍</span>
    </div>
  );
};

/** Font size that keeps a title readable at any length. */
export const titleSize = (text: string, big = false) => {
  const n = text.length;
  const longest = Math.max(...text.split(/\s+/).map((w) => w.length));
  let size = n <= 8 ? 230 : n <= 16 ? 170 : n <= 26 ? 132 : n <= 40 ? 108 : n <= 60 ? 92 : 80;
  if (!big) size = Math.min(size, 128);
  // a single long word must still fit in the safe width (~846px)
  const maxByWord = 846 / (longest * 0.62);
  return Math.floor(Math.min(size, maxByWord));
};

/** Wrapping headline with the spring + blur entrance from the first test video. */
export const Title: React.FC<{text: string; at?: number; color?: string; size?: number; big?: boolean}> = ({
  text,
  at = 0,
  color = C.white,
  size,
  big = false,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const fs = size ?? titleSize(text, big);
  const s = spring({frame: frame - at, fps, config: {damping: 15, stiffness: 140, mass: 0.8}});
  const scale = interpolate(s, [0, 1], [1.25, 1]);
  const o = interpolate(frame - at, [0, 6], [0, 1], clampOpts);
  const blur = interpolate(s, [0, 1], [14, 0]);
  return (
    <div
      style={{
        transformOrigin: 'left center',
        fontFamily: F.head,
        fontWeight: 800,
        fontSize: fs,
        lineHeight: 1.04,
        letterSpacing: -fs * 0.022,
        color,
        transform: `scale(${scale})`,
        opacity: o,
        filter: `blur(${blur}px)`,
        textShadow: color === C.teal ? '0 0 60px rgba(0,201,167,0.45)' : '0 10px 40px rgba(0,0,0,0.35)',
      }}
    >
      {text}
    </div>
  );
};

export const Body: React.FC<{text: string; at?: number; size?: number; color?: string}> = ({
  text,
  at = 0,
  size = 58,
  color = C.muted,
}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame - at, [0, 12], [0, 1], clampOpts);
  const y = interpolate(frame - at, [0, 14], [24, 0], clampOpts);
  return (
    <div
      style={{
        fontFamily: F.body,
        fontWeight: 500,
        fontSize: size,
        lineHeight: 1.3,
        color,
        whiteSpace: 'pre-line',
        opacity: o,
        transform: `translateY(${y}px)`,
      }}
    >
      {text}
    </div>
  );
};

/** Pill with mono text that pops in. Inline by default; pass x/y to place it absolutely. */
export const Chip: React.FC<{
  text: string;
  at: number;
  color?: string;
  check?: boolean;
  size?: number;
  x?: number;
  y?: number;
  float?: boolean;
}> = ({text, at, color = C.teal, check, size = 38, x, y, float = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at, fps, config: {damping: 12, stiffness: 180}});
  const fl = float ? Math.sin((frame - at) / 16) * 5 : 0;
  const abs = x !== undefined && y !== undefined;
  return (
    <div
      style={{
        position: abs ? 'absolute' : 'relative',
        left: x,
        top: y,
        alignSelf: 'flex-start',
        transform: `translateY(${fl}px) scale(${s})`,
        transformOrigin: 'left center',
        opacity: Math.min(1, s * 1.5),
        background: 'rgba(42,42,61,0.92)',
        border: '2px solid rgba(255,255,255,0.08)',
        borderRadius: 22,
        padding: '18px 28px',
        fontFamily: F.mono,
        fontWeight: 500,
        fontSize: size,
        color,
        maxWidth: 846,
        boxShadow: '0 20px 50px rgba(0,0,0,0.35)',
      }}
    >
      {check ? <span style={{color: C.teal}}>✓ </span> : null}
      {text}
    </div>
  );
};

export const Bot: React.FC<{
  pose: Pose;
  width: number;
  x: number;
  y: number;
  rotate?: number;
  scale?: number;
  bob?: number;
  glow?: boolean;
}> = ({pose, width, x, y, rotate = 0, scale = 1, bob = 12, glow}) => {
  const frame = useCurrentFrame();
  const by = Math.sin(frame / 12) * bob;
  const br = Math.sin(frame / 18) * 2;
  const flick = 0.75 + 0.25 * Math.sin(frame * 1.9) * Math.cos(frame * 0.7);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width,
        transform: `translateY(${by}px) rotate(${rotate + br}deg) scale(${scale})`,
        transformOrigin: 'center center',
      }}
    >
      {glow ? (
        <div
          style={{
            position: 'absolute',
            left: '20%',
            top: '70%',
            width: '70%',
            height: '30%',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,201,74,0.45), rgba(255,122,47,0.2) 45%, transparent 70%)',
            opacity: flick,
            filter: 'blur(16px)',
          }}
        />
      ) : null}
      <Img src={staticFile(`img/dynabot-${pose}.png`)} style={{width: '100%', position: 'relative'}} />
    </div>
  );
};

/**
 * Small bot that rises into the bottom-right corner of a slide.
 * With captions on, it sits smaller and higher so it ends above the caption line (y 1350).
 */
export const CornerBot: React.FC<{pose: Pose; at?: number; high?: boolean}> = ({pose, at = 4, high = false}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const rise = spring({frame: frame - at, fps, config: {damping: 15, stiffness: 80}});
  const w = high ? (pose === 'code' ? 290 : 230) : pose === 'code' ? 380 : 300;
  const y = high ? 1010 : 1250;
  return <Bot pose={pose} width={w} x={1080 - w - 40} y={interpolate(rise, [0, 1], [1950, y])} bob={8} glow={pose === 'fly'} />;
};

/** Vertical space for slide content, depending on what else shares the lower half. */
export const contentBottom = ({bot, captions}: {bot: boolean; captions: boolean}) =>
  captions ? (bot ? 990 : 1310) : bot ? 1230 : 1380;

/** Diagonal teal swipe that covers the cut at frame `at`. */
export const Wipe: React.FC<{at: number}> = ({at}) => {
  const frame = useCurrentFrame();
  if (frame < at - 8 || frame > at + 8) return null;
  const p = interpolate(frame, [at - 8, at + 8], [-1.3, 1.3], clampOpts);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: -400,
          bottom: -400,
          left: `${p * 100}%`,
          width: '120%',
          marginLeft: '-10%',
          transform: 'skewX(-16deg)',
          background: `linear-gradient(90deg, ${C.tealDark} 0%, ${C.teal} 40%, ${C.teal} 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Segmented progress bar for the body slides. */
export const Progress: React.FC<{count: number; index: number; localFrame: number; length: number}> = ({
  count,
  index,
  localFrame,
  length,
}) => (
  <div style={{position: 'absolute', top: 250, left: SAFE.left, right: SAFE.left, display: 'flex', gap: 12}}>
    {new Array(count).fill(0).map((_, i) => {
      const fill = i < index ? 1 : i > index ? 0 : Math.min(1, localFrame / Math.max(1, length - 10));
      return (
        <div key={i} style={{flex: 1, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.12)', overflow: 'hidden'}}>
          <div style={{width: `${fill * 100}%`, height: '100%', background: C.teal}} />
        </div>
      );
    })}
  </div>
);

export const Sfx: React.FC<{src: string; at: number; volume?: number}> = ({src, at, volume = 1}) => (
  <Sequence from={Math.max(0, Math.round(at))} layout="none">
    <Audio src={staticFile(`audio/${src}`)} volume={volume} />
  </Sequence>
);

/** Column that holds a scene's text inside the safe area. */
export const Stack: React.FC<{children: React.ReactNode; top?: number; gap?: number; bottom?: number}> = ({
  children,
  top = SAFE.top,
  gap = 36,
  bottom,
}) => (
  <div
    style={{
      position: 'absolute',
      top,
      // with a bottom edge the column is centered vertically in the space between
      bottom: bottom !== undefined ? 1920 - bottom : undefined,
      left: SAFE.left,
      right: SAFE.right,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: bottom !== undefined ? 'center' : 'flex-start',
      gap,
    }}
  >
    {children}
  </div>
);
