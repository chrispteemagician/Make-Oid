# Make-Oid

**Build your own -Oid.** Fork this, point it at a topic you care about, and
you've got an AI-powered identify/chat tool live on the internet in an
afternoon. This is the exact pattern behind motor-oid, cannabin-oid,
sail-oid, radi-oid, stamp-oid, and a dozen others — stripped down to the
skeleton so you can build yours.

You don't need to be a developer. If you can talk to Claude Code (or
another AI coding assistant) in plain English, that's enough — this repo
ships with a `CLAUDE.md` written specifically so an AI assistant can pick
it up and build the rest with you.

---

## What you get

- A working "upload a photo, get an AI identification" tool (Google Gemini vision)
- A chatbot character template — give it a name, a voice, a personality
- Patreon membership tiers, already wired (Villager / Elder / Founder)
- A security layer — prompt injection defence, EXIF stripping, rate-sane logging
- A "hamlet" system — a free hosted page for anyone who joins your village
- A link back to the FeelFamous Hub, so people can find you and you can find them

## What you don't get (yet, on purpose)

This is a skeleton, not a finished app. There's no Supabase database wired
up, no "God Mode" admin panel, no fancy UI polish. That's deliberate — the
scaffold stays simple so it's easy to understand and reshape. Copy patterns
from the live -oids (they're all public knowledge of how this works) once
you know what you're building.

---

## Quick start

1. **Fork or clone this repo.**
2. **Pick your topic.** Open `index.html` and `netlify/functions/analyze-image.js`
   — every place that needs customising is marked `// CUSTOMIZE:`. Give your
   tool a name, a subject (guitars, houseplants, vintage toys, whatever you
   know something about), and a character voice for the chatbot.
3. **Get a free Gemini API key** at [aistudio.google.com](https://aistudio.google.com/app/apikey).
4. **Deploy to Netlify** (free tier is plenty to start): connect your GitHub
   fork, set the `GEMINI_API_KEY` environment variable, deploy. Push to
   `main` from then on and it redeploys itself.
5. **(Optional) Wire up Patreon** — if you want membership tiers, register
   an app at [Patreon's developer portal](https://www.patreon.com/portal/registration/register-clients)
   and set `PATREON_CLIENT_ID` / `PATREON_CLIENT_SECRET` / `PATREON_REDIRECT_URI`
   / `PATREON_CAMPAIGN_ID`. If you don't want memberships, just leave the
   Patreon button unwired — nothing else in the app depends on it.
6. **Ask an AI coding assistant for help** if any of this is unfamiliar —
   this repo's `CLAUDE.md` is written so Claude Code (or similar) can pick
   up the whole context and build alongside you.

That's it. You now have your own -Oid.

---

## The terms — read this bit properly

Chris (who built the pattern this is copied from) said it plainly:
**"it's got to be available for everybody."**

- **The kit itself is free. Always.** No paywall, no tier gate, no catch.
  This is coffee-ware — if it helps you and you want to say thanks one day,
  there's a link below. That's it. That's the whole ask.
- **Building your own oid for yourself, or for a hobby community, costs you
  nothing and you owe nothing.** No strings, no reporting back, no
  obligation.
- **If what you build turns into a real company making real money** — the
  split is **80/20, in your favour.** You keep 80%. 20% goes back into the
  wider community, and only once you're actually in a position to give it —
  "when they can," not a hard bill from day one. It funds the same kind of
  thing this whole ecosystem already does: real support to real people, and
  it means none of this has to depend on sponsors or investors to survive.
- **We're not chasing anyone down over this.** If you're building in good
  faith and being decent about it, you get championed, not policed. This
  isn't a legal enforcement operation — it's a community norm, held because
  it's the right thing to do, same as everywhere else in this ecosystem.
- **The pattern itself stays open** (see `LICENSE` — AGPL v3): if you run a
  public version of this, your source has to stay open too. It can't be
  taken private and closed off from the next person the way it wasn't
  closed off from you.

## Joining the Hub

Part of the point is that your -oid doesn't have to stand alone. The
FeelFamous Hub links all of these together — so someone who finds your
guitar-identifying tool might also discover the ones for radios, boats,
stamps, houseplants, whatever else exists by then.

To get listed: reach out to Chris directly —
[chris@chrisptee.co.uk](mailto:chris@chrisptee.co.uk) or
[signal.me/#p/+447976884254](https://signal.me/#p/+447976884254) — with a link to your live
site and a line about what it does. There's no automated registration flow
yet (this is a young kit — if you're reading this and that's still true,
it's still true because nobody's built it yet, not because it's gatekept).

## Support

- One-off thanks: [buymeacoffee.com/chrispteemagician](https://buymeacoffee.com/chrispteemagician)
- Ongoing: [patreon.com/chrisptee](https://www.patreon.com/chrisptee)
- The wider ecosystem: [feelfamous.co.uk](https://feelfamous.co.uk)

---

*Just trying to be useful. One ember at a time.*
