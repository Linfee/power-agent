# power-agent

A personal engineering skill set.

Selected, adapted, and combined from several open-source agent-skill projects into a direct, on-demand engineering toolkit: design, implementation, testing, diagnosis, review, delivery, and documentation. Not a general framework or team standard; tailored to personal workflows.

## Design choices

- **Complexity discipline and core–periphery layering**: Keep the core minimal, clean, and invariant-driven; keep the periphery flat, direct, and easy to change. Engineering taste lives in `codebase-design` and the implementation/review skills rather than as an always-on global rule for every model.
- **Small tasks go straight through; review scales with risk**: Small peripheral changes use Tier 1 lightweight checks; core or medium/high-risk changes trigger Tier 2 dual independent reviewers plus a review–fix loop (with a 2-round soft cap before escalating to the user).
- **Behavior testing and causal diagnosis stay focused**: Automatable behavior changes default to vertical red/green slices; unclear failures start with a tight, red-capable feedback loop before competing hypotheses.
- **Model-scoped GPT guard**: GPT models tend to over-defend, add unsolicited guards/fallbacks, and over-abstract. A dedicated short guard (`hooks/gpt-guard.md`) is injected via plugin hooks/extensions on `pi`, OMP, Codex, Claude Code, and Cursor **only when a GPT model is detected**, leaving other models untouched.
- **Clear auto vs. manual boundary**: 12 high-frequency skills are model-invocable; 11 direction-setting workflows are manual-only. Auto-invocation never grants commit, push, publish, delete, or production permissions.

## How to use it

Describe the desired outcome directly. Auto skills trigger as needed; manual workflows require explicit invocation:

- Clear task, issue, or bugfix → `implement` (draws on `codebase-design`, `proof-oriented-development`, and `code-review`).
- Writing behavior tests or auditing fake-green tests → `proof-oriented-development`.
- Unclear failure or performance regression → `diagnosing-bugs`.
- Stress-testing an idea → manual `grilling` (combine with `domain-modeling` when terminology or trade-offs matter).
- Spec, ticket slicing, multi-ticket orchestration, or large decision map → manual `to-spec` / `to-tickets` / `implement-spec` / `wayfinder`.
- Interface design or architecture audit → `codebase-design` / manual `improve-codebase-architecture` / `prototype`.
- Delivery and durable docs → `code-review`, `pr`, `dev-docs`.

## Skills

23 skills: 12 model-invocable and 11 manual.

### Implementation, testing, and diagnosis

| Skill | Purpose | Invocation |
|---|---|---|
| [`implement`](skills/implement/SKILL.md) | Implement a clear task, issue, or fix with risk-tiered Tier 0/1/2 review | Auto |
| [`proof-oriented-development`](skills/proof-oriented-development/SKILL.md) | Write behavior tests, choose seams/doubles, run vertical red/green slices, or audit fake-green tests | Auto |
| [`diagnosing-bugs`](skills/diagnosing-bugs/SKILL.md) | Build a tight red-capable feedback loop first, then isolate root causes with discriminating evidence | Auto |
| [`implement-spec`](skills/implement-spec/SKILL.md) | Schedule a tracker-backed task graph in parallel slices and verify integrated behavior | Manual |

### Design, planning, and investigation

| Skill | Purpose | Invocation |
|---|---|---|
| [`codebase-design`](skills/codebase-design/SKILL.md) | Budget complexity, separate core from periphery, and judge module depth and seams | Auto |
| [`domain-modeling`](skills/domain-modeling/SKILL.md) | Clarify domain terms, context boundaries, and ADR criteria during discussions | Auto |
| [`research`](skills/research/SKILL.md) | Resolve technical unknowns with version-matched primary sources | Auto |
| [`prototype`](skills/prototype/SKILL.md) | Answer concrete design unknowns with a throwaway logic HTML or UI variant prototype | Auto |
| [`grilling`](skills/grilling/SKILL.md) | Work a question tree in rounds until shared understanding is confirmed | Manual |
| [`to-spec`](skills/to-spec/SKILL.md) | Turn a goal into a verifiable spec with explicit non-goals and anti-overengineering boundaries | Manual |
| [`to-tickets`](skills/to-tickets/SKILL.md) | Slice work into vertical outcomes with real dependencies | Manual |
| [`wayfinder`](skills/wayfinder/SKILL.md) | Build a low-resolution decision map for large, ambiguous work | Manual |
| [`triage`](skills/triage/SKILL.md) | Assess incoming issues and external PRs for scope, duplication, and readiness | Manual |
| [`improve-codebase-architecture`](skills/improve-codebase-architecture/SKILL.md) | Surface real maintenance friction and generate an offline HTML architecture report | Manual |

### Review and delivery

| Skill | Purpose | Invocation |
|---|---|---|
| [`code-review`](skills/code-review/SKILL.md) | Review changes across requirements plus security, performance, reliability, and complexity | Auto |
| [`pr`](skills/pr/SKILL.md) | Draft a PR from actual diff and evidence; publishing requires authorization | Auto |
| [`wizard`](skills/wizard/SKILL.md) | Generate safe interactive scripts for setup requiring human secrets or confirmation | Auto |
| [`handoff`](skills/handoff/SKILL.md) | Create a compact portable handoff snapshot pointing to authoritative state | Manual |

### Knowledge and meta-skills

| Skill | Purpose | Invocation |
|---|---|---|
| [`dev-docs`](skills/dev-docs/SKILL.md) | Write, revise, and verify durable development docs (optional OKF v0.3 bundle support) | Auto |
| [`writing-for-agents`](skills/writing-for-agents/SKILL.md) | Author concise, high-leverage skills, AGENTS.md, and reference docs | Auto |
| [`knowledge-navigation`](skills/knowledge-navigation/SKILL.md) | Design or evolve repository knowledge navigation from real tasks | Manual |
| [`retro`](skills/retro/SKILL.md) | Diagnose and improve the agent harness from session or project evidence | Manual |
| [`setup-power-agent`](skills/setup-power-agent/SKILL.md) | Minimally initialize agent entrypoints, tracker config, and domain pointers | Manual |

## Installation

Install the full bundle; standalone skill installation is not supported. Host setup, GPT guard behavior, and verification limits are documented in [host compatibility](docs/agent-compatibility.md).

### pi

```bash
pi install git:github.com/Linfee/power-agent
# Project-scoped install; --approve trusts this project for the command
pi install git:github.com/Linfee/power-agent --local --approve
```

`pi-extension/index.mjs` inspects `ctx.model` on `before_agent_start`, injecting the GPT guard on GPT turns and stripping it automatically when switching back to non-GPT models.

### OMP

```bash
omp plugin install github:Linfee/power-agent
omp plugin list
```

Shares the same extension as `pi` for per-turn model-aware GPT guard injection.

### Codex

```bash
codex plugin marketplace add Linfee/power-agent
codex plugin add power-agent@power-agent
```

`hooks/codex.json` reads the model from hook `stdin` on `SessionStart` / `SubagentStart` and injects the GPT guard conditionally. Non-managed hooks require trust review in `/hooks`.

### Claude Code

```bash
claude plugin marketplace add https://github.com/Linfee/power-agent
claude plugin install power-agent@power-agent --scope user
# Or share configuration with a project
claude plugin install power-agent@power-agent --scope project
```

`hooks/hooks.json` inspects `stdin.model` on `SessionStart`: standard Claude sessions receive `{}` (zero prompt overhead), while GPT models routed through custom gateways receive the guard.

### Cursor

Personal installs go through Cursor Marketplace; Teams/Enterprise admins can import this repository under **Dashboard → Plugins & MCPs → Import from Repo**. The plugin uses `hooks/cursor.json` for model-scoped GPT guard injection instead of an always-on `.mdc` rule. Note the upstream Cursor issue where `disable-model-invocation: true` skills may be hidden from the command palette in some versions.

### Antigravity

```bash
agy plugin install https://github.com/Linfee/power-agent
agy plugin list --json
```

Pure skill plugin (`.antigravity-plugin/plugin.json` + `skills/`) with no global always-on rules.

### Factory / Droid

```bash
droid plugin marketplace add https://github.com/Linfee/power-agent
droid plugin install power-agent@power-agent --scope user
```

Shares `hooks/hooks.json` (GPT-only conditional injection); live host execution remains unverified.

## Development

```bash
python3 scripts/check-description-length.py
bash scripts/check-invocation-consistency.sh
python3 scripts/check-skill-references.py
node --test tests/*.test.cjs
```

See [development](docs/development.md) and [skill design](docs/skill-and-harness-design.md).

## Status

Personal use, continuously evolving; no stability or team-wide guarantees. Current baseline: [ADR-0014](docs/adr/0014-current-baseline.md).

## Sources and license

- [Matt Pocock Skills](https://github.com/mattpocock/skills), MIT; pinned source `4ae2317ddb22b046e26455e4f9c9b3aaaf62212d`.
- [superpowers](https://github.com/obra/superpowers), Jesse Vincent, MIT.
- [Ponytail](https://github.com/DietrichGebert/ponytail/tree/96608e078b2d5ea607c5c3b8b5a54d1c1fba6846) v5.3.3, DietrichGebert, MIT (host integration and safe managed-block merging inspiration).
- PR visual guidance retains Dex Horthy / HumanLayer `show-me` credits.
- [Open Knowledge Format (OKF)](https://okf.md) v0.3 as an optional knowledge bundle reference.
- [Harness Engineering](https://openai.com/index/harness-engineering/) as a methodological reference, not MIT-licensed code.

See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and [LICENSE](LICENSE).
