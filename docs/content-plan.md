# DynamixDev Shorts: Content Plan

Goal: show that DynamixDev knows its stuff and is up to date, and turn viewers into booked calls,
without spending all day on social media. Claude does the heavy lifting; Mateo approves and publishes.

## Video types (rotate them)

| Type | Composition | What it is | Why |
| --- | --- | --- | --- |
| Quick tip | `Tip` | One practical problem, 3 fixes, a checklist. WordPress, performance, security, automation. | Useful on its own, easy to save and share. |
| Dev fact or trend | `DevFact` | A curious fact or a current trend from dev and tech in general (not only WordPress): AI, JavaScript, the web, tools. | Shows the studio is curious and current. |
| Project case | `ProjectCase` | A real project: before → what we built → result with a number. | Proof. This is what sells. |
| Brand promo | `BrandPromo` | "Fix. Build. Done." promo (the first test video, slower). | Pin it on the profile; repost now and then. |

Every video ends with the same end card: logo, "Fix. Build. Done.", Dynabot waving,
"Book a 30-min call →" and dynamixdev.com.

## Cadence

- Target: about **10 videos a month**, alternating weeks of **2 and 3** videos.
- Rotation per 2-week block (5 videos): 2 tips, 2 dev facts or trends, 1 project case.
- Each video goes to **Instagram Reels and TikTok**.
- Suggested days: Tuesday and Thursday (plus Saturday on 3-video weeks). Adjust once
  Metricool shows when the audience is active.

## Publishing with Metricool (free plan)

- Free plan: 1 brand, 20 scheduled posts a month, no API access, so scheduling is done by hand in Metricool.
- 10 videos × 2 networks = 20 posts if one video to two networks counts as two posts.
  **Not verified yet** whether a single post to two networks counts as 1 or 2. Check it on the
  first scheduled week. If it counts as 1, there is room for up to 20 videos a month.
- If the limit runs short, publish TikTok natively from the phone and schedule only Instagram.

## Weekly workflow

1. **Monday: scripts.** Claude drafts the week's scripts as JSON files in `content/`
   (`status: "draft"`), picking from the backlog in `docs/script-backlog.md`.
2. **Review.** Mateo reads the scripts and the captions, edits anything, and sets `status: "approved"`.
3. **Render.** `npm run render:approved` renders every approved script to `out/` with leveled audio.
4. **Check.** Watch each video once on a phone (text size, timing, typos).
5. **Schedule.** Upload to Metricool with the caption and hashtags from the JSON file, for IG + TikTok.
6. **Archive.** Set `status: "published"` and add the publish date. Commit.

Time for Mateo: about 20–30 minutes a week (review + scheduling).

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
- [ ] Instagram professional account and TikTok business account, connected to Metricool.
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
