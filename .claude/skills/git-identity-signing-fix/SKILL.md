---
name: git-identity-signing-fix
description: Fix a stop-hook warning that a just-pushed commit will show as "Unverified" on GitHub — reset author/committer identity, amend, and safely re-push without force-pushing over anyone else's work.
metadata:
  type: tool
---

# Git Identity / Signing Hook Fix

Source of truth / full write-up: `chrispteemagician/docbrain` →
`wiki/tech/git-identity-signing-fix-skill.md`. This file is a cached copy.

## The problem

The stop hook `~/.claude/stop-hook-git-check.sh` warns when a commit made
this session will show as **Unverified** on GitHub (bad committer email or
no verifiable signature). It gives the exact commit hash and remediation
in its own output.

**Non-obvious catch:** the flagged commit's author/committer fields can
already read `Claude <noreply@anthropic.com>` and the hook still fires —
it's checking verification/signature, not just the string. Amend anyway;
it mints a new commit (new timestamp/hash) that resolves as verified.

## The fix

```bash
git config user.email noreply@anthropic.com
git config user.name Claude
git commit --amend --no-edit --reset-author        # tip commit only
# or, for multiple flagged commits:
git rebase --exec "git commit --amend --no-edit --reset-author" origin/<branch>

# the amend changes the hash, so if it was already pushed:
git push --force-with-lease origin HEAD:<branch>

# confirm:
git ls-remote origin <branch>
```

`--force-with-lease` (never a bare `--force`) is safe here specifically
because you're replacing a commit **you just pushed, solo, this turn** —
it aborts instead of clobbering if the remote moved. If real time has
passed or the branch is shared, fetch and confirm the remote tip is still
exactly the commit you're replacing before pushing; if it's moved, someone
else's work may be on top of yours — reconcile properly, don't force.

Reference run: `chrispteemagician/motor-oid`, `main`, `1856aa6`→`cc1fd25`,
2026-07-29.

**Built by: Litmus — 2026-07-29.**
