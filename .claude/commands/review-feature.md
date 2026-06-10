---
description: Run code review on the feature PR and present findings
---

# Review Feature

Input: `$ARGUMENTS` — optional PR number. If omitted, read the PR URL from `.claude/feature/current.md`.

## Steps

1. **Resolve the PR.** If `$ARGUMENTS` is provided, use it as the PR number. Otherwise, read `.claude/feature/current.md` and use the `PR:` field. If neither is available, tell the user to run `/submit-feature` first and stop.

2. **Run code review.** Invoke `/code-review` (standard effort, not ultra) against the PR's diff.

3. **Present findings.** Summarize the review findings for the user — group by severity/category if the review produced multiple items.

4. **Print the AC checklist.** Read "Acceptance criteria" from `.claude/feature/current.md` and print it as a checklist for the user's reference during manual verification.

5. **Update status.** Set `Status: reviewed` in `.claude/feature/current.md`.

6. **Tell the user the next steps:**
   - Address any review findings they agree with (push additional commits if needed).
   - Merge the PR on GitHub when satisfied.
   - Run `/qa-feature` after merging.
