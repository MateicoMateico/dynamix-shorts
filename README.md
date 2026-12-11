# DynamixDev Shorts

Remotion templates for DynamixDev's vertical videos (Instagram Reels and TikTok, 1080×1920, 30 fps).
Write a short JSON script, render, publish.

| Composition | Video type |
| --- | --- |
| `Tip` | Quick tip: a problem and how to fix it |
| `DevFact` | Dev / tech fact or trend |
| `ProjectCase` | Project case study: before → what we built → result |
| `BrandPromo` | "Fix. Build. Done." brand promo |

All of them share the brand look (dark `#1E1E2F`, teal `#00C9A7`, Dynabot, wipes and sound design)
and end with the same CTA card: "Book a 30-min call →" and dynamixdev.com.

## Setup

Requires Node 18+.

```bash
npm install
```

The first render downloads Remotion's headless Chrome (about 100 MB).

## Render

```bash
# one script
npm run render -- content/tip-001-slow-wordpress.json

# every script marked "approved"
npm run render:approved

# every script in content/
npm run render:all

# the brand promo
npm run render:promo
```

Videos land in `out/<script-name>.mp4`. After rendering, the script levels the audio to about
-14 LUFS (peaks under -1.5 dBTP), the usual target for Reels and TikTok.

Plain Remotion works too:

```bash
npx remotion render Tip out/my-tip.mp4 --props=my-props.json
```

## Preview and edit live

```bash
npm run studio
```

Pick a composition and edit its props in the right panel; the video length updates with the text.

## Make a new video

1. Copy a file in `content/` and rename it (`tip-002-...json`).
2. Write the hook and 3–4 slides. Format and limits: [docs/writing-scripts.md](docs/writing-scripts.md).
3. Preview in the studio, set `"status": "approved"`, render.

Ideas waiting for a script: [docs/script-backlog.md](docs/script-backlog.md).
Plan, cadence and publishing workflow: [docs/content-plan.md](docs/content-plan.md).

## Project structure

```
content/            one JSON script per video (+ caption and hashtags)
docs/               content plan, backlog, script guide, brand notes
public/brand/       official logos
public/img/         Dynabot poses (transparent PNG)
public/audio/       music bed + SFX (synthesized, license-free)
scripts/render.mjs  renders scripts from content/ and levels the audio
scripts/audio.py    synthesizes the music bed and SFX
scripts/key.py      cuts out a white background into a transparent PNG
src/theme.ts        colors, fonts, logo paths, CTA text
src/pacing.ts       reading-speed timing rules
src/Short.tsx       the shared engine (hook → slides → end card)
src/scenes/         hook, slide kinds and end card
src/compositions/   BrandPromo
```

## Timing

Slide length is calculated from the words on screen (about 2.6 words per second plus time for the
entrance animation, 3.4 s minimum, 10 s maximum). The hook is tighter (3–5 s) to grab attention, and
the end card lasts 5.5 s. Use `"pace": 1.2` on a script to slow everything down 20%, or `seconds`
on a single slide to fix its length.

## Licenses

- Code: © DynamixDev.
- Music and sound effects: synthesized in `scripts/audio.py`, no third-party audio.
- Fonts: Poppins, DM Sans, JetBrains Mono (SIL Open Font License) via @fontsource.
- Logos and Dynabot: DynamixDev brand assets.
