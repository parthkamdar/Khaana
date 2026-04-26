# [Feature name — short, descriptive]

**Status:** proposed
**Decision date:** YYYY-MM-DD
**Owner:** Parth

> Brief one-line summary of what this is. Read this first to know if the doc is relevant.

---

## Problem

What's broken or missing today. 2–4 sentences. Concrete, not abstract.

Bad: "Users want better meal planning."
Good: "When a dish is added to a meal slot, `recipes.last_made_at` is not updated. The Dishes list shows stale 'Last made' dates, making the sort-by-recency feature inaccurate."

## Goal

What "done" looks like for the user. One sentence.

Example: "When a user adds a dish to any meal slot, that dish's `last_made_at` reflects the meal slot's date, and the Dishes list shows accurate recency."

## Scope — in

What we ARE building. Be specific.

- [ ] Bullet
- [ ] Bullet

## Scope — out

What we are EXPLICITLY not building. This section matters more than "in" — it prevents scope creep in implementation.

- Bullet
- Bullet

## Open questions for Claude Code / Antigravity

Things we couldn't decide in chat that need code-level discovery. Claude Code investigates these before planning.

- Question 1
- Question 2

## Constraints

Tech, infra, UX constraints worth flagging upfront.

- Free tier only — no new paid services
- Mobile-first
- Anything else specific to this feature

## Risks

What could go wrong. Mitigation if obvious; otherwise just flag.

- Risk 1 — mitigation
- Risk 2

---

## Shipped: YYYY-MM-DD

> *This section is appended after the feature ships. Leave blank during planning.*

### What we built

2–3 sentences. What's actually live now. Differs from "Goal" if implementation revealed something.

### Decisions made during implementation

Things that came up in discovery or phases that weren't in the original doc.

- Decision 1 — context
- Decision 2 — context

### Deviations from scope

Anything cut or added vs the original Scope sections. If nothing changed, write "None."

- Cut: …
- Added: …

### Lessons / gotchas

New gotchas worth remembering. **If a gotcha is reusable across features, also add it to `architecture.md`** so it's not buried here.

- Lesson 1
- Lesson 2
