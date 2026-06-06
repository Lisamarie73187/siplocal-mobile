---
name: bug-scan
description: Scan code for bugs and risks and report each one in a numbered list with a numeric severity score. Use when the user asks to check for bugs, find defects, scan for risks, or review code for correctness problems.
disable-model-invocation: true
---

# Bug Scan

Scan the target code (changed files, a directory, or the whole repo if unspecified) for bugs and risks. Output a numbered list where each item carries a numeric severity score.

## What to check

- Logic errors: wrong conditions, off-by-one, inverted boolean, incorrect operator.
- Null/undefined: unguarded access, missing optional chaining, unhandled empty states.
- Async issues: unawaited promises, race conditions, unhandled rejections, missing cleanup.
- Error handling: swallowed errors, missing try/catch, broken error paths.
- State and effects (React/RN): stale closures, missing/incorrect dependency arrays, setState after unmount.
- Type mismatches: unsafe casts, `any` hiding real bugs, incorrect API contracts.
- Resource handling: leaks, unclosed listeners/subscriptions, memory growth.
- Edge cases: empty arrays, boundary values, timezone/locale, large inputs.
- Data integrity risks: incorrect writes, mutation of shared state, ordering assumptions.
- Complexity: overly complex functions that are likely to hide bugs — high cyclomatic complexity (many branches/loops), deep nesting, long functions, too many parameters, tangled conditionals, and duplicated branching. Flag these as risks even when no concrete bug is proven, and note why the complexity makes defects likely.

## Numeric severity scale

Score each finding 1-5:

| Score | Severity | Meaning |
|-------|----------|---------|
| 5 | Critical | Crash, data loss, or wrong results in common paths. |
| 4 | High | Breaks an important feature or fails on likely inputs. |
| 3 | Medium | Bug in a less common path or with a workaround. |
| 2 | Low | Minor incorrectness, limited impact. |
| 1 | Trivial | Cosmetic or very rare edge case. |

## Output format

Start with a one-line summary, then a numbered list sorted by severity (5 first):

```
Bug scan: N findings (highest severity 5)

1. [Severity 5] Short title
   - Location: path/to/file.ts:line
   - Bug: what is wrong and why it breaks
   - Trigger: input or condition that hits it
   - Fix: concrete suggestion

2. [Severity 4] Short title
   - Location: ...
   - Bug: ...
   - Trigger: ...
   - Fix: ...
```

For complexity findings, replace `Trigger` with a complexity signal and keep the same shape:

```
3. [Severity 2] High-complexity function likely to hide bugs (complexity)
   - Location: path/to/file.ts:line
   - Complexity: ~N branches, M levels of nesting, P-line function
   - Risk: why this complexity makes defects likely or hard to test
   - Fix: extract helpers / flatten conditionals / reduce parameters
```

If nothing is found, say so explicitly rather than inventing findings.

## Rules

- Only report real, evidence-backed bugs. Cite the exact file and line.
- Separate confirmed bugs from suspected risks; mark suspected ones as such.
- Do not modify code unless the user explicitly asks for fixes after seeing the list.
