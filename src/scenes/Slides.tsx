import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Body, Chip, contentBottom, CornerBot, Stack, Title, titleSize} from '../components';
import {C, F} from '../theme';
import type {Pose, Slide} from '../types';
import {VisualView} from '../visuals';

const clampOpts = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const Counter: React.FC<{index: number; count: number; accent: string}> = ({index, count, accent}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 8], [0, 1], clampOpts);
  return (
    <div style={{fontFamily: F.mono, fontWeight: 500, fontSize: 40, color: accent, opacity: o}}>
      {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
    </div>
  );
};

const Terminal: React.FC<{lines: string[]; at: number}> = ({lines, at}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at + 10, fps, config: {damping: 15, stiffness: 110}});
  // slower typing than the first test: one character per frame
  let budget = Math.max(0, Math.floor(frame - at));
  const colors = [C.yellow, C.white, C.orange, C.teal];
  return (
    <div
      style={{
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
      <div style={{padding: '24px 30px 32px', fontFamily: F.mono, fontWeight: 500, fontSize: 32, lineHeight: 1.7}}>
        {lines.map((l, i) => {
          const n = Math.min(l.length, budget);
          budget -= n;
          const typing = n > 0 && n < l.length;
          const done = l.startsWith('âœ“');
          return (
            <div key={i} style={{color: done ? C.teal : colors[i % colors.length], minHeight: '1.7em', whiteSpace: 'pre-wrap'}}>
              <span style={{color: C.muted, opacity: 0.5}}>{i + 1} </span>
              {l.slice(0, n)}
              {typing ? <span style={{color: C.teal}}>â–</span> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Card: React.FC<{label: string; text: string; color: string; at: number}> = ({label, text, color, at}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at, fps, config: {damping: 14, stiffness: 120}});
  return (
    <div
      style={{
        background: 'rgba(42,42,61,0.92)',
        border: `2px solid ${color}55`,
        borderRadius: 28,
        padding: '30px 36px',
        opacity: s,
        transform: `translateX(${(1 - s) * -60}px)`,
      }}
    >
      <div style={{fontFamily: F.mono, fontSize: 34, color, marginBottom: 12}}>{label}</div>
      <div style={{fontFamily: F.body, fontWeight: 500, fontSize: 50, lineHeight: 1.28, color: C.white}}>{text}</div>
    </div>
  );
};

/** Frame (inside the slide) at which each slide plays its "success" sound. */
export const slideCues = (s: Slide): {pop: number[]; ding: number[]; keys: number[]} => {
  switch (s.kind) {
    case 'checklist':
      return {pop: s.items.map((_, i) => 20 + i * 24), ding: [], keys: []};
    case 'stat':
      return {pop: [], ding: [22], keys: []};
    case 'code':
      return {pop: [], ding: [], keys: [s.title ? 26 : 12]};
    case 'beforeAfter':
      return {pop: [16, 44], ding: [44], keys: []};
    case 'stack':
      return {pop: s.items.map((_, i) => 22 + i * 10), ding: [], keys: []};
    default:
      return {pop: [8], ding: [], keys: []};
  }
};

/** Frame at which a slide's visual comes in: after the text has landed. */
const visualAt = (s: Slide) => {
  switch (s.kind) {
    case 'point':
      return s.body ? (s.code ? 46 : 34) : 20;
    case 'stat':
      return s.body ? 40 : 30;
    case 'checklist':
      return 20 + s.items.length * 24;
    case 'beforeAfter':
      return 64;
    case 'stack':
      return 34 + s.items.length * 10;
    default:
      return 36;
  }
};

export const SlideScene: React.FC<{
  slide: Slide;
  /** Position among the 'point' slides and how many there are (numbered "01 / 03"). */
  pointIndex: number;
  pointCount: number;
  accent: string;
  defaultBot: Pose;
  /** Scene length in frames (visuals pace their animation to it). */
  length: number;
  /** Captions run along the bottom, so the content and the bot move up. */
  captions: boolean;
}> = ({slide, pointIndex, pointCount, accent, defaultBot, length, captions}) => {
  // a visual takes the bot's place unless the script asks for the bot explicitly
  const bot = slide.bot === undefined ? (slide.visual ? null : defaultBot) : slide.bot;
  const frame = useCurrentFrame();
  // titles run smaller when a visual shares the slide
  const ts = (t: string) => (slide.visual ? Math.min(titleSize(t), 104) : undefined);
  let content: React.ReactNode;

  switch (slide.kind) {
    case 'point':
      content = (
        <>
          {pointCount > 1 ? <Counter index={pointIndex} count={pointCount} accent={accent} /> : null}
          <Title text={slide.title} at={6} size={ts(slide.title)} />
          {slide.body ? <Body text={slide.body} at={20} /> : null}
          {slide.code ? <Chip text={slide.code} at={34} color={C.yellow} size={34} /> : null}
        </>
      );
      break;
    case 'stat': {
      const pop = interpolate(frame, [4, 22], [0, 1], clampOpts);
      content = (
        <>
          <div style={{transform: `scale(${0.7 + 0.3 * pop})`, transformOrigin: 'left center', opacity: pop}}>
            <Title text={slide.value} at={4} color={C.teal} size={(slide.value.length <= 5 ? 300 : slide.value.length <= 8 ? 220 : 150) * (slide.visual ? 0.7 : 1)} />
          </div>
          <Title text={slide.label} at={18} size={ts(slide.label)} />
          {slide.body ? <Body text={slide.body} at={32} /> : null}
          {slide.source ? (
            <div style={{fontFamily: F.mono, fontSize: 30, color: C.muted, opacity: interpolate(frame, [40, 52], [0, 0.8], clampOpts)}}>
              Source: {slide.source}
            </div>
          ) : null}
        </>
      );
      break;
    }
    case 'code':
      content = (
        <>
          {slide.title ? <Title text={slide.title} at={6} size={ts(slide.title)} /> : null}
          <Terminal lines={slide.lines} at={slide.title ? 20 : 8} />
          {slide.caption ? <Body text={slide.caption} at={slide.title ? 40 : 28} /> : null}
        </>
      );
      break;
    case 'checklist':
      content = (
        <>
          {slide.title ? <Title text={slide.title} at={6} size={ts(slide.title)} /> : null}
          {slide.items.map((t, i) => (
            <Chip key={t} text={t} check at={20 + i * 24} color={C.white} size={46} />
          ))}
        </>
      );
      break;
    case 'beforeAfter':
      content = (
        <>
          {slide.title ? <Title text={slide.title} at={6} size={ts(slide.title)} /> : null}
          <Card label="BEFORE" text={slide.before} color={C.orange} at={16} />
          <Card label="AFTER" text={slide.after} color={C.teal} at={44} />
        </>
      );
      break;
    case 'stack':
      content = (
        <>
          {slide.title ? <Title text={slide.title} at={6} size={ts(slide.title)} /> : null}
          <div style={{display: 'flex', flexWrap: 'wrap', gap: 20}}>
            {slide.items.map((t, i) => (
              <Chip key={t} text={t} at={22 + i * 10} size={40} float={false} />
            ))}
          </div>
          {slide.body ? <Body text={slide.body} at={30 + slide.items.length * 10} /> : null}
        </>
      );
      break;
  }

  return (
    <AbsoluteFill>
      <Stack top={320} bottom={contentBottom({bot: !!bot, captions})} gap={38}>
        {content}
        {slide.visual ? <VisualView visual={slide.visual} at={visualAt(slide)} length={length} /> : null}
      </Stack>
      {bot ? <CornerBot pose={bot} high={captions} /> : null}
    </AbsoluteFill>
  );
};
