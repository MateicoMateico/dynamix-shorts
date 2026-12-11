import {staticFile} from 'remotion';
import {FPS} from './theme';

export type VoiceWord = {text: string; start: number; end: number};
export type VoiceScene = {id: string; text: string; file: string; duration: number; words: VoiceWord[]};
export type VoiceData = {voice: string; speed: number; scenes: (VoiceScene | null)[]};

/** The voice starts this long into each scene, after the wipe clears. */
export const VOICE_LEAD = 0.45;
/** Breathing room after the voice ends before the next scene. Keeps the pace unhurried. */
export const VOICE_TAIL = 0.75;

/** Reads public/voice/<id>/manifest.json, written by scripts/voice.py. Missing file = no voice. */
export const loadVoice = async (id?: string | null): Promise<VoiceData | null> => {
  if (!id) return null;
  try {
    const res = await fetch(staticFile(`voice/${id}/manifest.json`), {cache: 'no-store'});
    if (!res.ok) return null;
    return (await res.json()) as VoiceData;
  } catch {
    return null;
  }
};

/**
 * Voice for scene `index`, only if it was generated from the current `say` text.
 * (If you edit `say` in the Studio, that scene goes silent until you run `npm run voice`.)
 */
export const sceneVoice = (voice: VoiceData | null | undefined, index: number, say?: string): VoiceScene | null => {
  const s = voice?.scenes[index];
  if (!s || !say || s.text !== say) return null;
  return s;
};

/** Seconds a scene needs so its voice line fits with lead-in and a pause after. */
export const voiceSeconds = (s: VoiceScene | null) => (s ? VOICE_LEAD + s.duration + VOICE_TAIL : 0);

export const leadFrames = Math.round(VOICE_LEAD * FPS);
