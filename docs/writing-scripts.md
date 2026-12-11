# Writing a Script

Each video is one JSON file in `content/`. The template turns it into a video; the timing comes
from how much text there is (about 2.6 words per second, plus time for the animations).

```json
{
  "composition": "Tip",            // Tip | DevFact | ProjectCase | BrandPromo
  "status": "draft",               // draft → approved → published
  "caption": "Post caption...",
  "hashtags": ["#wordpress"],
  "props": {
    "hook": {"title": "Slow WordPress site?", "sub": "Check these 3 things first."},
    "slides": [ ... ],
    "outro": {"cta": "Book a 30-min call →"},  // optional, defaults to the brand CTA
    "pace": 1                                 // optional: 1.2 = 20% slower
  }
}
```

(JSON doesn't allow comments; they are only here to explain.)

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

- `seconds`: fix the slide length instead of the automatic timing.
- `bot`: corner Dynabot pose (`fly`, `wave`, `code`, `fix`, `shield`, `ai`), or `null` to hide it.

## Length guide

- Slide titles: under 30 characters. Body: under 110 characters.
- 3–4 slides per video. With the hook and the end card that lands at 25–40 seconds.
- Preview with `npm run studio`: pick the composition and paste the `props` into the props panel.

## Dynabot poses

| Pose | Looks like | Default use |
| --- | --- | --- |
| `fix` | Holding a wrench, winking | Tip hook |
| `code` | On a laptop | Tip slides |
| `ai` | Happy, sparkles | Dev fact hook |
| `fly` | Jetpack | Dev fact slides, case hook |
| `shield` | Holding a shield | Case slides, security tips |
| `wave` | Waving | End card |
