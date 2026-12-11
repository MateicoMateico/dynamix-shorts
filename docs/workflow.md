# Workflow: Script → Render → Drive → Metricool

Who does what, so each step needs as little of Mateo's time as possible.

| Step | Who | What |
| --- | --- | --- |
| 1. Scripts | Claude | Writes a month's scripts as `content/*.json` (status `scripted`), with date, time, TikTok title, caption and hashtags. Checks facts and notes the source. Runs `npm run check` and `npm run tracker`, then pushes to `main`. |
| 2. Render | Mateo | On the render PC: `git pull`, then `npm run render:new` (only scripts with status `scripted`) or `npm run render:all` (everything). Videos land in `out/`. |
| 3. Check | Mateo | Watches each video once on the phone (text size, timing, typos, pronunciation). |
| 4. Drive | Mateo | Uploads the MP4s to the shared Google Drive folder. When a batch is over, deletes the old videos from Drive to keep it clean. |
| 5. Schedule | Claude, after Mateo's yes | Proposes the batch (titles, captions, times) and schedules it in Metricool for TikTok. Nothing is scheduled or published without Mateo's OK. |
| 6. Track | Claude | Updates each script's `status` (`rendered` → `in-drive` → `scheduled` → `published`) and regenerates [tracker.md](tracker.md). |

## Commands

```bash
npm run check        # validate every script (no Remotion needed)
npm run tracker      # rebuild docs/tracker.md from content/*.json
node scripts/tracker.mjs --batch 2026-12-14 2027-01-10   # schedule file for a batch
npm run render:new   # render scripts with status "scripted"
npm run render:all   # render everything in content/
```

## Status values (`status` in each script)

`idea` → `scripted` → `approved` (optional review) → `rendered` → `in-drive` → `scheduled` or `metricool-draft` → `published`.

`metricool-draft` means the post exists in Metricool but is still a draft, so it will not publish until it's confirmed there.

## Publishing rules

- **Network:** TikTok only for now (@dynamixdev). Instagram comes later (see [options.md](options.md)).
- **Cadence:** 4 videos a week at varied times (morning, midday, evening) to learn when the audience is active.
  One of the 4 is a Dynabot meme (`BotSkit`).
- **Metricool free plan:** 1 brand, about 20 scheduled posts per calendar month, no API on the free plan.
  4 a week is about 17 a month, which keeps **2 slots a month free for specials**. `npm run tracker` shows the count per month.
- **Avoid:** Dec 24 and 25 evenings, Dec 31 evening, Jan 1 morning.
- Client projects only with facts already public on dynamixdev.com, and with the client's OK before scheduling.
- Nothing is published or scheduled without Mateo's explicit yes.

## Batches

| Batch | Dates | Videos | Schedule file |
| --- | --- | --- | --- |
| 1 | Dec 11 → Dec 19, 2026 | 4 | (first test batch, in the tracker) |
| 2 | Dec 20, 2026 → Jan 9, 2027 | 13 | [schedule-2026-12_2027-01.md](schedule-2026-12_2027-01.md) |
