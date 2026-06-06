---
name: code-quality-review
description: Review the full codebase for bad coding practices, duplication, non-DRY code, and components or utilities that should be reused but are not. Outputs a categorized list of findings. Use when the user asks to review code quality, find duplication, check DRY, find copy-paste, or audit maintainability.
disable-model-invocation: true
---

# Code Quality Review

Review the codebase (whole repo unless the user scopes it) for maintainability problems and output a categorized list of findings.

## What to check

- Duplication: copy-pasted logic, repeated blocks, near-identical functions across files.
- Not DRY: repeated literals/config, duplicated validation or formatting, parallel logic that should share a helper.
- Components not reused: similar UI rebuilt instead of reusing an existing component; styles duplicated instead of shared tokens.
- Utilities not reused: ad-hoc implementations of logic that already exists in `src/utils` or shared libs.
- Bad practices: dead code, commented-out blocks, magic numbers, deep nesting, overly long functions/files, mixed responsibilities.
- Naming and structure: inconsistent naming, misplaced files, leaking abstractions.
- Props/state smells (React/RN): prop drilling, duplicated state, oversized components that should be split.
- Type hygiene: unnecessary `any`, duplicated type definitions instead of shared types.
- Inconsistency: multiple patterns for the same task (e.g. data fetching, error handling) that should be unified.

## How to work

1. Map the repo structure and identify shared locations (`src/components`, `src/hooks`, `src/utils`, `src/theme`).
2. Look for repetition across files, not just within one file.
3. For each finding, point to the canonical thing that should be reused (existing component/util) when one exists.

## Output format

Group findings by category. Within each, use a list with locations and a concrete suggestion:

```
Code quality review: N findings across M categories

## Duplication
1. Title
   - Locations: fileA.tsx:line, fileB.tsx:line
   - Issue: what is duplicated
   - Suggestion: extract to / reuse <name>

## Not DRY
1. ...

## Components not reused
1. ...

## Bad practices
1. ...
```

Only include categories that have findings. If the codebase is clean in a category, omit it. If nothing is found at all, say so.

## Rules

- Cite exact files and lines; show the canonical target to reuse when one exists.
- Prioritize findings that reduce real maintenance burden over stylistic nitpicks.
- Do not refactor code unless the user explicitly asks after seeing the list.
