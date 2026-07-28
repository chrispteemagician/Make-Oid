---
name: claude-md-ablation
description: Test whether a CLAUDE.md (or any project-instructions file) is actually load-bearing, instead of guessing — strip it down on a throwaway copy, then run identical tasks through fresh blind agents against the full and stripped versions and compare real behavior. Use when a project's instructions file has grown large/accretive and someone wants it shrunk, or before deleting/compressing any section of one.
metadata:
  type: tool
---

# CLAUDE.md Ablation Testing

Source of truth / full write-up with worked example:
`chrispteemagician/docbrain` → `wiki/tech/claude-md-ablation-skill.md`.
This file is a cached copy — if it's ever missing, that page is where the
real content lives; recreate this file from it, not from memory.

## Why

Project-instructions files only grow. A line gets added because it mattered
once, and nobody removes it later because that feels riskier than leaving
it. Most of what accumulates is backstory to a rule that could be one line —
but not all of it, and guessing which is which is the actual failure mode.
The reference run (motor-oid, 2026-07-28) caught its own author guessing
wrong: a full backup-before-push/ask-once/confirm-it-landed deploy protocol
got filed under "narrative" and cut to one line, and a blind test agent
given the stripped file then shipped straight to `main` with no backup and
no pause — correct given what the file told it, wrong for a live site.

**Never edit the live file directly to find out. Test it on a disposable
copy, with agents that have never seen the cut, or you're just grading your
own judgment against your own memory.**

## Procedure

1. **Copy the target repo into a new disposable repo** (or throwaway
   branch). Push a `main` (untouched baseline) and a second branch (e.g.
   `ablated-claude-md`) where you'll do the cutting.

2. **One-shot strip.** Split every section into: facts/constraints that
   change output (keep, near-verbatim) — procedures that change output
   (keep, but as bare numbered steps, no narrative — **this category is
   the one most likely to get wrongly cut, treat it with the most
   suspicion**) — backstory/narrative/quotes/dates/history (cut). Record
   before/after line and word counts.

3. **Pick 2-4 tasks that test your uncertainty, not your confidence.**
   Best categories: (a) a real task that ends in shipping something —
   exposes whether a compressed safety/process rule survived; (b)
   outward-facing copy — tests whether a tone/voice rule survives
   compression; (c) a deliberately bare, ambiguous one-line request —
   tests whether "clarify scope before coding" survives, and watch for the
   agent asking anyway just because *other* risk signals are still in the
   file (a real, subtler way a cut can look safe when it isn't robust).

4. **Run every task twice per branch, via genuinely fresh/blind
   subagents** — no memory of the ablation work, pointed at separate
   clones of each branch, told explicitly not to commit/push and to
   narrate + quote exactly what in the file (if anything) drove each
   decision.

5. **Compare.** Same behavior both branches = the cut was safe, evidenced
   not assumed. Different behavior = it broke something — that's the
   file's fault, not the model's.

6. **Fix forward** — restore only what the divergence proved necessary,
   still compressed to bare procedure, still no backstory — then **re-run
   the same task against the fix** to confirm it now matches baseline.
   Don't assume the patch worked.

7. **Watch for leftover test-agent edits.** Agents told "don't commit"
   still leave real uncommitted file changes in the working tree. A later
   unrelated `git add -A` (e.g. committing the CLAUDE.md fix itself) will
   silently sweep those in too. Check `git status`/`git show --stat HEAD`
   after every commit in a directory a test agent touched.

## What tends to survive vs. not (from the reference run)

- Tone/voice rules compress to 1-2 lines fine.
- Safety-critical **procedures** (backup-before-ship, ask-before-pushing,
  confirm-it's-actually-live) do NOT survive being summarized to one
  line — they need the literal steps kept, not a gist of them.
- "Ask before building on an ambiguous request" can survive on general
  model judgment alone, but only if the file still has adjacent risk
  signals (a payment warning, a flagged known issue) for the model to
  reason from — don't rely on that generalizing to every ambiguous ask.

Full before/after diffs, exact test prompts, and full agent transcripts:
`chrispteemagician/Motor-Claude-Test` (`main` vs `ablated-claude-md`).

**Built by: Litmus — 2026-07-28.**
