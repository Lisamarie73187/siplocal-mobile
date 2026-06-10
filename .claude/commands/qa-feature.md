---
description: Run automated checks, flag regressions, generate a QA checklist, and launch the simulator
---

# QA Feature

## Steps

1. **Read the plan.** Read `.claude/feature/current.md` for the feature name, acceptance criteria, and changed files (from "Files to create"/"Files to modify").

2. **Run automated tests**, reporting pass/fail for each:
   - `npm run lint`
   - `npx tsc --noEmit`
   - `npm run test:utils`
   - `npm test -- --testPathPattern="<FeatureName>"` (scoped Jest run; substitute the feature's component/hook name)

3. **Check for regressions.**
   - Run `git diff main...HEAD --name-only` to list all changed files.
   - For each changed file, grep the codebase for other components/screens/hooks that import it.
   - Output a short list: "These existing features may be affected: ..."

4. **Generate a QA checklist.**
   - From the acceptance criteria in `.claude/feature/current.md`, produce a step-by-step manual checklist covering:
     - Happy path steps for each AC item
     - Edge cases (empty state, network error, back navigation)
     - Accessibility (tap targets ≥44px, screen reader labels)
   - **Mark any AC item that depends on a Supabase Edge Function or other network call with "⚠️ verify on physical device — the iOS Simulator has been observed to fail Supabase Edge Function calls (e.g. `FunctionsHttpError`) that succeed on a real device."**

5. **Launch the app.** Run `npm run ios` to start the simulator. Tell the user:
   - Which screen/flow to navigate to first to exercise the new feature.
   - That UI/layout/navigation can be checked in the simulator, but any ⚠️-flagged items should additionally be verified on a physical device.
