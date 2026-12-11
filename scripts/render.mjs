#!/usr/bin/env node
// Render one or more scripts from content/ to out/<name>.mp4
//   node scripts/render.mjs content/tip-001-slow-wordpress.json
//   node scripts/render.mjs --all             (every content/*.json)
//   node scripts/render.mjs --status approved (only scripts with that status)
//   node scripts/render.mjs <files> --voice-only  (only generate the voiceover, no video)
//   node scripts/render.mjs <files> --no-voice    (render without generating/using a voiceover)
// Any other --flag=value is passed straight to `remotion render`, e.g. --concurrency=12 or --gl=angle.
//
// Scripts with "say" lines get a voiceover first (scripts/voice.py, Kokoro). On Windows that runs
// inside WSL; set DYNAMIX_WSL_DISTRO to pick a distro other than the default one.
//
// Remotion's CLI is run with this same Node binary instead of through `npx`: on Windows `npx` is a
// .cmd shim that spawnSync can't start without a shell, which made every render fail silently.
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {basename, dirname, join, relative, resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cli = join(root, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
if (!existsSync(cli)) {
  console.error('Remotion is not installed. Run `npm install` first.');
  process.exit(1);
}

const args = process.argv.slice(2);
const statusIdx = args.indexOf('--status');
const wanted = statusIdx >= 0 ? args[statusIdx + 1] : undefined;
let files = args.filter((a) => a.endsWith('.json'));
const OWN_FLAGS = ['--all', '--status', '--voice-only', '--no-voice'];
const voiceOnly = args.includes('--voice-only');
const noVoice = args.includes('--no-voice');
const passThrough = args.filter((a, i) => a.startsWith('-') && !OWN_FLAGS.includes(a) && !(statusIdx >= 0 && i === statusIdx + 1));

if (args.includes('--all') || statusIdx >= 0) {
  files = readdirSync(join(root, 'content'))
    .filter((f) => f.endsWith('.json'))
    .map((f) => join('content', f));
}
if (statusIdx >= 0) {
  if (!wanted) {
    console.error('--status needs a value, e.g. --status approved');
    process.exit(1);
  }
  files = files.filter((f) => JSON.parse(readFileSync(join(root, f), 'utf8')).status === wanted);
}
if (files.length === 0) {
  console.error('Nothing to render. Pass content/*.json files, --all, or --status <status>.');
  process.exit(1);
}

const remotion = (cliArgs) => {
  const r = spawnSync(process.execPath, [cli, ...cliArgs], {stdio: 'inherit', cwd: root});
  if (r.error) console.error(`  could not start Remotion: ${r.error.message}`);
  return r.status ?? 1;
};

const scripts = files.map((file) => {
  const path = existsSync(file) ? resolve(file) : join(root, file);
  if (!existsSync(path)) {
    console.error(`Not found: ${file}`);
    process.exit(1);
  }
  return {file, path, name: basename(file, '.json'), script: JSON.parse(readFileSync(path, 'utf8'))};
});

// Every "say" line in a script, hook to outro (Short videos) or scenes[] (BrandPromo)
const sayLines = ({props = {}}) =>
  (props.hook ? [props.hook, ...(props.slides ?? []), props.outro ?? {}] : props.scenes ?? []).map((s) => s?.say).filter(Boolean);

// 1. Voiceover (Kokoro). Only scenes whose text changed are generated again.
const voiced = noVoice ? [] : scripts.filter((s) => sayLines(s.script).length > 0);
if (voiced.length) {
  console.log(`\n🎙  Voiceover for ${voiced.length} script(s)…`);
  const rel = voiced.map((s) => relative(root, s.path).split('\\').join('/'));
  const r =
    process.platform === 'win32'
      ? spawnSync(
          'wsl.exe',
          [...(process.env.DYNAMIX_WSL_DISTRO ? ['-d', process.env.DYNAMIX_WSL_DISTRO] : []), '--', 'bash', 'scripts/voice.sh', ...rel],
          {stdio: 'inherit', cwd: root},
        )
      : spawnSync('bash', ['scripts/voice.sh', ...rel], {stdio: 'inherit', cwd: root});
  if (r.error) console.error(`  could not start the voice generator: ${r.error.message}`);
  if (r.status !== 0) {
    console.error('\n✖ Voiceover failed. Fix it, or render without voice using --no-voice.');
    process.exit(r.status ?? 1);
  }
}
if (voiceOnly) process.exit(0);

// 2. Video
mkdirSync(join(root, 'out'), {recursive: true});
const done = [];
for (const {file, name, script} of scripts) {
  if (!script.composition || !script.props) {
    console.error(`Skipping ${file}: needs "composition" and "props".`);
    continue;
  }
  const props = {...script.props, voiceId: voiced.some((v) => v.name === name) ? name : null};
  const propsFile = join(tmpdir(), `dynamix-${name}-props.json`);
  writeFileSync(propsFile, JSON.stringify(props));
  const out = join('out', `${name}.mp4`);
  const raw = join('out', `${name}.raw.mp4`);
  console.log(`\n▶ ${script.composition}  ${file}  →  ${out}`);
  const started = Date.now();
  const status = remotion(['render', script.composition, raw, `--props=${propsFile}`, ...passThrough]);
  rmSync(propsFile, {force: true});
  if (status !== 0) {
    console.error(`\n✖ Render failed for ${file} (exit code ${status}).`);
    process.exit(status);
  }
  normalize(raw, out);
  const secs = ((Date.now() - started) / 1000).toFixed(1);
  console.log(`  done in ${secs} s`);
  done.push(`${out}  (${secs} s)`);
}
if (done.length > 1) console.log(`\nRendered ${done.length} videos:\n  ${done.join('\n  ')}`);

// Level the audio to about -14 LUFS with peaks under -1.5 dBTP (the usual target for
// Reels/TikTok) using the ffmpeg that ships with Remotion. The video stream is copied untouched.
function normalize(raw, out) {
  const status = remotion(
    ['ffmpeg', '-v', 'error', '-y', '-i', raw, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out],
  );
  if (status === 0) {
    rmSync(join(root, raw));
    console.log(`  audio leveled → ${out}`);
  } else {
    renameSync(join(root, raw), join(root, out));
    console.warn('  could not level the audio, kept the raw render');
  }
}
