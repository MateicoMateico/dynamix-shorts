import type {LogoRef} from './logos';
import type {VoiceData} from './voice';

export type Pose = 'fly' | 'wave' | 'code' | 'fix' | 'shield' | 'ai';

export type ShortType = 'tip' | 'fact' | 'case';

/** Illustration shown under a slide's text. See src/visuals.tsx and docs/writing-scripts.md. */
export type Visual =
  | {type: 'logos'; items: LogoRef[]; size?: number}
  | {type: 'plugins'; active: number; items: {name: string; heavy?: boolean; unused?: boolean}[]}
  | {type: 'gauge'; from: number; to?: number; label?: string; note?: string}
  | {type: 'filesize'; from: {label: string; kb: number}; to: {label: string; kb: number}}
  | {type: 'cache'}
  | {type: 'screenshot'; src: string; url?: string; aspect: number; focus?: {x: number; y: number; w: number}; height?: number}
  | {type: 'days'; count: number; label?: string}
  | {type: 'flow'; steps: string[]};

type SceneBase = {
  /** What the voiceover says during this scene (US English). Generates audio + captions. */
  say?: string;
  /** Override the auto timing for this scene (seconds). */
  seconds?: number;
};

type SlideBase = SceneBase & {
  /** Small Dynabot in the corner of the slide. Use null to hide it. Hidden by default when the slide has a visual. */
  bot?: Pose | null;
  visual?: Visual;
};

export type Slide =
  | (SlideBase & {kind: 'point'; title: string; body?: string; code?: string})
  | (SlideBase & {kind: 'stat'; value: string; label: string; body?: string; source?: string})
  | (SlideBase & {kind: 'code'; title?: string; lines: string[]; caption?: string})
  | (SlideBase & {kind: 'checklist'; title?: string; items: string[]})
  | (SlideBase & {kind: 'beforeAfter'; title?: string; before: string; after: string})
  | (SlideBase & {kind: 'stack'; title?: string; items: string[]; body?: string});

export type ShortProps = {
  hook: SceneBase & {kicker?: string; title: string; sub?: string; bot?: Pose; visual?: Visual};
  slides: Slide[];
  outro?: SceneBase & {tagline?: string; cta?: string; url?: string};
  /** 1 = default reading pace. 1.2 = 20% slower, 0.9 = a bit faster. */
  pace?: number;
  musicVolume?: number;
  /** Folder under public/voice/ with the generated voiceover (set by scripts/render.mjs). */
  voiceId?: string | null;
  /** Loaded from public/voice/<voiceId>/manifest.json by calculateMetadata. Don't set by hand. */
  voice?: VoiceData | null;
  /** Word-by-word captions for the voiceover. Default true. */
  captions?: boolean;
};
