# Work packets

Antigravity-ready prompts, written by Claude Code per CLAUDE.md's "Workflow: you plan,
Antigravity executes." Each file is one prompt, in the format from that section (Task / Context
/ Read first / Implementation / Do NOT / Status report).

**Naming:** `YYYY-MM-DD-NN-slug.md` — date created, a 2-digit sequence number for that day
(handles more than one packet landing the same day), short slug.

**Status:** each file's own header tracks `pending` / `in-progress` / `done`. Update it in place
— when Antigravity's status report comes back and Claude Code has verified it against the repo
(per the loop's step 7), flip the packet to `done` rather than deleting it; it's a record of what
was asked for, same spirit as `docs/decisions/` and `docs/status/`.

**Workflow:**
1. Claude Code writes a packet here.
2. Parth points Antigravity at the file (or pastes its content in).
3. Antigravity executes, returns the mandatory status report.
4. Parth pastes the report back to Claude Code, who verifies against the repo and flips the
   packet's status.
