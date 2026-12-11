import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, SAFE} from './theme';
import type {VoiceWord} from './voice';

type Chunk = {words: VoiceWord[]; start: number; end: number};

const MAX_WORDS = 3;
const MAX_CHARS = 20;

/** Group words into short caption chunks, breaking after punctuation. */
export const chunkWords = (words: VoiceWord[]): Chunk[] => {
  const chunks: Chunk[] = [];
  let cur: VoiceWord[] = [];
  const flush = () => {
    if (cur.length) chunks.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end});
    cur = [];
  };
  for (const w of words) {
    const len = cur.reduce((n, x) => n + x.text.length + 1, 0) + w.text.length;
    if (cur.length >= MAX_WORDS || (cur.length > 0 && len > MAX_CHARS)) flush();
    cur.push(w);
    if (/[.,!?;:…]$/.test(w.text)) flush();
  }
  flush();
  return chunks;
};

/**
 * TikTok-style captions in the lower third (above the Reels/TikTok UI).
 * `lead` is the frame inside the scene where the voice line starts.
 */
export const Captions: React.FC<{words: VoiceWord[]; lead: number}> = ({words, lead}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = (frame - lead) / fps;
  const chunks = chunkWords(words);
  const idx = chunks.findIndex((c, i) => {
    const next = chunks[i + 1];
    const until = next && next.start - c.end < 0.6 ? next.start : c.end + 0.35;
    return t >= c.start - 0.05 && t < until;
  });
  if (idx < 0) return null;
  const chunk = chunks[idx];
  const pop = spring({frame: frame - lead - Math.round(chunk.start * fps), fps, config: {damping: 14, stiffness: 220}});

  return (
    <div
      style={{
        position: 'absolute',
        top: 1350,
        left: SAFE.left,
        right: SAFE.right - 40,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          transform: `scale(${0.85 + 0.15 * pop})`,
          opacity: Math.min(1, pop * 2),
          background: 'rgba(22,22,31,0.78)',
          border: '2px solid rgba(255,255,255,0.08)',
          borderRadius: 26,
          padding: '14px 30px 18px',
          textAlign: 'center',
          fontFamily: F.head,
          fontWeight: 800,
          fontSize: 62,
          lineHeight: 1.15,
          letterSpacing: -1,
          boxShadow: '0 16px 40px rgba(0,0,0,0.35)',
        }}
      >
        {chunk.words.map((w, i) => {
          const active = t >= w.start - 0.03 && t < w.end + 0.05;
          const said = t >= w.end;
          return (
            <span key={i} style={{color: active ? C.teal : said ? C.white : 'rgba(255,255,255,0.55)'}}>
              {i > 0 ? ' ' : ''}
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
