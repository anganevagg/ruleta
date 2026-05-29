# Skill Registry

**Delegator use only.** Any agent that launches sub-agents reads this registry to resolve compact rules, then injects them directly into sub-agent prompts. Sub-agents do NOT read this registry or individual SKILL.md files.

See `_shared/skill-resolver.md` for the full resolution protocol.

## User Skills

| Trigger | Skill | Path |
|---------|-------|------|
| When writing Go tests, using teatest, or adding test coverage. | go-testing | /Users/angelgabrielnegretevaladez/.claude/skills/go-testing/SKILL.md |
| Cuando el usuario pide exportar, convertir o generar un PDF desde un archivo .md. | md-to-pdf | /Users/angelgabrielnegretevaladez/.claude/skills/md-to-pdf/SKILL.md |
| When creating a GitHub issue, reporting a bug, or requesting a feature. | issue-creation | /Users/angelgabrielnegretevaladez/.claude/skills/issue-creation/SKILL.md |
| When creating a pull request, opening a PR, or preparing changes for review. | branch-pr | /Users/angelgabrielnegretevaladez/.claude/skills/branch-pr/SKILL.md |
| When user says "judgment day", "judgment-day", "review adversarial", "dual review", "doble review", "juzgar", "que lo juzguen". | judgment-day | /Users/angelgabrielnegretevaladez/.claude/skills/judgment-day/SKILL.md |
| When user asks to create a new skill, add agent instructions, or document patterns for AI. | skill-creator | /Users/angelgabrielnegretevaladez/.claude/skills/skill-creator/SKILL.md |

## Compact Rules

Pre-digested rules per skill. Delegators copy matching blocks into sub-agent prompts as `## Project Standards (auto-resolved)`.

### go-testing
- Table-driven tests: []struct{name, input, expected, wantErr}, loop with t.Run
- Use teatest for Bubbletea TUI testing — simulate user input and verify output
- Golden file testing for complex outputs: go test -update to refresh snapshots
- Use httptest for HTTP handler integration tests
- Prefer testify/assert for readable assertions over manual comparisons

### md-to-pdf
- Requires md-to-pdf installed globally (npm install -g md-to-pdf)
- Requires Chrome headless at ~/.cache/puppeteer/ — pre-configured
- PDF generated in same directory as source with same base name
- If Chrome missing: run puppeteer browsers install chrome via node

### issue-creation
- Blank issues are disabled — MUST use bug report or feature request template
- Every new issue automatically gets status:needs-review label
- Maintainer MUST add status:approved before any PR can reference the issue
- Questions and discussions belong in GitHub Discussions, NOT issues

### branch-pr
- Every PR MUST link an approved issue (status:approved label present)
- Every PR MUST have exactly one type:* label (e.g., type:feat, type:fix)
- Branch naming: ^(feat|fix|chore|docs|style|refactor|perf|test|build|ci|revert)\/[a-z0-9._-]+$
- Automated checks must pass before merge is possible

### judgment-day
- Launch TWO independent sub-agents simultaneously via delegate (parallel, blind)
- Neither judge knows about the other — prevents cross-contamination
- Synthesize findings from both judges, apply fixes, then re-judge
- Escalate to human after 2 failed review iterations

### skill-creator
- Create skill only for repeated patterns or project-specific conventions
- Skill directory: skills/{name}/ with SKILL.md, optional assets/, references/
- SKILL.md frontmatter MUST include: name, description with Trigger phrase, license, metadata
- One skill per directory, name matches directory name

## Project Conventions

No project convention files found.

Read the convention files listed above for project-specific patterns and rules. All referenced paths have been extracted — no need to read index files to discover more.
