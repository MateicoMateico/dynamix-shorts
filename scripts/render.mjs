#!/usr/bin/env node
// Render one or more scripts from content/ to out/<name>.mp4
//   node scripts/render.mjs content/tip-001-slow-wordpress.json
//   node scripts/render.mjs --all            (every content/*.json)
//   node scripts/render.mjs --status approved (only scripts with that status)
import {spawnSync} from 'node:child_process';
import {mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {basename, join} from 'node:path';
import {tmpdir} from 'node:os';

const args = process.argv.slice(2);
let files = args.filter((a) => a.endsWith('.json'));
const statusIdx = args.indexOf('--status');
if (args.includes('--all') || statusIdx >= 0) {
  files = readdirSync('content')
    .filter((f) => f.endsWith('.json'))
    .map((f) => join('content', f));
}
if (statusIdx >= 0) {
  const wanted = args[statusIdx + 1];
  files = files.filter((f) => JSON.parse(readFileSync(f, 'utf8')).status === wanted);
}
if (files.length === 0) {
  console.error('Nothing to render. Pass content/*.json files, --all, or --status <status>.');
  process.exit(1);
}

mkdirSync('out', {recursive: true});
for (const file of files) {
  const script = JSON.parse(readFileSync(file, 'utf8'));
  if (!script.composition || !script.props) {
    console.error(`Skipping ${file}: needs "composition" and "props".`);
    continue;
  }
  const name = basename(file, '.json');
  const propsFile = join(tmpdir(), `dynamix-${name}-props.json`);
  writeFileSync(propsFile, JSON.stringify(script.props));
  const out = join('out', `${name}.mp4`);
  const raw = join('out', `${name}.raw.mp4`);
  console.log(`\n▶ ${script.composition}  ${file}  →  ${out}`);
  const r = spawnSync('npx', ['remotion', 'render', script.composition, raw, `--props=${propsFile}`], {stdio: 'inherit'});
  if (r.status !== 0) process.exit(r.status ?? 1);
  normalize(raw, out);
}

// Level the audio to about -14 LUFS with peaks under -1.5 dBTP (the usual target for
// Reels/TikTok) using the ffmpeg that ships with Remotion. The video stream is copied untouched.
function normalize(raw, out) {
  const n = spawnSync(
    'npx',
    ['remotion', 'ffmpeg', '-v', 'error', '-y', '-i', raw, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out],
    {stdio: 'inherit'},
  );
  if (n.status === 0) {
    rmSync(raw);
    console.log(`  audio leveled → ${out}`);
  } else {
    renameSync(raw, out);
    console.warn('  could not level the audio, kept the raw render');
  }
}
