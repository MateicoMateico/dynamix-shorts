import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Bot, LogoFull} from '../components';
import {BEAT, BRAND, C, F} from '../theme';

/** Brand outro: logo, "Fix. Build. Done.", waving Dynabot, CTA and URL. */
export const EndCard: React.FC<{tagline?: string; cta?: string; url?: string}> = ({
  tagline = BRAND.tagline,
  cta = BRAND.cta,
  url = BRAND.url,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const bot = spring({frame: frame - 30, fps, config: {damping: 13, stiffness: 80}});
  const ctaS = spring({frame: frame - 70, fps, config: {damping: 11, stiffness: 150}});
  const pulse = frame > 85 ? 1 + Math.max(0, Math.sin((frame - 85) / 8)) * 0.035 : 1;
  const urlO = interpolate(frame, [88, 102], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const words = tagline.split(' ');
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 300, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <LogoFull width={780} at={4} />
      </div>
      <div style={{position: 'absolute', top: 560, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 26}}>
        {words.map((w, i) => {
          const s = spring({frame: frame - Math.round(30 + BEAT * 1.5 * i), fps, config: {damping: 12, stiffness: 180}});
          const last = i === words.length - 1;
          return (
            <span
              key={w + i}
              style={{
                fontFamily: F.head,
                fontWeight: 800,
                fontSize: 92,
                letterSpacing: -2,
                color: last ? C.teal : C.white,
                opacity: Math.min(1, s * 1.4),
                transform: `translateY(${(1 - s) * 30}px) scale(${0.8 + 0.2 * s})`,
                display: 'inline-block',
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
      <Bot pose="wave" width={280} x={400} y={interpolate(bot, [0, 1], [1500, 720])} bob={6} />
      <div
        style={{
          position: 'absolute',
          top: 1290,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          transform: `scale(${ctaS * pulse})`,
          opacity: Math.min(1, ctaS * 1.5),
        }}
      >
        <div
          style={{
            background: C.teal,
            color: C.bgDeep,
            fontFamily: F.head,
            fontWeight: 700,
            fontSize: 52,
            padding: '30px 60px',
            borderRadius: 26,
            boxShadow: '0 20px 60px rgba(0,201,167,0.35)',
          }}
        >
          {cta}
        </div>
      </div>
      <div style={{position: 'absolute', top: 1440, left: 0, right: 0, textAlign: 'center', fontFamily: F.mono, fontWeight: 500, fontSize: 40, color: C.muted, opacity: urlO}}>
        {url}
      </div>
    </AbsoluteFill>
  );
};
