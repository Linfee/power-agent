# power-agent

A personal engineering skill system (V2).

Built on a host-agnostic adaptation of `pstack`'s Mode + Playbooks + progressive Principles + explicit Worker contract + empirical verification architecture, combined with Matt Pocock's lightweight discovery/domain toolkit and Power-Agent's core–periphery taste, orthogonal Tier 0/1/2 risk review, and model-scoped GPT guard.

## Design choices

- **Unified main mode + 9 synced shortcuts + 8 non-overlapping auto tools**: Coding, debugging, forensics, refactors, perf sprints, multi-phase planning, and autonomous runs enter the explicit `pa` mode (**21 playbooks + 24 concise principles + 9 built-in modules**). Standalone manual shortcuts mirror those 9 modules, while 8 non-overlapping tools (`why`, `domain-modeling`, `dev-docs`, `research`, `prototype`, `pr`, `wizard`, `writing-for-agents`) remain model-invocable. Personal or repo-local overlays live at `~/.agents/power-agent/mode.md` and `<repo>/.agents/power-agent/mode.md` (with optional sibling `playbooks/` and `principles/`), decoupling customization from plugin cache paths. Unsure what to pick? Run `pa-help`.
- **Playbooks × orthogonal risk tiers & core–periphery layering**: Playbooks govern execution steps while core–periphery placement and Tier 0/1/2 risk govern rigor. Small peripheral changes use Tier 1 lightweight checks; core, public-contract, security, or concurrency changes trigger Tier 2 dual independent review plus optional `arena` / `pa-interrogate`.
- **Upstream `pstack`-aligned autonomy**: Inside an implementation task or `pa` mode, reversible work proceeds without nagging; `pr-delivery` opens ready PRs directly; `autopilot-full` / `shipping` merge bottom-up after independent Swarm verification while honoring operator gates (use `autopilot-stack` to stop at merge-ready without merging). Force-push to shared branches, deploys, destructive data deletion, credentials, and out-of-scope external writes always pause.
- **Directory-level single-source sync + conflict-free prefixes**: 24 principles, 21 playbooks, and `worker.md` stay inside `skills/pa/` as supporting files; 4 core engineering modules (`codebase-design`, `diagnosing-bugs`, `proof-oriented-development`, `code-review`) and 5 heavy workflows (`arena`, `figure-it-out`, `show-me-your-work`, `pa-interrogate`, `pa-swarm`) sync their `MODULE.md`, `references/`, and `scripts/` from `skills/pa/modules/<name>/` to standalone manual skills via `scripts/sync-pa-modules.py`. `pa-swarm`, `pa-interrogate`, and `pa-handoff` keep the `pa-` prefix to avoid colliding with host built-ins (such as `/swarm` or `/handoff`).
- **Model-scoped GPT guard**: `hooks/gpt-guard.md` is injected via plugin hooks/extensions on `pi`, OMP, Codex, Claude Code, and Cursor **only when a GPT model is detected**, leaving other models untouched.

## Skills

**43 skills**: 8 model-invocable (also manually invocable) and 35 manual-only.

### Main mode, help router & 9 synced single-source modules

| Skill | Purpose | Invocation |
|---|---|---|
| [`pa`](skills/pa/SKILL.md) | Main engineering mode routing 21 playbooks, 24 progressive principles, 9 modules, and orthogonal risk tiers | Manual |
| [`pa-help`](skills/pa-help/SKILL.md) | Help router recommending the best skill/playbook with a ready-to-send prompt without running work | Manual |
| [`codebase-design`](skills/codebase-design/SKILL.md) | Synced shortcut: name data shapes and two alternatives first, budget complexity, separate core/periphery | Manual |
| [`diagnosing-bugs`](skills/diagnosing-bugs/SKILL.md) | Synced shortcut: tight red-capable feedback loops, discriminating evidence, premise falsification, reverts | Manual |
| [`proof-oriented-development`](skills/proof-oriented-development/SKILL.md) | Synced shortcut: behavior tests, seam/double choices, vertical red/green slices, and fake-green audits | Manual |
| [`code-review`](skills/code-review/SKILL.md) | Synced shortcut: requirements + engineering review (with optional `review-package` CLI) | Manual |
| [`arena`](skills/arena/SKILL.md) | Synced shortcut: spawn parallel candidate solutions, cross-judge, pick a base, graft strengths, verify | Manual |
| [`pa-interrogate`](skills/pa-interrogate/SKILL.md) | Synced shortcut: adversarial runtime review where only executed reproductions survive | Manual |
| [`pa-swarm`](skills/pa-swarm/SKILL.md) | Synced shortcut: fan out parallel workers across slices or races and aggregate verified results | Manual |
| [`figure-it-out`](skills/figure-it-out/SKILL.md) | Synced shortcut: design an auditable experiment workflow for large unfamiliar work and run unit by unit | Manual |
| [`show-me-your-work`](skills/show-me-your-work/SKILL.md) | Synced shortcut: append-only TSV decision trail (`log.sh`), transcript audit, and independent review | Manual |

### Non-overlapping auto tools (8)

| Skill | Purpose | Invocation |
|---|---|---|
| [`why`](skills/why/SKILL.md) | Explain design rationale and thresholds from commits, PRs, and records rather than guessing from code | Auto |
| [`domain-modeling`](skills/domain-modeling/SKILL.md) | Clarify domain terms, context boundaries, and ADR criteria during discussions | Auto |
| [`dev-docs`](skills/dev-docs/SKILL.md) | Write, revise, and verify durable development docs (optional OKF v0.3 bundle support) | Auto |
| [`research`](skills/research/SKILL.md) | Resolve technical unknowns with version-matched primary sources | Auto |
| [`prototype`](skills/prototype/SKILL.md) | Answer concrete design or empirical forks with throwaway logic HTML, UI variants, or minimal scripts | Auto |
| [`pr`](skills/pr/SKILL.md) | Draft or open a concise ≤40-line PR briefing backed by actual diff and evidence | Auto |
| [`wizard`](skills/wizard/SKILL.md) | Generate safe interactive scripts for setup requiring human secrets or confirmation | Auto |
| [`writing-for-agents`](skills/writing-for-agents/SKILL.md) | Author concise, high-leverage skills, AGENTS.md, and single-source modules | Auto |

### Inspection, teaching, verification, and sharpening

| Skill | Purpose | Invocation |
|---|---|---|
| [`how`](skills/how/SKILL.md) | Spawn a read-only explorer to build an architectural mental model without polluting main context | Manual |
| [`teach`](skills/teach/SKILL.md) | Weave architecture exploration and history into a plain explanation with progressive build-up diagrams | Manual |
| [`blast-radius`](skills/blast-radius/SKILL.md) | Trace hidden breakage beyond the diff and prove the core safety fact by running code | Manual |
| [`typescript-best-practices`](skills/typescript-best-practices/SKILL.md) | Type-safe TypeScript checklist and patterns (discriminated unions, branded types, constructive modeling) | Manual |
| [`verify-harness`](skills/verify-harness/SKILL.md) | Create or maintain a project-local end-to-end verification skill and feature map | Manual |
| [`formal-verify`](skills/formal-verify/SKILL.md) | Create or maintain project-local formal verification skills for invariants and concurrency | Manual |
| [`in-your-own-words`](skills/in-your-own-words/SKILL.md) | Restate the user's goal, problem, and boundaries in your own words before acting | Manual |
| [`reframe`](skills/reframe/SKILL.md) | Teach expert terminology and neighboring-field analogies, then rewrite the problem description | Manual |
| [`sharpen`](skills/sharpen/SKILL.md) | Deepen a task with raw sources, expert methods, and external verification before rewriting the prompt | Manual |
| [`grilling`](skills/grilling/SKILL.md) | Work a question tree in rounds until shared understanding is confirmed | Manual |

### Reporting, writing, recovery, evolution, and maintenance

| Skill | Purpose | Invocation |
|---|---|---|
| [`ketchup`](skills/ketchup/SKILL.md) | Plain-language catch-up with visuals and every pending human decision ready to call | Manual |
| [`ketchup-video`](skills/ketchup-video/SKILL.md) | Short subtitled silent slide video catch-up with waiting decisions listed underneath | Manual |
| [`bro`](skills/bro/SKILL.md) | Restate the previous message in plain human language with no jargon | Manual |
| [`technical-writing`](skills/technical-writing/SKILL.md) | Layered technical writing standard (Diátaxis, Google developer style, STE, Global English) | Manual |
| [`pa-handoff`](skills/pa-handoff/SKILL.md) | Create a compact portable handoff snapshot pointing to authoritative state | Manual |
| [`recall`](skills/recall/SKILL.md) | Reconstruct recent working context from transcripts, shared records, and live git state | Manual |
| [`reflect`](skills/reflect/SKILL.md) | Mine session transcripts for durable learnings and route concrete skill edits | Manual |
| [`correct`](skills/correct/SKILL.md) | Eliminate recurring agent mistakes up the architecture, types, lint, test, and docs ladder | Manual |
| [`no-prose`](skills/no-prose/SKILL.md) | Replace enforceable agent prose with code/types/lints/tests and prune survivors by blinded ablation | Manual |
| [`automate-me`](skills/automate-me/SKILL.md) | Mine recent transcripts for recurring personal conventions and update or draft a mode skill | Manual |
| [`triage`](skills/triage/SKILL.md) | Assess incoming issues and external PRs for scope, duplication, and readiness | Manual |
| [`improve-codebase-architecture`](skills/improve-codebase-architecture/SKILL.md) | Surface real maintenance friction and generate an offline HTML architecture report | Manual |
| [`knowledge-navigation`](skills/knowledge-navigation/SKILL.md) | Design or evolve repository knowledge navigation from real tasks | Manual |
| [`setup-power-agent`](skills/setup-power-agent/SKILL.md) | Minimally initialize agent entrypoints, tracker config, domain pointers, and verification gap checks | Manual |

## Installation

Install the full bundle; standalone skill installation is not supported. Host setup, GPT guard behavior, and verification limits are documented in [host compatibility](docs/agent-compatibility.md).

## Development

```bash
python3 scripts/sync-pa-modules.py --check
python3 scripts/check-description-length.py
bash scripts/check-invocation-consistency.sh
python3 scripts/check-skill-references.py
node --test tests/*.test.cjs
```

See [development](docs/development.md) and [skill design](docs/skill-and-harness-design.md).

## Status

Personal use, continuously evolving; no stability or team-wide guarantees. Current baseline: [ADR-0015](docs/adr/0015-pstack-mode-baseline.md).

## Sources and license

- [pstack](https://github.com/cursor/plugins/tree/main/pstack) v0.15.51 (pinned `21fd23b108e61ccfbc99f48a07a3168dbec8e052`), Lauren Tan, MIT (host-agnostic adaptation of Mode, 21 Playbooks, 24 Principles, Worker contract, and empirical workflows; excludes the 3.3 MB `statechart` compiler subproject).
- [Matt Pocock Skills](https://github.com/mattpocock/skills), MIT; pinned source `4ae2317ddb22b046e26455e4f9c9b3aaaf62212d`.
- [superpowers](https://github.com/obra/superpowers), Jesse Vincent, MIT.
- [Ponytail](https://github.com/DietrichGebert/ponytail/tree/96608e078b2d5ea607c5c3b8b5a54d1c1fba6846) v5.3.3, DietrichGebert, MIT.
- PR visual guidance retains Dex Horthy / HumanLayer `show-me` credits.
- [Open Knowledge Format (OKF)](https://okf.md) v0.3 as an optional knowledge bundle reference.
- [Harness Engineering](https://openai.com/index/harness-engineering/) as a methodological reference, not MIT-licensed code.

See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and [LICENSE](LICENSE).
