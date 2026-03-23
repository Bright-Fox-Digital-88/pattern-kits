# TACHES Pattern Kit

## What This Is

This kit captures the operational patterns behind TACHES Claude Code Resources — a production plugin system providing 27 slash commands, 9 skills, and 3 auditor agents — as an abstract, reusable framework for building Claude Code extensions. It is designed for engineers building their own skills, slash commands, subagents, hooks, meta-prompting pipelines, and quality loops. Whether you are extending Claude Code for software development, research, writing, or any other domain, the patterns here transfer directly.

**This is NOT documentation for TACHES. This is the transferable pattern extracted FROM TACHES for building your own Claude Code extensions.**

---

## Lineage

The TACHES system is built on a philosophy of "assume everything is possible." It began as a collection of slash commands and evolved into a full extension architecture with three layers (commands, skills, agents), a meta-prompting pipeline, and a self-healing quality system. The name reflects its French roots — "taches" meaning tasks — and the system's focus on getting things done with minimal ceremony.

TACHES shares DNA with the GSD (Get Stuff Done) pattern: plans as prompts, files as state, context as constraint. Where GSD enforces these principles through code (a TypeScript CLI), TACHES enforces them through prompt engineering — every pattern here is pure markdown, YAML, and XML consumed directly by Claude Code. The principles are implementation-agnostic; the enforcement mechanism differs.

---

## Table of Contents

| # | Document | What It Covers |
|---|----------|----------------|
| 1 | [01-PRINCIPLES.md](./01-PRINCIPLES.md) | The 8 axioms — foundational constraints for Claude Code extension design |
| 2 | [02-EXTENSION-ARCHITECTURE.md](./02-EXTENSION-ARCHITECTURE.md) | The system — plugin structure, extension triad, command design, composition |
| 3 | [03-SKILL-DESIGN.md](./03-SKILL-DESIGN.md) | The engine — router pattern, progressive disclosure, automated workflows |
| 4 | [04-META-PROMPTING.md](./04-META-PROMPTING.md) | The pipeline — analysis-execution separation, prompt chains, Claude-to-Claude delegation |
| 5 | [05-QUALITY-SYSTEM.md](./05-QUALITY-SYSTEM.md) | The loop — create-audit-heal lifecycle, auditor agents, self-healing |
| 6 | [06-CONTEXT-MANAGEMENT.md](./06-CONTEXT-MANAGEMENT.md) | The constraint — handoffs, auto-handoff, fresh contexts, scope control |
| 7 | [07-ADAPTATION-GUIDE.md](./07-ADAPTATION-GUIDE.md) | Make it yours — step-by-step guide to building your own extension system |

### Templates

Ready-to-use templates in the `templates/` subfolder:

| Template | Purpose |
|----------|---------|
| [SKILL.md](./templates/SKILL.md) | Router skill with progressive disclosure, context scan, routing |
| [COMMAND.md](./templates/COMMAND.md) | Slash command with YAML frontmatter and argument handling |
| [AGENT.md](./templates/AGENT.md) | Auditor subagent with read-only tools and evaluation areas |
| [WORKFLOW.md](./templates/WORKFLOW.md) | Workflow file for a skill's workflows/ subdirectory |
| [SUMMARY.md](./templates/SUMMARY.md) | Execution summary with one-liner, findings, next steps |
| [WHATS-NEXT.md](./templates/WHATS-NEXT.md) | Context handoff document for session continuity |

---

## How to Use This Kit

### Step 1: Read the Principles

Start with [01-PRINCIPLES.md](./01-PRINCIPLES.md). These 8 axioms are the foundation. Every other document is a consequence of these principles. If a principle does not apply to your domain, the patterns derived from it will not either — and that is fine. Understand which principles matter for your extension system.

### Step 2: Read the Extension Architecture

[02-EXTENSION-ARCHITECTURE.md](./02-EXTENSION-ARCHITECTURE.md) describes the system: how commands, skills, and agents compose into an extension architecture. Read it alongside [03-SKILL-DESIGN.md](./03-SKILL-DESIGN.md) to understand skill internals — skills are where the real logic lives.

[04-META-PROMPTING.md](./04-META-PROMPTING.md), [05-QUALITY-SYSTEM.md](./05-QUALITY-SYSTEM.md), and [06-CONTEXT-MANAGEMENT.md](./06-CONTEXT-MANAGEMENT.md) are supporting documents — read them when you are ready to implement specific capabilities.

### Step 3: Adapt Using the Guide

[07-ADAPTATION-GUIDE.md](./07-ADAPTATION-GUIDE.md) walks you through building your own extension system step by step. It includes a Quick Start Checklist. Use the templates in `templates/` as starting points for your artifacts.

---

## Design Philosophy

This kit is opinionated. It reflects lessons from building and operating a production Claude Code extension system. The opinions are:

1. **Skills are the primary extension mechanism**, not commands. Commands are invocation wrappers; skills contain the intelligence.
2. **XML structure over markdown headings** for LLM-consumed files. Semantic tags parse more reliably than formatting conventions.
3. **Progressive disclosure is non-negotiable.** Loading everything into context at once destroys quality. Layer content by frequency of need.
4. **Quality requires structural enforcement.** Auditors that can fix what they find will fix instead of find. Remove write access.
5. **Plans are prompts.** If a human has to translate your plan into something an agent can execute, you have added a failure point.
6. **Automation is the default.** Human interaction is the exception that must justify itself.

These opinions are stated as principles in the documents that follow. Disagree with them if you want — but understand them first.

---

## Quick Orientation

If you have 5 minutes, read the "Transferable Rule" from each principle in [01-PRINCIPLES.md](./01-PRINCIPLES.md). That gives you the core ideas in 8 sentences.

If you have 30 minutes, read [01-PRINCIPLES.md](./01-PRINCIPLES.md) and [02-EXTENSION-ARCHITECTURE.md](./02-EXTENSION-ARCHITECTURE.md) end to end. That gives you the full mental model.

If you have 2 hours, read everything and start filling out the [07-ADAPTATION-GUIDE.md](./07-ADAPTATION-GUIDE.md) checklist for your own system.

---

## What This Kit Does NOT Cover

- **Specific LLM providers** — The patterns work with Claude Code specifically, but the architectural ideas transfer to any LLM extension system.
- **Specific programming domains** — Software development is the origin domain, but the patterns transfer to research, writing, data analysis, and any domain where Claude Code does structured work.
- **Runtime implementation** — This is about prompt engineering and file architecture, not TypeScript or Python code.
- **UI/UX** — This is about the extension layer, not the interface layer.

---

## Source Files

The `sources/` directory contains the complete TACHES Claude Code Resources implementation that these patterns were extracted from. See `sources/README.md` for a comprehensive navigation guide with file inventory and guided tour.

Key source categories:
- **Plugin Config** (`.claude-plugin/`, 2 files) — Plugin manifest and marketplace registration
- **Commands** (`commands/`, 27 files) — Slash commands across 4 categories: create, audit, consider, research
- **Skills** (`skills/`, 9 skill directories) — Autonomous workflow engines with progressive disclosure
- **Agents** (`agents/`, 3 files) — Read-only auditor subagents for quality enforcement
- **Docs** (`docs/`, 3 files) — System documentation for meta-prompting, context handoff, and todos

Use the "Source References" tables at the bottom of each abstract document to trace concepts back to the implementation files.

---

## License and Attribution

This pattern kit was extracted from the TACHES Claude Code Resources project. Use it however you want. Attribution is appreciated but not required. If you build something interesting with it, that is its own reward.
