---
description: Research a feature request and write an implementation plan to the handoff file
---

# Plan Feature

Input: `$ARGUMENTS` — a feature description. If empty, ask the user for the feature spec (name, goal, acceptance criteria) before continuing.

## Steps

1. **Collect the spec.** From `$ARGUMENTS` (or by asking the user), determine:
   - Feature name (used for branch name and handoff file)
   - Goal (1-2 sentences)
   - Acceptance criteria (a checklist of concrete, testable outcomes)

   If any of these are missing or ambiguous, ask the user before proceeding.

2. **Research the codebase.** Search for:
   - Existing components, hooks, or utils related to this feature (`src/components/`, `src/hooks/`, `src/utils/`, `src/lib/`)
   - Relevant tokens in `src/theme/tokens.ts`
   - Relevant types in `src/types/`
   - Relevant query helpers in `src/lib/venueQuery.ts`
   - The closest existing component/hook to use as a structural reference

   Use the Explore agent if the scope is uncertain or spans multiple areas.

3. **Identify reuse opportunities.** Per `CLAUDE.md`'s "Reuse" section, prefer extending shared modules (`MenuPhotoSheet/`, `useMenuPhotoSubmission`, `venueQuery`, etc.) over writing new code. Note any existing module that should be reused or extended.

4. **Write the plan.** Create `.claude/feature/current.md` (overwriting any existing file) with:

```markdown
# Feature: <name>
Status: planned
Branch: feature/<kebab-name>
PR: pending

## Spec
Goal: <goal>
Acceptance criteria:
- [ ] <AC item 1>
- [ ] <AC item 2>
...

## Plan
Files to create:
- <path> — <purpose>

Files to modify:
- <path> — <reason>

Reusable modules identified:
- <path> — <how it's reused>

## Notes
<any open questions, edge cases, or design decisions>
```

5. **Confirm with the user.** Show the plan and ask the user to confirm before finishing. If they request changes, update `.claude/feature/current.md` and re-confirm.

## Next step
Once confirmed, tell the user to run `/build-feature` to implement the plan.
