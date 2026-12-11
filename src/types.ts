export type Pose = 'fly' | 'wave' | 'code' | 'fix' | 'shield' | 'ai';

export type ShortType = 'tip' | 'fact' | 'case';

type SlideBase = {
  /** Override the auto timing for this slide (seconds). */
  seconds?: number;
  /** Small Dynabot in the corner of the slide. Use null to hide it. */
  bot?: Pose | null;
};

export type Slide =
  | (SlideBase & {kind: 'point'; title: string; body?: string; code?: string})
  | (SlideBase & {kind: 'stat'; value: string; label: string; body?: string; source?: string})
  | (SlideBase & {kind: 'code'; title?: string; lines: string[]; caption?: string})
  | (SlideBase & {kind: 'checklist'; title?: string; items: string[]})
  | (SlideBase & {kind: 'beforeAfter'; title?: string; before: string; after: string})
  | (SlideBase & {kind: 'stack'; title?: string; items: string[]; body?: string});

export type ShortProps = {
  hook: {kicker?: string; title: string; sub?: string; bot?: Pose; seconds?: number};
  slides: Slide[];
  outro?: {tagline?: string; cta?: string; url?: string; seconds?: number};
  /** 1 = default reading pace. 1.2 = 20% slower, 0.9 = a bit faster. */
  pace?: number;
  musicVolume?: number;
  /** Optional voiceover file under public/, e.g. "voice/tip-001.mp3". Ducks the music. */
  voiceover?: string | null;
};
