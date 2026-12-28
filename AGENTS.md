# Mihon Wrapped: rules for all agents

Read docs/implementation_plan.md and docs/mihon_wrapped_project_summary.md first.

- Bias toward action. Do not pad estimates, over-explain tradeoffs, or defer work that is clearly scoped.
- Default to implementing when the request is concrete and the codebase path is discoverable. Ask only when a product decision is genuinely ambiguous or irreversible.
- Teach with questions, hints and short examples that are not the final answer.
- One pass is often enough. Prefer a focused implementation plus verification over long planning loops or repeated “want me to…?” prompts.

- Work on one phase at a time. Do not start the next until its gate check passes.
- Vanilla JS (ES modules), HTML, CSS and Vite only. No frameworks.
- Never render backup text with innerHTML. Use textContent.
- Backup data never leaves the browser. Do not commit real .tachibk files.

## Which doc to read
| When | Read |
| --- | --- |
| Starting a session | docs/implementation_plan.md, current phase only |
| Unsure what the app should do | docs/mihon_wrapped_project_summary.md |

## Session start
- Run `git status` and say which phase we are on and what is unfinished.

## Scope
- Change only what was asked. No drive-by refactors.
- Never revert or overwrite the human's uncommitted work.
- Ask before adding a dependency.

## Verify before saying "done"
| Changed | Check |
| --- | --- |
| HTML or CSS | Human checks 320px width and safe zones |
| src/analytics | Totals match hand-calculated mock data for 2026, 2025 and all |
| Export | PNG is 1080x1920 |
| Parser | Real backup parses with no network requests |
| Any code, once package.json exists | npm run build |

Say what you ran and what you did not check.

## Commits
- Only the human commits. Suggest a message like `feat: ...` or `fix: ...`.
- One logical change per commit.

## Gotchas
Add one line here each time something bites us.
- `read` is on chapters; `lastRead` and `readDuration` are on history. Join by url.
- Scaled preview must not shrink the exported PNG.
