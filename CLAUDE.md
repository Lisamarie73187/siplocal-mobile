# SipLocal Mobile — Agent Rules

Follow these repo conventions unless the task says otherwise. Full spec: `BUILD.md`.

## Stack
Bare React Native CLI, New Architecture, React 19/RN ~0.85, TypeScript strict, Supabase, React Navigation v7, Mapbox, Reanimated, Gesture Handler. Alias `@/*` → `src/*`.

## Commands
- `npm run ios` / `npm run android`
- `npm start`
- `npm test`
- `npm run test:utils`
- `npm run lint`
- `npm run db:types`
- If Watchman fails: `npm test -- --watchman=false`

## Structure
- `components/<Name>/<Name>.tsx`
- `screens/<Name>Screen.tsx`
- `hooks/use<Name>.ts(x)`
- `lib/` clients, linking, queries
- `utils/<name>/<name>.ts` + `<name>.test.ts`
- `theme/tokens.ts`
- `types/`
- `navigation/`

## TypeScript
- No `any`; use precise types or `unknown` + narrowing.
- Named exports only. No default exports.
- Components export `interface <Name>Props`.
- Use `@/` imports, not deep relatives.
- `npx tsc --noEmit` must pass for touched files.

## Components
- Function components with destructured props.
- Destructure nested objects in props and hook results at the top of the function body.
- `StyleSheet.create` as `styles` at file bottom.
- Presentational components receive data/callbacks via props; no fetching.
- Add accessibility props to interactive elements.
- Tap targets must be at least 44px.
- One component per folder unless tightly related; use an `index.ts` barrel for grouped domain components.
- Keep files under 200 lines. If a file exceeds this, extract components or hooks.
- Use `&&` for conditional rendering instead of ternary `? ... : null`.

## Styling
- Use `@/theme/tokens`; avoid hardcoded colors, spacing, radius.
- Add tokens when values repeat.
- Token-derived alpha is okay, e.g. `${colors.primary}1A`.

## State & hooks
- Data/shared behavior lives in `src/hooks`.
- Move non-trivial logic out of screens and components into hooks; screens should mostly compose hooks and render.
- Cross-screen shared state uses Context provider hooks.
- Memoize values/callbacks passed to children or deps.
- Reset modal/sheet transient state when closed.

## Data
- Use `getSupabaseClient()` only.
- Reuse `src/lib/venueQuery.ts` (`VENUE_SELECT`, `normalizeVenues`).
- Never use service-role key in app.
- Submissions go through Edge Functions.
- Store photo paths in Postgres, not image bytes.

## Auth & security
- PKCE only. Redeem `?code` via `exchangeCodeForSession`.
- Never accept URL access/refresh tokens.
- Secrets from `react-native-config`.
- Commit only `.env.example`.
- Anon key and Mapbox token are public; enforce security with RLS and restricted Mapbox token.

## Logging
- Use `@/utils/logger`, not `console.*`.
- Never log tokens, credentials, or PII.
- Map backend errors to friendly user messages.

## Testing
- Pure utils: Vitest co-located with util.
- RN/component smoke tests: Jest in `__tests__/`.
- Add tests when utility behavior changes.
- No real network/time in tests.

## Reuse
Before adding code, search for existing components/hooks/utils/styles. Prefer extending shared modules over copying.

Known reusable modules:
- `MenuPhotoSheet/`
- `useMenuPhotoSubmission`
- `venueQuery`

Extract shared UI/logic if copied a second time.

## Git
Only commit when asked. Never commit secrets. Run tests and lint before committing.