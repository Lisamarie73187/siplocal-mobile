---
description: Branch, commit, push, and open a PR for the built feature
---

# Submit Feature

## Steps

1. **Read the plan.** Read `.claude/feature/current.md`. If `Status:` is not `built`, tell the user to run `/build-feature` first (and complete it) before submitting, then stop.

2. **Create a branch.** Derive `<kebab-name>` from the feature name in the plan. Run:
   ```
   git checkout -b feature/<kebab-name>
   ```
   If the branch already exists, check it out instead.

3. **Stage only the named files.** Use `git status` to see all changes, then `git add <file>` for each file listed under "Files to create" / "Files to modify" in `.claude/feature/current.md` plus any test files created in `/build-feature`. Never use `git add -A` or `git add .`.

4. **Verify staging.** Run `git status` and confirm only the intended files are staged. If unexpected files are staged, unstage them.

5. **Commit.** Write an imperative commit message summarizing the change (no `feat:`/`fix:` prefix), following the repo's existing commit message style (check `git log --oneline -5`). Include the `Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>` trailer.

6. **Print the push command for the user to run.** Do NOT run `git push` yourself. Print the exact command:
   ```
   git push -u origin feature/<kebab-name>
   ```
   Tell the user to run this command, then let you know once it's pushed.

7. **Print the PR creation command for the user to run.** Do NOT run `gh pr create` yourself. Compose the full command with title and body, e.g.:
   ```
   gh pr create --title "<title under 70 chars>" --body "$(cat <<'EOF'
   ## Summary
   - <bullet 1>
   - <bullet 2>
   - <bullet 3>

   ## Test plan
   - [x] npm run lint
   - [x] npx tsc --noEmit
   - [x] npm run test:utils
   - [ ] <manual AC item 1>
   - [ ] <manual AC item 2>

   🤖 Generated with [Claude Code](https://claude.com/claude-code)
   EOF
   )"
   ```
   Tell the user to run this after pushing, and to share the resulting PR URL with you.

8. **Update `.claude/feature/current.md`** once the user confirms the push succeeded:
   - `Status: submitted`
   - `PR: <url the user provides>`

## Next step
Tell the user to run `/review-feature` to get code review findings on the PR.
