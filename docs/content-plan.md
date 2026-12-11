# DynamixDev Shorts: Content Plan

Goal: show that DynamixDev knows its stuff and is up to date, and turn viewers into booked calls,
without spending all day on social media. Claude does the heavy lifting; Mateo approves and publishes.

## Video types (rotate them)

| Type | Composition | What it is | Why |
| --- | --- | --- | --- |
| Quick tip | `Tip` | One practical problem, 3 fixes, a checklist. WordPress, performance, security, automation. | Useful on its own, easy to save and share. |
| Dev fact or trend | `DevFact` | A curious fact or a current trend from dev and tech in general (not only WordPress): AI, JavaScript, the web, tools. | Shows the studio is curious and current. |
| Project case | `ProjectCase` | A real project: before → what we built → result with a number. | Proof. This is what sells. |
| Dynabot meme | `BotSkit` | A short dev-humor sketch with an animated Dynabot ("it's just a tiny change", Friday deploys). | Shareable, shows personality. |
| Brand promo | `BrandPromo` | "Fix. Build. Done." promo (the first test video, slower). | Pin it on the profile; repost now and then. |

Every video ends with the same end card: logo, "Fix. Build. Done.", Dynabot waving,
"Book a 30-min call →" and dynamixdev.com.

## Cadence

- Since batch 2 (December 2026): **4 videos a week on TikTok** (@dynamixdev), at varied times
  (morning, midday, evening) to learn when the audience is active.
- Each week: one **Dynabot meme** (`BotSkit`) plus three of tip / dev fact / project case, and a
  brand promo about once a month.
- Instagram Reels later (see [options.md](options.md)).

## Publishing with Metricool (free plan)

- Free plan: 1 brand, about 20 scheduled posts per calendar month, no API on the free plan.
- 4 a week is about 17 a month, which keeps **2 slots a month free for specials**.
- Full process, commands and status values: [workflow.md](workflow.md). What's published, scheduled
  or still a draft: [tracker.md](tracker.md).

## Monthly workflow

1. **Scripts.** Claude writes the next month's scripts in `content/` (`status: "scripted"`) with
   date, time, title, caption and hashtags, and pushes them to `main`.
2. **Render.** Mateo pulls and runs `npm run render:new` (or `npm run render:all`) on the render PC.
3. **Check and upload.** Mateo watches each video once on the phone and uploads the batch to Drive.
4. **Schedule.** Claude proposes the batch and schedules it in Metricool after Mateo's yes.
5. **Track.** Statuses move to `published` in the scripts and `npm run tracker` updates [tracker.md](tracker.md).

Details: [workflow.md](workflow.md). Time for Mateo: one render session and one upload a month, plus a yes.

## Rules for every video

- Copy in natural US English. Short sentences, no jargon a client wouldn't use.
- Hook in the first 2 seconds: a question or a surprising claim.
- About 35–50 seconds total with voiceover (25–40 without). The template sets the timing from the
  text and the voice lines; keep both short (see `docs/writing-scripts.md`).
- Every video has a voiceover in natural US English and word-by-word captions (many people watch muted).
- Show, don't just tell: a logo, a mockup, a diagram or a real screenshot on most slides.
- Facts and numbers: check them against a primary source before approving and put the source in
  the `source` field of `stat` slides.
- Client projects: only what's already public on dynamixdev.com, or with the client's OK.
  Never show client data, credentials or private dashboards.
- Nothing gets published without Mateo's approval.

## Pending

- [x] Real logo files (in `public/brand/`).
- [x] Dynabot poses from dynamixdev.com (6 poses in `public/img/`).
- [x] TikTok connected to Metricool (@dynamixdev, December 2026).
- [ ] Instagram professional account, connected to Metricool (later).
- [ ] Verify the Metricool post count rule (1 or 2 posts for one video on two networks).
- [x] Voiceover: Kokoro-82M, free and local (Apache-2.0 weights), one line per scene with
      word-by-word captions (decided December 2026). edge-tts was ruled out: not licensed for
      commercial use. Brand voice: `am_michael` (male, US English, speed 0.95).
- [ ] Confirm the brand fonts (the template uses Poppins / DM Sans / JetBrains Mono, picked by eye).
- [ ] After 4 weeks: review views, saves and profile visits per type and shift the mix.

## Ideas to automate more later

- A weekly routine that drafts the next scripts into `content/` and opens a pull request for review.
- Render in GitHub Actions on merge, so approved videos appear as downloadable artifacts.
- Upgrade Metricool (or use the TikTok / Meta APIs directly) only if the volume justifies it.
