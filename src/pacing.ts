import {FPS} from './theme';
import type {ShortProps, Slide} from './types';
import {sceneVoice, voiceSeconds} from './voice';

// Reading pace for on-screen text. 2.6 words/s is unhurried on purpose:
// viewers read while the animation plays, and the first test felt rushed.
const WORDS_PER_SEC = 2.6;
const BASE_SEC = 1.5; // time for the entrance animation before reading starts
const MIN_SEC = 3.4;
const MAX_SEC = 10;
const VISUAL_SEC = 1.2; // extra time to take in an illustration

export const END_CARD_SEC = 5.5;

const words = (...parts: (string | undefined)[]) =>
  parts
    .filter(Boolean)
    .join(' ')
    .split(/\s+/)
    .filter((w) => w.length > 0).length;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export const slideText = (s: Slide): (string | undefined)[] => {
  switch (s.kind) {
    case 'point':
      return [s.title, s.body, s.code];
    case 'stat':
      return [s.value, s.label, s.body];
    case 'code':
      // typing runs at one character per frame, so long lines need more time
      return [s.title, s.caption, ...s.lines.map((l) => 'code '.repeat(Math.ceil(l.length / 9)))];
    case 'checklist':
      return [s.title, ...s.items, 'pause'];
    case 'beforeAfter':
      return [s.title, 'before', s.before, 'after', s.after];
    case 'stack':
      return [s.title, s.body, ...s.items];
  }
};

const secFor = (texts: (string | undefined)[], pace: number, extra = 0) =>
  clamp(BASE_SEC + words(...texts) / WORDS_PER_SEC + extra, MIN_SEC, MAX_SEC) * pace;

// The hook must grab attention fast, so it gets its own, tighter timing
const hookSec = (texts: (string | undefined)[], pace: number) => clamp(1.4 + words(...texts) / 3.2, 3, 5.2) * pace;

export type Timeline = {starts: number[]; lengths: number[]; total: number};

/**
 * Frames for [hook, ...slides, end card].
 * Each scene lasts the longer of: its reading time, or its voice line plus lead-in and a pause.
 */
export const buildTimeline = (p: ShortProps): Timeline => {
  const pace = p.pace ?? 1;
  const v = (i: number, say?: string) => voiceSeconds(sceneVoice(p.voice, i, say));
  const secs = [
    p.hook.seconds ?? Math.max(hookSec([p.hook.kicker, p.hook.title, p.hook.sub], pace), v(0, p.hook.say)),
    ...p.slides.map((s, i) => s.seconds ?? Math.max(secFor(slideText(s), pace, s.visual ? VISUAL_SEC : 0), v(i + 1, s.say))),
    p.outro?.seconds ?? Math.max(END_CARD_SEC, v(p.slides.length + 1, p.outro?.say)),
  ];
  const lengths = secs.map((s) => Math.round(s * FPS));
  const starts: number[] = [];
  let t = 0;
  for (const l of lengths) {
    starts.push(t);
    t += l;
  }
  return {starts, lengths, total: t};
};
