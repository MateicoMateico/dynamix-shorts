import React from 'react';
import {Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {LOGOS, type LogoRef} from './logos';
import {C, F} from './theme';
import type {Visual} from './types';

// Illustrations that sit under a slide's text. All drawn in code (no stock art), in brand colors.
// `at` = frame (inside the scene) where the visual starts; `length` = scene length in frames.

const clampOpts = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const W = 846; // safe content width

const useEnter = (at: number, damping = 14, stiffness = 120) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - at, fps, config: {damping, stiffness}});
};

const Panel: React.FC<{children: React.ReactNode; at: number; style?: React.CSSProperties}> = ({children, at, style}) => {
  const s = useEnter(at, 15, 110);
  return (
    <div
      style={{
        width: W,
        borderRadius: 28,
        background: 'rgba(42,42,61,0.95)',
        border: '2px solid rgba(255,255,255,0.08)',
        boxShadow: '0 30px 80px rgba(0,0,0,0.45)',
        opacity: Math.min(1, s * 1.4),
        transform: `translateY(${(1 - s) * 70}px)`,
        overflow: 'hidden',
        // never let the column squeeze (and clip) the panel
        flexShrink: 0,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/* ---------- logos ---------- */

export const LogoTile: React.FC<{logo: LogoRef; size: number; at: number}> = ({logo, size, at}) => {
  const s = useEnter(at, 11, 170);
  const label = typeof logo === 'string' ? LOGOS[logo].title : logo.label;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: Math.min(1, s * 1.5), transform: `scale(${0.6 + 0.4 * s})`}}>
      <div
        style={{
          width: size,
          height: size,
          borderRadius: size * 0.24,
          background: '#F7F7FA',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 18px 44px rgba(0,0,0,0.4)',
        }}
      >
        {typeof logo === 'string' ? (
          <svg viewBox="0 0 24 24" width={size * 0.58} height={size * 0.58}>
            <path d={LOGOS[logo].path} fill={`#${LOGOS[logo].hex}`} />
          </svg>
        ) : (
          <Img src={staticFile(logo.src)} style={{width: size * 0.62, height: size * 0.62, objectFit: 'contain'}} />
        )}
      </div>
      <div style={{fontFamily: F.mono, fontWeight: 500, fontSize: Math.max(24, size * 0.17), color: C.muted}}>{label}</div>
    </div>
  );
};

const Logos: React.FC<{items: LogoRef[]; size?: number; at: number}> = ({items, size, at}) => {
  const sz = size ?? (items.length <= 2 ? 170 : items.length <= 4 ? 150 : 124);
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', gap: 34, width: W, flexShrink: 0}}>
      {items.map((l, i) => (
        <LogoTile key={i} logo={l} size={sz} at={at + i * 7} />
      ))}
    </div>
  );
};

/* ---------- WordPress plugin list (mockup, not a screenshot) ---------- */

const WP = {bg: '#FFFFFF', head: '#F6F7F7', text: '#1D2327', muted: '#646970', blue: '#2271B1', line: '#DCDCDE'};

const Toggle: React.FC<{on: number}> = ({on}) => (
  <div style={{width: 74, height: 40, borderRadius: 20, background: on > 0.5 ? WP.blue : '#C3C4C7', position: 'relative'}}>
    <div style={{position: 'absolute', top: 5, left: 5 + on * 34, width: 30, height: 30, borderRadius: 15, background: '#fff'}} />
  </div>
);

const Plugins: React.FC<{active: number; items: {name: string; heavy?: boolean; unused?: boolean}[]; at: number; length: number}> = ({
  active,
  items,
  at,
  length,
}) => {
  const frame = useCurrentFrame();
  const off = at + Math.round(length * 0.5); // unused plugins switch off halfway through
  const unused = items.filter((p) => p.unused).length;
  const offP = interpolate(frame, [off, off + 18], [0, 1], clampOpts);
  const count = Math.round(active - unused * offP);
  return (
    <Panel at={at} style={{background: WP.bg, border: 'none'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '24px 30px', background: WP.head, borderBottom: `2px solid ${WP.line}`}}>
        <svg viewBox="0 0 24 24" width={44} height={44}>
          <path d={LOGOS.wordpress.path} fill={WP.text} />
        </svg>
        <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 40, color: WP.text}}>Plugins</div>
        <div style={{marginLeft: 'auto', fontFamily: F.body, fontWeight: 500, fontSize: 32, color: WP.blue}}>
          Active <span style={{fontWeight: 700}}>({count})</span>
        </div>
      </div>
      {items.map((p, i) => {
        const s = interpolate(frame - at - 10 - i * 7, [0, 10], [0, 1], clampOpts);
        const on = p.unused ? 1 - offP : 1;
        const badge = p.heavy ? interpolate(frame - at - 30 - i * 7, [0, 10], [0, 1], clampOpts) : 0;
        return (
          <div
            key={p.name}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              padding: '15px 30px',
              borderBottom: `2px solid ${WP.line}`,
              opacity: s * (p.unused ? 1 - offP * 0.55 : 1),
              transform: `translateX(${(1 - s) * 40}px)`,
            }}
          >
            <div
              style={{
                fontFamily: F.body,
                fontWeight: 700,
                fontSize: 36,
                color: WP.text,
                textDecoration: p.unused && offP > 0.5 ? 'line-through' : 'none',
                flex: 1,
              }}
            >
              {p.name}
            </div>
            {p.heavy ? (
              <div
                style={{
                  fontFamily: F.mono,
                  fontSize: 26,
                  fontWeight: 500,
                  color: '#fff',
                  background: C.orange,
                  borderRadius: 12,
                  padding: '6px 14px',
                  opacity: badge,
                  transform: `scale(${0.7 + 0.3 * badge})`,
                }}
              >
                +scripts
              </div>
            ) : null}
            {p.unused ? (
              <div style={{fontFamily: F.mono, fontSize: 26, color: WP.muted, opacity: badge || 1}}>{offP > 0.5 ? 'removed' : 'unused'}</div>
            ) : null}
            <Toggle on={on} />
          </div>
        );
      })}
    </Panel>
  );
};

/* ---------- score gauge (PageSpeed-style) ---------- */

const scoreColor = (v: number) => (v >= 90 ? '#0CCE6B' : v >= 50 ? '#FFA400' : '#FF4E42');

const Gauge: React.FC<{from: number; to?: number; label?: string; note?: string; at: number; length: number}> = ({
  from,
  to,
  label = 'Performance',
  note,
  at,
  length,
}) => {
  const frame = useCurrentFrame();
  // hold the "before" score ~1.2 s, then climb to the "after" score in 1 s
  const mid = at + Math.max(36, Math.round((length - at) * 0.3));
  const first = interpolate(frame, [at + 6, at + 30], [0, from], clampOpts);
  const v = Math.round(to === undefined ? first : frame < mid ? first : interpolate(frame, [mid, mid + 30], [from, to], clampOpts));
  const R = 130;
  const len = 2 * Math.PI * R;
  const color = scoreColor(v);
  return (
    <Panel at={at} style={{display: 'flex', alignItems: 'center', gap: 44, padding: '30px 40px'}}>
      <svg width={260} height={260} viewBox="0 0 320 320">
        <circle cx={160} cy={160} r={R} fill={`${color}22`} stroke={`${color}33`} strokeWidth={22} />
        <circle
          cx={160}
          cy={160}
          r={R}
          fill="none"
          stroke={color}
          strokeWidth={22}
          strokeLinecap="round"
          strokeDasharray={`${(len * v) / 100} ${len}`}
          transform="rotate(-90 160 160)"
        />
        <text x={160} y={160} dy="0.35em" textAnchor="middle" fontFamily={F.head} fontWeight={800} fontSize={110} fill={color}>
          {v}
        </text>
      </svg>
      <div style={{display: 'flex', flexDirection: 'column', gap: 14}}>
        <div style={{fontFamily: F.head, fontWeight: 700, fontSize: 52, color: C.white}}>{label}</div>
        {note ? <div style={{fontFamily: F.mono, fontSize: 28, color: C.muted}}>{note}</div> : null}
      </div>
    </Panel>
  );
};

/* ---------- file size bars ---------- */

const fmtKb = (kb: number) => (kb >= 1000 ? `${(kb / 1000).toFixed(1)} MB` : `${Math.round(kb)} KB`);

const FileSize: React.FC<{from: {label: string; kb: number}; to: {label: string; kb: number}; at: number; length: number}> = ({
  from,
  to,
  at,
  length,
}) => {
  const frame = useCurrentFrame();
  const shrinkAt = at + Math.round(length * 0.4);
  const p = interpolate(frame, [shrinkAt, shrinkAt + 36], [0, 1], clampOpts);
  const eased = 1 - Math.pow(1 - p, 3);
  const ratio = Math.max(0.05, to.kb / from.kb);
  const toW = 1 - (1 - ratio) * eased;
  const kb = from.kb + (to.kb - from.kb) * eased;
  const row = (label: string, size: string, width: number, color: string, o: number) => (
    <div style={{display: 'flex', flexDirection: 'column', gap: 14, opacity: o}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.mono, fontSize: 34, color: C.white}}>
        <span>{label}</span>
        <span style={{color}}>{size}</span>
      </div>
      <div style={{height: 34, borderRadius: 17, background: 'rgba(255,255,255,0.08)'}}>
        <div style={{width: `${width * 100}%`, height: '100%', borderRadius: 17, background: color}} />
      </div>
    </div>
  );
  return (
    <Panel at={at} style={{padding: '40px 44px', display: 'flex', flexDirection: 'column', gap: 40}}>
      {row(from.label, fmtKb(from.kb), interpolate(frame, [at + 6, at + 26], [0, 1], clampOpts), C.orange, 1)}
      {row(to.label, fmtKb(kb), toW, C.teal, interpolate(frame, [shrinkAt - 12, shrinkAt], [0, 1], clampOpts))}
    </Panel>
  );
};

/* ---------- cache diagram ---------- */

const Node: React.FC<{text: string; color: string; o?: number}> = ({text, color, o = 1}) => (
  <div
    style={{
      fontFamily: F.mono,
      fontWeight: 500,
      fontSize: 27,
      color,
      border: `2px solid ${color}88`,
      background: `${color}18`,
      borderRadius: 18,
      padding: '10px 18px',
      textAlign: 'center',
      whiteSpace: 'pre-line',
      opacity: o,
    }}
  >
    {text}
  </div>
);

const Lane: React.FC<{title: string; middle: string; color: string; travel: number; at: number; o: number; note: string}> = ({
  title,
  middle,
  color,
  travel,
  at,
  o,
  note,
}) => {
  const frame = useCurrentFrame();
  const loop = travel + 14;
  const t = Math.max(0, frame - at) % loop;
  const p = Math.min(1, t / travel);
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 16, opacity: o}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.head, fontWeight: 700, fontSize: 36, color}}>
        <span>{title}</span>
        <span style={{fontFamily: F.mono, fontWeight: 500, fontSize: 28, color: C.muted}}>{note}</span>
      </div>
      <div style={{position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <div style={{position: 'absolute', left: 60, right: 60, top: '50%', height: 4, background: `${color}55`}} />
        <div
          style={{
            position: 'absolute',
            left: `calc(${60}px + ${p} * (100% - 120px) - 14px)`,
            top: 'calc(50% - 14px)',
            width: 28,
            height: 28,
            borderRadius: 14,
            background: color,
            boxShadow: `0 0 24px ${color}`,
            opacity: frame >= at ? 1 : 0,
          }}
        />
        <div style={{position: 'relative'}}>
          <Node text="Visitor" color={C.white} />
        </div>
        <div style={{position: 'relative'}}>
          <Node text={middle} color={color} />
        </div>
        <div style={{position: 'relative'}}>
          <Node text="Page" color={C.white} />
        </div>
      </div>
    </div>
  );
};

const Cache: React.FC<{at: number; length: number}> = ({at, length}) => {
  const frame = useCurrentFrame();
  const second = at + Math.round(length * 0.35);
  return (
    <Panel at={at} style={{padding: '28px 36px', display: 'flex', flexDirection: 'column', gap: 34}}>
      <Lane title="No cache" middle={'PHP +\ndatabase'} color={C.orange} travel={70} at={at + 10} o={1} note="builds every time" />
      <Lane
        title="With cache"
        middle="Cache"
        color={C.teal}
        travel={18}
        at={second}
        o={interpolate(frame, [second - 10, second], [0, 1], clampOpts)}
        note="ready-made copy"
      />
    </Panel>
  );
};

/* ---------- screenshot in a browser window ---------- */

const Screenshot: React.FC<{
  src: string;
  url?: string;
  aspect: number;
  focus?: {x: number; y: number; w: number};
  height?: number;
  at: number;
  length: number;
}> = ({src, url, aspect, focus = {x: 0, y: 0, w: 1}, height = 520, at, length}) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [at, at + length], [1, 1.08], clampOpts);
  const imgW = W / focus.w;
  return (
    <Panel at={at} style={{background: '#F1F1F4'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '18px 22px', background: C.card}}>
        {[C.orange, C.yellow, C.teal].map((c) => (
          <div key={c} style={{width: 16, height: 16, borderRadius: 8, background: c, opacity: 0.85}} />
        ))}
        {url ? (
          <div
            style={{
              marginLeft: 16,
              flex: 1,
              fontFamily: F.mono,
              fontSize: 24,
              color: C.muted,
              background: 'rgba(255,255,255,0.06)',
              borderRadius: 12,
              padding: '8px 18px',
            }}
          >
            {url}
          </div>
        ) : null}
      </div>
      <div style={{position: 'relative', height, overflow: 'hidden'}}>
        <Img
          src={staticFile(src)}
          style={{
            position: 'absolute',
            width: imgW,
            height: imgW * aspect,
            left: -focus.x * imgW,
            top: -focus.y * imgW * aspect,
            transform: `scale(${zoom})`,
            transformOrigin: '30% 20%',
          }}
        />
      </div>
    </Panel>
  );
};

/* ---------- days grid ---------- */

const Days: React.FC<{count: number; label?: string; at: number; length: number}> = ({count, label, at, length}) => {
  const frame = useCurrentFrame();
  const span = Math.max(30, Math.round(length * 0.45));
  const filled = interpolate(frame, [at + 10, at + 10 + span], [0, count], clampOpts);
  const perRow = Math.min(count, 10);
  const gap = 12;
  const size = (W - (perRow - 1) * gap) / perRow;
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 22, width: W, flexShrink: 0}}>
      <div style={{display: 'flex', flexWrap: 'wrap', gap}}>
        {new Array(count).fill(0).map((_, i) => {
          const f = Math.min(1, Math.max(0, filled - i));
          const s = interpolate(frame - at - i * 2, [0, 10], [0, 1], clampOpts);
          return (
            <div
              key={i}
              style={{
                width: size,
                height: size * 1.25,
                borderRadius: 16,
                border: `2px solid ${f > 0 ? C.yellow : 'rgba(255,255,255,0.12)'}`,
                background: f > 0 ? `rgba(255,201,74,${0.18 * f})` : 'rgba(42,42,61,0.9)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: s,
                transform: `scale(${0.9 + 0.1 * s})`,
              }}
            >
              <div style={{fontFamily: F.mono, fontSize: Math.min(22, size * 0.24), color: C.muted}}>DAY</div>
              <div style={{fontFamily: F.head, fontWeight: 800, fontSize: Math.min(56, size * 0.55), color: f > 0.5 ? C.yellow : C.white}}>{i + 1}</div>
            </div>
          );
        })}
      </div>
      {label ? (
        <div style={{fontFamily: F.mono, fontSize: 30, color: C.muted, opacity: interpolate(frame, [at + 10 + span, at + 20 + span], [0, 1], clampOpts)}}>
          {label}
        </div>
      ) : null}
    </div>
  );
};

/* ---------- step flow ---------- */

const Flow: React.FC<{steps: string[]; at: number; length: number}> = ({steps, at, length}) => {
  const frame = useCurrentFrame();
  const gap = Math.max(10, Math.min(24, Math.round((length * 0.5) / steps.length)));
  return (
    <div style={{display: 'flex', flexDirection: 'column', width: W, flexShrink: 0}}>
      {steps.map((s, i) => {
        const o = interpolate(frame - at - i * gap, [0, 10], [0, 1], clampOpts);
        const line = interpolate(frame - at - i * gap - 6, [0, gap], [0, 1], clampOpts);
        const last = i === steps.length - 1;
        return (
          <div key={s} style={{display: 'flex', gap: 28, alignItems: 'stretch'}}>
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', width: 40}}>
              <div style={{width: 36, height: 36, borderRadius: 18, background: last ? C.teal : C.card, border: `4px solid ${C.teal}`, opacity: o}} />
              {!last ? <div style={{width: 4, flex: 1, minHeight: 34, background: C.teal, transform: `scaleY(${line})`, transformOrigin: 'top'}} /> : null}
            </div>
            <div
              style={{
                fontFamily: F.head,
                fontWeight: 700,
                fontSize: 46,
                color: last ? C.teal : C.white,
                opacity: o,
                transform: `translateX(${(1 - o) * 30}px)`,
                paddingBottom: last ? 0 : 26,
                marginTop: -8,
              }}
            >
              {s}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Renders any Visual. */
export const VisualView: React.FC<{visual: Visual; at: number; length: number}> = ({visual, at, length}) => {
  switch (visual.type) {
    case 'logos':
      return <Logos items={visual.items} size={visual.size} at={at} />;
    case 'plugins':
      return <Plugins active={visual.active} items={visual.items} at={at} length={length} />;
    case 'gauge':
      return <Gauge from={visual.from} to={visual.to} label={visual.label} note={visual.note} at={at} length={length} />;
    case 'filesize':
      return <FileSize from={visual.from} to={visual.to} at={at} length={length} />;
    case 'cache':
      return <Cache at={at} length={length} />;
    case 'screenshot':
      return <Screenshot {...visual} at={at} length={length} />;
    case 'days':
      return <Days count={visual.count} label={visual.label} at={at} length={length} />;
    case 'flow':
      return <Flow steps={visual.steps} at={at} length={length} />;
  }
};
