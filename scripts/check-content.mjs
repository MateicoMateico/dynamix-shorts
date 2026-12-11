#!/usr/bin/env node
// Checks every content/*.json script against what the templates accept, without Remotion installed.
//   node scripts/check-content.mjs          (npm run check)
// Errors stop a render from working (unknown slide kind, missing field, unknown logo...).
// Warnings are length guides from docs/writing-scripts.md.
import {readdirSync, readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const logoNames = [...readFileSync(join(root, 'src/logos.ts'), 'utf8').matchAll(/^\s{2}(\w+): si\w+,$/gm)].map((m) => m[1]);

const COMPOSITIONS = ['Tip', 'DevFact', 'ProjectCase', 'BrandPromo', 'BotSkit'];
export const STATUSES = ['idea', 'scripted', 'approved', 'rendered', 'in-drive', 'scheduled', 'metricool-draft', 'published'];
const POSES = ['fly', 'wave', 'code', 'fix', 'shield', 'ai'];
const MOVES = ['idle', 'enter', 'bounce', 'shake', 'panic', 'celebrate', 'faint', 'zoom', 'spin', 'peek'];
const FX = ['error', 'confetti', 'sweat', 'zzz', 'check', 'alarm', 'dizzy', 'loading'];
const KINDS = {
  point: ['title'],
  stat: ['value', 'label'],
  code: ['lines'],
  checklist: ['items'],
  beforeAfter: ['before', 'after'],
  stack: ['items'],
};
const VISUALS = {
  logos: ['items'],
  plugins: ['active', 'items'],
  gauge: ['from'],
  filesize: ['from', 'to'],
  cache: [],
  screenshot: ['src', 'aspect'],
  days: ['count'],
  flow: ['steps'],
};

let errors = 0;
let warnings = 0;
const err = (f, m) => (errors++, console.log(`  ✖ ${f}: ${m}`));
const warn = (f, m) => (warnings++, console.log(`  ⚠ ${f}: ${m}`));

const checkVisual = (f, where, v) => {
  if (!v) return;
  if (!(v.type in VISUALS)) return err(f, `${where}: unknown visual type "${v.type}"`);
  for (const k of VISUALS[v.type]) if (v[k] === undefined) err(f, `${where}: visual "${v.type}" needs "${k}"`);
  if (v.type === 'logos')
    for (const it of v.items ?? []) if (typeof it === 'string' && !logoNames.includes(it)) err(f, `${where}: logo "${it}" is not in src/logos.ts`);
};

const files = readdirSync(join(root, 'content')).filter((x) => x.endsWith('.json')).sort();
for (const file of files) {
  let s;
  try {
    s = JSON.parse(readFileSync(join(root, 'content', file), 'utf8'));
  } catch (e) {
    err(file, `invalid JSON (${e.message})`);
    continue;
  }
  const p = s.props ?? {};
  if (!COMPOSITIONS.includes(s.composition)) err(file, `unknown composition "${s.composition}"`);
  if (!STATUSES.includes(s.status)) err(file, `unknown status "${s.status}" (use ${STATUSES.join(', ')})`);
  if (s.schedule && !/^\d{4}-\d{2}-\d{2}$/.test(s.schedule.date ?? '')) err(file, 'schedule.date must be YYYY-MM-DD');
  if (s.schedule && !/^\d{2}:\d{2}$/.test(s.schedule.time ?? '')) err(file, 'schedule.time must be HH:MM');
  if (s.title && s.title.length > 90) warn(file, `TikTok title is ${s.title.length} characters (keep it under 90)`);
  const tags = s.hashtags ?? [];
  if (tags.length < 3 || tags.length > 6) warn(file, `${tags.length} hashtags (use 3–6)`);

  if (s.composition === 'BrandPromo') {
    if ((p.scenes ?? []).length !== 4) err(file, 'BrandPromo needs 4 scenes (Fix, Build, Done, end card)');
    continue;
  }
  if (!p.hook?.title) err(file, 'hook.title is missing');
  else if (p.hook.title.length > 42) warn(file, `hook title is ${p.hook.title.length} characters (under 40 reads best)`);
  if (p.hook?.bot && !POSES.includes(p.hook.bot)) err(file, `hook.bot "${p.hook.bot}" is not a pose`);
  checkVisual(file, 'hook', p.hook?.visual);
  if (!Array.isArray(p.slides) || p.slides.length === 0) err(file, 'props.slides is empty');

  (p.slides ?? []).forEach((sl, i) => {
    const where = `slide ${i + 1}`;
    if (s.composition === 'BotSkit') {
      if (!POSES.includes(sl.pose)) err(file, `${where}: pose "${sl.pose}" is not one of ${POSES.join(', ')}`);
      if (sl.move && !MOVES.includes(sl.move)) err(file, `${where}: move "${sl.move}" is not one of ${MOVES.join(', ')}`);
      if (sl.fx && !FX.includes(sl.fx)) err(file, `${where}: fx "${sl.fx}" is not one of ${FX.join(', ')}`);
      if (sl.bubble && sl.bubble.length > 60) warn(file, `${where}: bubble is ${sl.bubble.length} characters (under 60)`);
      if (sl.label && sl.label.length > 32) warn(file, `${where}: label is ${sl.label.length} characters (under 32)`);
      return;
    }
    if (!(sl.kind in KINDS)) return err(file, `${where}: unknown kind "${sl.kind}"`);
    for (const k of KINDS[sl.kind]) if (sl[k] === undefined) err(file, `${where}: "${sl.kind}" needs "${k}"`);
    if (sl.bot !== undefined && sl.bot !== null && !POSES.includes(sl.bot)) err(file, `${where}: bot "${sl.bot}" is not a pose`);
    checkVisual(file, where, sl.visual);
    if (sl.title && sl.title.length > 30) warn(file, `${where}: title is ${sl.title.length} characters (under 30)`);
    const max = sl.visual ? 60 : 110;
    if (sl.body && sl.body.length > max) warn(file, `${where}: body is ${sl.body.length} characters (under ${max})`);
    if (sl.kind === 'stat' && s.composition === 'DevFact' && !sl.source) warn(file, `${where}: fact stat without "source"`);
    for (const l of sl.lines ?? []) if (l.length > 36) warn(file, `${where}: code line over 36 characters`);
  });
}

console.log(`\n${files.length} scripts checked: ${errors} error(s), ${warnings} warning(s).`);
process.exit(errors ? 1 : 0);
