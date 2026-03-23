# GSD Pattern Kit

## What This Is

This kit captures the operational pattern behind GSD (Get Stuff Done) — an AI agent orchestration system — as an abstract, reusable framework. It is designed for engineers building their own multi-agent AI systems who want battle-tested patterns for decomposing work, managing context windows, enforcing verification, and maintaining state across sessions. Whether you are orchestrating coding agents, research agents, writing agents, or any other LLM-powered workflow, the principles and patterns here transfer directly.

**This is NOT documentation for GSD. This is the transferable pattern extracted FROM GSD for building your own system.**

---

## Lineage

The GSD system exists in two generations:

- **v1**: A prompt framework using command-driven markdown prompts. Principles were enforced through prompt engineering — asking agents to follow rules.
- **v2**: A standalone TypeScript CLI with programmatic agent control. Principles are enforced through code — agents structurally cannot violate rules because their tool access is restricted at the API level.

The core principles from v1 transferred fully to v2. v2 added programmatic enforcement of what v1 could only request via prompts. **The pattern itself is generation-agnostic.** That is what this kit captures.

---

## Table of Contents

| # | Document | What It Covers |
|---|----------|----------------|
| 1 | [01-PRINCIPLES.md](./01-PRINCIPLES.md) | The 8 axioms — foundational engineering constraints that drive every design decision |
| 2 | [02-OPERATIONAL-PATTERN.md](./02-OPERATIONAL-PATTERN.md) | The machine — work hierarchy, execution pipeline, artifact system, state management |
| 3 | [03-AGENT-ARCHITECTURE.md](./03-AGENT-ARCHITECTURE.md) | The agents — taxonomy, tool restrictions, orchestration patterns, trust model |
| 4 | [04-PROMPT-ENGINEERING.md](./04-PROMPT-ENGINEERING.md) | The craft — 9 prompt engineering techniques with examples |
| 5 | [05-ERROR-PHILOSOPHY.md](./05-ERROR-PHILOSOPHY.md) | Failure modes — prevention, detection, and recovery patterns |
| 6 | [06-ADAPTATION-GUIDE.md](./06-ADAPTATION-GUIDE.md) | Make it yours — step-by-step guide to adapting this pattern to your domain |

### Templates

Ready-to-use markdown templates in the `templates/` subfolder:

| Template | Purpose |
|----------|---------|
| [STATE.md](./templates/STATE.md) | Dashboard showing current position in the work hierarchy |
| [ROADMAP.md](./templates/ROADMAP.md) | Milestone plan with slices, dependencies, and success criteria |
| [PLAN.md](./templates/PLAN.md) | Task decomposition with mechanically verifiable must-haves |
| [SUMMARY.md](./templates/SUMMARY.md) | What happened during execution — YAML frontmatter + narrative |
| [DECISIONS.md](./templates/DECISIONS.md) | Append-only decision register |
| [CONTEXT.md](./templates/CONTEXT.md) | User decisions on gray areas and agent discretion boundaries |
| [VERIFICATION-REPORT.md](./templates/VERIFICATION-REPORT.md) | Pass/fail report against must-haves |

---

## How to Use This Kit

### Step 1: Read the Principles

Start with [01-PRINCIPLES.md](./01-PRINCIPLES.md). These 8 axioms are the foundation. Every other document is a consequence of these principles. If a principle does not apply to your domain, the patterns derived from it will not either — and that is fine. Understand which principles matter for your system.

### Step 2: Read the Operational Pattern

[02-OPERATIONAL-PATTERN.md](./02-OPERATIONAL-PATTERN.md) describes the machine: how work is decomposed, how it flows through a pipeline, how state is tracked. This is the core loop. Read it alongside [03-AGENT-ARCHITECTURE.md](./03-AGENT-ARCHITECTURE.md) to understand who does what.

[04-PROMPT-ENGINEERING.md](./04-PROMPT-ENGINEERING.md) and [05-ERROR-PHILOSOPHY.md](./05-ERROR-PHILOSOPHY.md) are supporting documents — read them when you are ready to implement.

### Step 3: Adapt Using the Guide

[06-ADAPTATION-GUIDE.md](./06-ADAPTATION-GUIDE.md) walks you through building your own system step by step. It includes a Quick Start Checklist. Use the templates in `templates/` as starting points for your artifact system.

---

## Design Philosophy

This kit is opinionated. It reflects hard-won lessons from building and operating an AI agent orchestration system across two generations. The opinions are:

1. **Context windows are a physical constraint**, not a suggestion. Treat them like memory limits in systems programming.
2. **Verification must be structural**, not optional. If a verifier CAN fix what it finds, it WILL — and your trust architecture collapses.
3. **Files are the database**. In-memory state dies with the session. Disk state survives everything.
4. **Plans are prompts**. If a human has to translate your plan into something an agent can execute, you have added a failure point.
5. **Automation is the default**. Human interaction is the exception that must justify itself.

These opinions are stated as principles in the documents that follow. Disagree with them if you want — but understand them first.

---

## Quick Orientation

If you have 5 minutes, read the "Transferable Rule" from each principle in [01-PRINCIPLES.md](./01-PRINCIPLES.md). That gives you the core ideas in 8 sentences.

If you have 30 minutes, read [01-PRINCIPLES.md](./01-PRINCIPLES.md) and [02-OPERATIONAL-PATTERN.md](./02-OPERATIONAL-PATTERN.md) end to end. That gives you the full mental model.

If you have 2 hours, read everything and start filling out the [06-ADAPTATION-GUIDE.md](./06-ADAPTATION-GUIDE.md) checklist for your own system.

---

## What This Kit Does NOT Cover

- **Specific LLM APIs or SDKs** — The patterns work regardless of whether you use Claude, GPT, Gemini, or local models.
- **Specific programming languages** — Implement in TypeScript, Python, Rust, or shell scripts. The pattern is language-agnostic.
- **Specific domains** — Software development is the origin domain, but the patterns transfer to research, writing, data analysis, and any other domain where LLM agents do structured work.
- **UI/UX** — This is about the orchestration layer, not the interface layer.

---

## Source Files

The `sources/` directory contains the actual GSD implementation files that these principles were extracted from. It includes the v1 reference files (agent prompts, taxonomy) alongside the complete GSD v2 TypeScript application. See `sources/README.md` for a comprehensive navigation guide with a guided tour of the codebase.

Key source categories:
- **v1 Agent Definitions** (`sources/v1-agents/`, 11 files) — Rich, methodology-heavy prompts (256-1418 lines each) showing techniques in action
- **v1 Taxonomy** (`sources/v1-taxonomy.js`) — Structured data with the full agent/command/philosophy system
- **v2 Curated Excerpt** (`sources/v2-readme-excerpt.md`) — Key architectural sections from the v2 README
- **Full v2 Application** (`sources/gsd-2-next/`) — Complete GSD v2 TypeScript CLI: auto-mode state machine, dispatch prompts, templates, agents, SDK packages, and all TypeScript implementation code

Use the "Source References" tables at the bottom of each abstract document to trace concepts back to both the markdown artifacts AND the TypeScript source code that implements them.

---

## License and Attribution

This pattern kit was extracted from the GSD project. Use it however you want. Attribution is appreciated but not required. If you build something interesting with it, that is its own reward.
