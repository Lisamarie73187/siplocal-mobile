---
description: Implement the plan in .claude/feature/current.md, with tests and validation
---

# Build Feature

## Steps

1. **Read the plan.** Read `.claude/feature/current.md`. If it doesn't exist or has no `Status:` line, tell the user to run `/plan-feature` first and stop.

2. **Implement the plan.** Build all files listed under "Files to create" and "Files to modify", following every convention in `CLAUDE.md`:
   - Named exports only, no default exports
   - `interface <Name>Props` on every component
   - `@/` imports throughout (no deep relatives)
   - No `any` — precise types or `unknown` + narrowing
   - Function components, destructure props/hook results at the top of the body
   - `&&` for conditional rendering (never `? ... : null`)
   - `StyleSheet.create` as `styles` at the bottom of the file
   - Files under 200 lines — extract components/hooks if exceeded
   - Accessibility props on interactive elements
   - 44px minimum tap targets
   - `@/theme/tokens` only — no hardcoded colors/spacing/radius
   - `getSupabaseClient()` for data access; reuse `venueQuery.ts` helpers where applicable
   - `@/utils/logger`, never `console.*`
   - Reuse the modules identified in the plan's "Reusable modules identified" section

3. **Write tests.**
   - For new pure utils: Vitest tests at `src/utils/<name>/<name>.test.ts` — use factory builders, no real network/time.
   - For new components: Jest smoke tests in `__tests__/<Name>.test.tsx`.
   - For changed utility behavior: update existing tests.

4. **Run validation in order**, fixing any failure before moving to the next:
   - `npm run lint`
   - `npx tsc --noEmit`
   - `npm run test:utils`

5. **Show results.**
   - Print a diff summary (`git diff --stat`) of all changed/new files.
   - Print the acceptance criteria checklist from `.claude/feature/current.md`, noting which items the new code addresses.

6. **Ask for approval.** Ask the user: "Ready to submit? (yes / edit <what>)"
   - If "yes": update `.claude/feature/current.md` — set `Status: built`.
   - If "edit": make the requested changes, re-run validation (step 4), and ask again.
   - If the user declines entirely: leave the working tree as-is (do not revert) and stop — they may want to keep iterating manually.

## Next step
Once status is `built`, tell the user to run `/submit-feature` to open a PR.
