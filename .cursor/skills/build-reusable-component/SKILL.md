---
name: build-reusable-component
description: Create or extract a reusable React Native component that follows this repo's conventions (named export, Props interface, theme tokens, accessibility, co-located folder). Use when the user asks to build a new component, make something reusable, or refactor duplicated UI into a shared component.
disable-model-invocation: true
---

# Build a Reusable Component

Create new components and extract duplicated UI into shared, reusable ones that match the SipLocal Mobile conventions in `CLAUDE.md`. Favor reuse over new code.

## Step 0: Check for existing reuse first

Before writing anything:

1. Search `src/components/` and `src/hooks/` for something that already does this (or 80% of it). Prefer extending it.
2. Search for duplicated markup/logic across files. If the same block appears 2+ times, extract it instead of adding another copy.
3. Decide the seam: a **presentational** component (props in, callbacks out, no data fetching) vs. behavior that belongs in a **hook** (`src/hooks/use<Name>.ts`). Split UI from data/state.

## Step 1: Place it

- One component per folder: `src/components/<Name>/<Name>.tsx`.
- Group a family of small related components in one folder with a barrel: `src/components/<Family>/index.ts` (see `MenuPhotoSheet/`).
- Shared styles for a family go in `<Family>/<family>Styles.ts` exporting a `StyleSheet.create` object.

## Step 2: Write the component

Follow this template exactly (named export, `Props` interface, `@/` imports, theme tokens, `styles` at the bottom):

```tsx
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { colors, fonts, radius, spacing } from '@/theme/tokens'

export interface <Name>Props {
  label: string
  active?: boolean
  onPress: () => void
}

export function <Name>({ label, active = false, onPress }: <Name>Props) {
  return (
    <View style={styles.container}>
      <Pressable
        style={[styles.button, active && styles.buttonActive]}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
      >
        <Text style={[styles.text, active && styles.textActive]}>{label}</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', gap: spacing.sm },
  button: {
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonActive: { backgroundColor: colors.card },
  text: { fontFamily: fonts.heading, fontSize: 14, color: colors.mutedForeground },
  textActive: { color: colors.dark },
})
```

If extracting a family, add the barrel:

```ts
export { <Name> } from './<Name>'
```

## Rules (must follow)

- **Named exports only** — no default exports.
- Always export `export interface <Name>Props`. Props are data + callbacks; no business logic or data fetching inside presentational components.
- **Use theme tokens** (`colors`, `fonts`, `spacing`, `radius`) — no hardcoded hex/spacing/radius unless the value isn't in the theme yet (add a token if it repeats).
- Import via the `@/` alias, never deep relative paths.
- Interactive elements get `accessibilityRole` and, when stateful, `accessibilityState`; tap targets ≥ 44px (`minHeight`).
- `StyleSheet.create` named `styles` lives at the bottom of the file.
- Keep components focused; lift shared sub-parts into the family folder rather than duplicating.
- No comments that just narrate the code.

## Extraction workflow (when de-duplicating)

Copy this checklist and track it:

```
- [ ] Identify every call site of the duplicated UI/logic
- [ ] Define the shared component's props (the superset the call sites need)
- [ ] Create the shared component (and hook, if behavior is shared)
- [ ] Replace each call site; delete the old local copies and dead styles
- [ ] Run: npx tsc --noEmit  (clean for touched files)
- [ ] Run: npm test -- --watchman=false
```

## Verify

- `npx tsc --noEmit` is clean for the files you touched.
- Lint passes for the new/changed files.
- All call sites compile against the new props; no leftover duplicated styles or logic.
