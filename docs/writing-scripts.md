# Writing a Script

Each video is one JSON file in `content/`. The template turns it into a video; the timing comes
from how much text there is (about 2.6 words per second, plus time for the animations).

```json
{
  "composition": "Tip",            // Tip | DevFact | ProjectCase | BrandPromo
  "status": "draft",               // draft → approved → published
  "caption": "Post caption...",
  "hashtags": ["#wordpress"],
  "voice": {"name": "am_michael", "speed": 0.95}, // optional, these are the defaults
  "props": {
    "hook": {
      "title": "Slow WordPress site?",
      "sub": "Check these 3 things first.",
      "visual": {"type": "logos", "items": ["wordpress"]},
      "say": "Is your WordPress site slow? Check these three things first."
    },
    "slides": [ ... ],                         // each slide can have "say" and "visual" too
    "outro": {"say": "Need a hand? Book a thirty-minute call. Link in bio."},
    "pace": 1                                  // optional: 1.2 = 20% slower reading time
  }
}
```

(JSON doesn't allow comments; they are only here to explain.)

## Voiceover (`say`)

Every scene (hook, each slide, outro) can have a `say` line. It is spoken in US English, shown as
word-by-word captions (except on the end card, which already shows the CTA), and the scene
stretches to fit it.

- Write it **to be heard**, not read: shorter and more conversational than the text on screen. The
  screen shows the key words; the voice explains. Don't just read the slide out loud.
- One or two short sentences per scene. Around 15–25 words is a comfortable 5–9 s.
- Spell numbers the way they should sound when it matters: "thirty-minute call", "a hundred and fifty".
- Wrong pronunciation? Give the phonemes inline: `[typeof](/tˈIp ˈʌv/)` or
  `[DynamixDev](/dˈInəmˌɪks dˈɛv/)`. The caption still shows the word in brackets.
- The domain is read badly as written: say "Link in bio", or use `[dynamixdev.com](/dˈInəmˌɪks dˈɛv dˈɑt kˈɑm/)`.

Voices (American English, `voice.name`): `am_michael` (the brand voice, default), `am_fenrir`,
`am_puck`, `af_heart`, `af_bella`. Full list: [VOICES.md](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md)
(`am_` = male, `af_` = female). `voice.speed` 0.95 keeps the pace unhurried; 0.9 is slower.
Turn captions off for a script with `"captions": false` in `props`.

## Hook

| Field | Notes |
| --- | --- |
| `title` | The hook. Under 40 characters reads best. |
| `sub` | Optional second line, under 60 characters. |
| `kicker` | Optional. Defaults to `// quick tip`, `// dev fact` or `// case study`. |
| `bot` | Optional Dynabot pose. |

## Slide kinds

| `kind` | Fields | Use for |
| --- | --- | --- |
| `point` | `title`, `body?`, `code?` | One idea. Consecutive points are numbered 01 / 03. |
| `stat` | `value`, `label`, `body?`, `source?` | A big number or year. Always fill `source` for facts. |
| `code` | `title?`, `lines[]`, `caption?` | Typed terminal. Keep lines under 36 characters. |
| `checklist` | `title?`, `items[]` | Recap. 3–4 items. |
| `beforeAfter` | `title?`, `before`, `after` | Project cases. One sentence each. |
| `stack` | `title?`, `items[]`, `body?` | Features or tech stack as chips. Up to 6 items. |

Every slide also accepts:

- `say`: the voiceover line (see above).
- `visual`: an illustration under the text (see below).
- `seconds`: fix the slide length instead of the automatic timing.
- `bot`: corner Dynabot pose (`fly`, `wave`, `code`, `fix`, `shield`, `ai`), or `null` to hide it.
  Slides with a visual hide the bot unless you set one.

## Visuals

Add `"visual": {...}` to a slide (or to the hook, usually `logos`). Use one when it shows the idea
better than words: the plugin list for "too many plugins", the cache diagram for caching, a real
screenshot for a project.

| `type` | Fields | Looks like |
| --- | --- | --- |
| `logos` | `items[]`, `size?` | Logo tiles. Items are names from `src/logos.ts` (`wordpress`, `javascript`, `php`, `woocommerce`, `lighthouse`, `n8n`…) or `{"src": "img/…", "label": "GSL"}` for any image in `public/`. |
| `plugins` | `active`, `items[]` (`name`, `heavy?`, `unused?`) | WordPress-style plugin list. `heavy` gets a "+scripts" badge; `unused` ones switch off halfway and the active count drops. Max 4–5 rows. |
| `gauge` | `from`, `to?`, `label?`, `note?` | PageSpeed-style score circle that climbs from `from` to `to`. Label invented numbers, e.g. `"note": "example site"`. |
| `filesize` | `from {label, kb}`, `to {label, kb}` | Two bars; the second shrinks to the new size. |
| `cache` | – | Diagram: visitor → PHP + database → page, vs visitor → cache → page. |
| `screenshot` | `src`, `aspect` (height/width), `focus? {x, y, w}`, `url?`, `height?` | Image in a browser window with a slow zoom. `focus` crops it: fractions of the image (x, y of the top-left corner, w = width shown). |
| `days` | `count`, `label?` | A row of day boxes that fill in, e.g. "built in 10 days". |
| `flow` | `steps[]` | Vertical steps joined by a line, revealed one by one. |

Need another logo? Find its export on [simpleicons.org](https://simpleicons.org) (e.g. `siDocker`)
and add it to `src/logos.ts`. Logos only name the technology the video talks about.

Screenshots: only what is already public (dynamixdev.com case studies) or approved by the client,
and crop out end-client names, emails and any private data with `focus`.

## Length guide

- Slide titles: under 30 characters. Body: under 110 characters (under 60 when the slide has a visual).
- 3–4 slides per video. With voiceover, the hook and the end card that lands at about 35–50 seconds;
  trim the `say` lines if a video runs long.
- Preview with `npm run studio` after `npm run voice -- content/<script>.json`: pick the composition
  and paste the `props` into the props panel.

## Dynabot poses

| Pose | Looks like | Default use |
| --- | --- | --- |
| `fix` | Holding a wrench, winking | Tip hook |
| `code` | On a laptop | Tip slides |
| `ai` | Happy, sparkles | Dev fact hook |
| `fly` | Jetpack | Dev fact slides, case hook |
| `shield` | Holding a shield | Case slides, security tips |
| `wave` | Waving | End card |
