# Brand Assets

## Logos (`public/brand/`)

| File | What | Source |
| --- | --- | --- |
| `logo-full.png` | Icon + "DynamixDev" wordmark, white text, for dark backgrounds | Official file from Mateo |
| `logo-icon.png` | Teal circle + bolt | Official file from Mateo |
| `dynamixwp-logo-white.png` | All-white DynamixWP logo (older brand) | Official file from Mateo, not used by the templates |

To update a logo, replace the file and keep the same name. Paths are set in `src/theme.ts` (`BRAND`).

## Dynabot (`public/img/`)

Six poses taken from the SVGs on dynamixdev.com (`/wp-content/themes/dynamixdev/assets/img/dynabot/`),
rendered and cut out to transparent PNG with `scripts/key.py`:
`dynabot-fix`, `dynabot-code`, `dynabot-ai`, `dynabot-fly`, `dynabot-shield`, `dynabot-wave`.

If the original SVG files are available, dropping them in `public/img/` and switching `Bot` to
load `.svg` gives perfectly sharp edges. The PNGs are about 850–1100 px wide, enough for 1080×1920.

## Colors (sampled from dynamixdev.com)

| Name | Hex |
| --- | --- |
| Background | `#1E1E2F` |
| Teal (primary) | `#00C9A7` |
| Dark teal | `#0E9F86` |
| Orange | `#FF7A2F` |
| Yellow | `#FFC94A` |
| Slate | `#3A3A52` |
| Muted text | `#A9A9BF` |

## Fonts

Poppins (headlines), DM Sans (body) and JetBrains Mono (code), loaded through @fontsource
(SIL Open Font License). They were picked by eye to match the site; swap them in `src/theme.ts`
if the brand uses others.

## Audio

The music bed (`public/audio/music-bed.mp3`, 128 BPM, about 64 s) and every sound effect were
synthesized from scratch in `scripts/audio.py`. No samples or third-party audio, so nothing to license.
Regenerate with `python3 scripts/audio.py public/audio 34` (needs numpy and scipy), then convert
`music-bed.wav` to MP3.
