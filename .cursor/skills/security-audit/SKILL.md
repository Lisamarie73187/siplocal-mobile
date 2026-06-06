---
name: security-audit
description: Scan code for security risks and report each finding with a severity rating in a list. Use when the user asks to check for security risks, run a security audit, find vulnerabilities, or review code for security issues.
disable-model-invocation: true
---

# Security Audit

Scan the target code (changed files, a directory, or the whole repo if unspecified) for security risks and output a single prioritized list. Each finding gets a severity.

## What to check

- Secrets in code: API keys, tokens, passwords, private keys, `.env` values committed to git.
- Auth and access control: missing auth checks, broken RLS/policy assumptions, privilege escalation, IDOR.
- Injection: SQL/NoSQL injection, command injection, XSS, unsafe `eval`, template injection.
- Input validation: untrusted input used without validation or sanitization.
- Data exposure: sensitive data in logs, error messages, responses, or client bundles.
- Insecure transport/storage: missing TLS, plaintext storage of sensitive data, weak crypto.
- Dependencies: known-vulnerable or unmaintained packages.
- Configuration: permissive CORS, debug mode in prod, exposed admin endpoints, over-broad permissions.
- Mobile/RN specific: secrets bundled into the app, unprotected deep links, insecure `AsyncStorage` of tokens.

## Severity scale

| Severity | Meaning |
|----------|---------|
| Critical | Exploitable now; direct path to data breach, RCE, or auth bypass. |
| High | Serious risk; likely exploitable or exposes sensitive data. |
| Medium | Real weakness needing specific conditions to exploit. |
| Low | Minor or defense-in-depth issue. |
| Info | Hardening suggestion, no direct risk. |

## Output format

Start with a one-line count summary, then a list sorted by severity (Critical first):

```
Security audit: X Critical, X High, X Medium, X Low, X Info

1. [Critical] Short title
   - Location: path/to/file.ts:line
   - Risk: what an attacker can do
   - Fix: concrete remediation

2. [High] Short title
   - Location: ...
   - Risk: ...
   - Fix: ...
```

If no issues are found in a category, do not pad the list. If nothing is found at all, say so explicitly.

## Rules

- Only report real, evidence-backed findings. Cite the exact file and line.
- Do not print actual secret values; reference the location and variable name instead.
- Do not modify code unless the user explicitly asks for fixes after seeing the list.
