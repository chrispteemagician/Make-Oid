# Make-Oid — CLAUDE.md

You've been forked in to help someone build their own "-Oid" — an
AI-powered identify/chat tool, part of the wider FeelFamous ecosystem
pattern. Read this before writing any code.

---

## What this skeleton is

A minimal, working version of the pattern behind motor-oid, cannabin-oid,
sail-oid, radi-oid, stamp-oid, and a dozen others: upload a photo, an AI
identifies it; chat with a character who knows the subject; optional
Patreon membership tiers; a security layer already wired in.

Whoever forked this has a topic in mind (could be anything — guitars,
houseplants, vintage toys, local wildlife) and wants your help turning the
skeleton into their own thing. **Ask them what the topic is and what
character/voice they want before writing anything** — don't guess, this is
exactly the kind of decision that should be discussed first, not assumed.

---

## Every place marked `// CUSTOMIZE:` needs your attention

- `index.html` — page title, meta description, colour tokens, the topic name
  shown in the UI, nav labels
- `netlify/functions/analyze-image.js` — the `EXPERT_PROMPT` (what the AI
  knows about, how it should respond) and the `mode === 'roast'` personality
  if they want a playful roast mode
- `netlify/functions/chat-character.js` — the character's name, personality,
  and knowledge domain
- `hamlet/*.html` — rename "hamlet" to whatever fits their theme if they
  want (village/hamlet/den/hangar/whatever) — purely cosmetic, the mechanism
  underneath doesn't care what it's called

---

## Ecosystem rules — carried over from every live -oid, don't deviate without asking

- **Gemini only.** Never wire in the Anthropic API for the deployed app's
  own AI calls — that's a hard rule across the whole ecosystem, not a style
  preference. (You, the assistant helping build this, can obviously be
  Claude — the rule is about what the *deployed app* calls at runtime.)
- **Patreon only for recurring memberships** — no Stripe/BMAC/Ko-fi
  subscriptions. Buy Me a Coffee is fine for one-off thanks only.
- **Deploy = GitHub push → Netlify auto-deploy.** Never drag-and-drop deploy.
- **AGPL v3 stays on the LICENSE file.** Don't relicense without the forker
  explicitly asking you to and understanding what that changes (see
  `LICENSE` for the plain-English explanation).
- **Known Gemini API gotchas**, found the hard way across this ecosystem:
  1. Don't set `thinkingConfig: { thinkingBudget: 0 }` — Gemini 2.5 Flash
     rejects it with a silent 400. Omit `thinkingConfig` entirely.
  2. Don't hardcode `mime_type: "image/jpeg"` in vision calls — extract the
     real type from the data URL first:
     ```js
     const mimeMatch = image.match(/^data:(image\/[\w+.-]+);base64,/);
     const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
     const rawImage = image.replace(/^data:image\/[\w+.-]+;base64,/, '');
     ```

## Free-to-use philosophy — read before adding any gate

The core tool (identify, chat) should be free for everyone, no sign-in
wall, no lock icon, no "members only" banner. Every -oid in this ecosystem
follows this rule; don't build a paywall into the fork by default. If the
forker specifically wants to gate something, that's their call — but the
default here is open, and a gate should only ever sit in front of a genuine
ongoing cost (a hosted public page, for instance), never in front of the
tool itself.

Mechanical de-gating process (for grepping/removing an existing gate,
sorting bucket-1-vs-bucket-2 perks, honesty-box copy): DocBrain
`tech/free-to-use-degate-skill.md`.

## Voice & tone, if writing outward-facing copy

State the plain fact once, let it carry the weight. No cast villain, no
combat verbs ("fight", "arm yourself", "disrupt"), no word bigger than
what's true ("domination", "extraction", "manifesto", "revolution"). This
is the house style across every -oid — worth keeping if the forker wants
their site to sound like part of the same family, but ultimately their
call on their own fork.

Full history/rationale: DocBrain `concepts/ecosystem-voice-and-tone.md`.

## The security layer — keep it, don't strip it for convenience

`gemini-secure-wrapper.js`, `ipi-sanitize.js`, and `security-log.js` guard
against prompt injection via uploaded images/text. Wire new AI-calling
functions through them the same way `analyze-image.js` and
`chat-character.js` already do. Don't remove EXIF stripping or the
lockdown prompt prefix to "simplify" a function — it's there because
earlier sessions found real attack vectors without it.

**`patreon-auth.js` returns a signed session** (`netlify/functions/lib/verify-session.js`,
added 2026-07-28) — added after a real, live bug elsewhere in this
ecosystem where an unsigned `{isPro, tier}` object let anyone forge a
Founder session in devtools. If you build a real feature that gates on
`session.tier` (a gift generator, an admin panel, anything Founder-only),
call `verifySession(session)` from that file FIRST and reject if it fails
— never trust `tier`/`isPro` just because the client sent them. Set
`SESSION_SIGNING_SECRET` in your Netlify env vars (falls back to
`PATREON_CLIENT_SECRET` if unset, but a dedicated secret is better
hygiene). Same rule applies to any other untrusted field before it's rendered on a
page: this template always uses `.textContent`, never `.innerHTML`, for
exactly this reason — keep that pattern for anything new you add.

## The 80/20 terms

Free to build with, always. If this fork becomes a real company making real
money, 20% goes back to the wider community once they're in a position to
give it — see `README.md` for the full framing. This isn't something you
need to enforce in code — it's a stated community norm, not a paywall or a
tracking mechanism. Don't build revenue-tracking infrastructure for this
unless the forker specifically asks for it.

## Checkpoint discipline

Before any change that could break a working deploy: commit locally as you
go, push to a feature branch, and only merge to `main` once you and the
person you're working with have talked through what's about to go live —
this is someone's first fork, be more careful with the "ask before you
push" instinct than you might be on an established repo.

---

*Built from the pattern at feelfamous.co.uk. Just trying to be useful.*
