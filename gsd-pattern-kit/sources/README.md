# GSD Pattern Kit — Source Files

> This directory contains the concrete GSD implementations that the abstract documents in the parent directory were extracted from. The v1 agent prompts show the prompt engineering techniques. The full v2 application shows the programmatic implementation.

## Directory Structure

```
sources/
  README.md              <- you are here
  v2-readme-excerpt.md   <- curated excerpt of key v2 README sections
  v1-taxonomy.js         <- structured v1 data: agents, commands, philosophy, mastery levels
  v1-agents/             <- 11 original agent prompt files (rich methodology)
  gsd-2-next/            <- full GSD v2 TypeScript application
```

## Mapping: Abstract Docs -> Source Files

| Abstract Document | v1 Sources | v2 Sources (in gsd-2-next/) |
|---|---|---|
| 01-PRINCIPLES.md | `v1-taxonomy.js` (philosophy section), `v1-agents/*.md` (evidence in prompts) | `VISION.md`, `.../context-budget.ts`, `.../auto-loop.ts`, `.../verification-gate.ts`, `.../state.ts`, `.../git-service.ts` |
| 02-OPERATIONAL-PATTERN.md | `v1-taxonomy.js` (orchestration patterns) | `src/resources/GSD-WORKFLOW.md`, `.../auto-loop.ts`, `.../state.ts`, `.../auto-dispatch.ts`, `.../git-service.ts`, `.../crash-recovery.ts`, `src/resources/extensions/gsd/templates/*.md` |
| 03-AGENT-ARCHITECTURE.md | `v1-agents/*.md` (11 detailed agents), `v1-taxonomy.js` | `src/resources/agents/*.md` (5 v2 agents), `.../auto-dispatch.ts`, `.../parallel-orchestrator.ts`, `.../model-router.ts`, `.../complexity-classifier.ts`, `.../skill-discovery.ts` |
| 04-PROMPT-ENGINEERING.md | `v1-agents/*.md` (techniques embedded in prompts) | `src/resources/extensions/gsd/prompts/*.md` (27 dispatch prompts), `.../auto-dispatch.ts`, `.../context-budget.ts`, `.../complexity-classifier.ts` |
| 05-ERROR-PHILOSOPHY.md | `v1-agents/gsd-verifier.md`, `v1-agents/gsd-plan-checker.md`, `v1-taxonomy.js` | `.../crash-recovery.ts`, `.../auto-recovery.ts`, `.../auto-supervisor.ts`, `.../auto-verification.ts`, `.../verification-gate.ts`, `.../auto-budget.ts` |
| 06-ADAPTATION-GUIDE.md | All v1 sources (the guide synthesizes everything) | `gsd-2-next/` (the complete working example), `src/resource-loader.ts`, `src/headless.ts` |

## Guided Tour of gsd-2-next/

### Entry Points
| File | Purpose |
|------|---------|
| `gsd-2-next/src/cli.ts` | CLI entry point — wires SDK managers, loads extensions, starts interactive mode |
| `gsd-2-next/src/headless.ts` | Headless orchestrator — spawns RPC child, auto-responds, detects completion |
| `gsd-2-next/src/loader.ts` | Sets env vars, dynamic-imports cli.ts (two-file loader pattern) |
| `gsd-2-next/src/resource-loader.ts` | Syncs bundled extensions + agents to ~/.gsd/agent/ |

### The Operational Playbook
| File | Purpose |
|------|---------|
| `gsd-2-next/src/resources/GSD-WORKFLOW.md` | Complete manual bootstrap protocol — how to operate the methodology with files on disk |
| `gsd-2-next/VISION.md` | Design principles and contribution philosophy |
| `gsd-2-next/README.md` | Full feature documentation (see v2-readme-excerpt.md for curated version) |

### Auto-Mode (The State Machine)
| File | Purpose |
|------|---------|
| `gsd-2-next/src/resources/extensions/gsd/auto.ts` | Auto-mode entry point |
| `gsd-2-next/src/resources/extensions/gsd/auto-loop.ts` | Main execution loop — reads disk state, dispatches units |
| `gsd-2-next/src/resources/extensions/gsd/auto-dispatch.ts` | Dispatch logic — constructs prompts with pre-loaded context |
| `gsd-2-next/src/resources/extensions/gsd/auto-supervisor.ts` | Timeout supervision — soft/idle/hard timeouts |
| `gsd-2-next/src/resources/extensions/gsd/auto-recovery.ts` | Crash recovery — lock files, session forensics |
| `gsd-2-next/src/resources/extensions/gsd/auto-verification.ts` | Verification enforcement with auto-fix retries |
| `gsd-2-next/src/resources/extensions/gsd/auto-budget.ts` | Budget ceiling and cost tracking |
| `gsd-2-next/src/resources/extensions/gsd/auto-worktree.ts` | Git worktree isolation per milestone |

### State & Files
| File | Purpose |
|------|---------|
| `gsd-2-next/src/resources/extensions/gsd/state.ts` | State machine — reads/writes STATE.md |
| `gsd-2-next/src/resources/extensions/gsd/files.ts` | File I/O for all GSD artifacts |
| `gsd-2-next/src/resources/extensions/gsd/crash-recovery.ts` | Crash recovery logic |
| `gsd-2-next/src/resources/extensions/gsd/metrics.ts` | Token/cost metrics tracking |

### Intelligence & Routing
| File | Purpose |
|------|---------|
| `gsd-2-next/src/resources/extensions/gsd/complexity-classifier.ts` | Classifies tasks as simple/standard/complex |
| `gsd-2-next/src/resources/extensions/gsd/model-router.ts` | Routes tasks to appropriate models |
| `gsd-2-next/src/resources/extensions/gsd/context-budget.ts` | Context window budget management |
| `gsd-2-next/src/resources/extensions/gsd/skill-discovery.ts` | Auto-detects relevant skills |

### Git & Verification
| File | Purpose |
|------|---------|
| `gsd-2-next/src/resources/extensions/gsd/git-service.ts` | Git operations — branch, commit, merge |
| `gsd-2-next/src/resources/extensions/gsd/verification-gate.ts` | Verification enforcement gate |
| `gsd-2-next/src/resources/extensions/gsd/parallel-orchestrator.ts` | Multi-worker parallel execution |
| `gsd-2-next/src/worktree-cli.ts` | Worktree command implementation |

### Prompts & Templates (What the LLM Sees)
| Directory | Contents |
|-----------|----------|
| `gsd-2-next/src/resources/extensions/gsd/prompts/` | 27 dispatch prompts — what gets injected into fresh context windows |
| `gsd-2-next/src/resources/extensions/gsd/templates/` | 18 artifact templates — format definitions for all GSD documents |
| `gsd-2-next/src/resources/agents/` | 5 v2 agent definitions (scout, researcher, worker, js-pro, ts-pro) |

### SDK Packages
| Package | Purpose |
|---------|---------|
| `gsd-2-next/packages/pi-agent-core/` | Agent orchestration core |
| `gsd-2-next/packages/pi-ai/` | LLM provider integrations |
| `gsd-2-next/packages/pi-tui/` | Terminal UI components |
| `gsd-2-next/packages/pi-coding-agent/` | The coding agent implementation |

## Key Files for Each Principle

Quick-reference: which source files best demonstrate each of the 8 principles.

| Principle | Best Source Files |
|-----------|-----------------|
| Context Window as Central Constraint | `v1-agents/gsd-planner.md` (quality curve), `gsd-2-next/.../context-budget.ts` (enforcement), `gsd-2-next/.../auto-loop.ts` (fresh sessions) |
| Adversarial Trust Architecture | `v1-agents/gsd-verifier.md` (distrust), `v1-agents/gsd-plan-checker.md` (QA gate), `gsd-2-next/.../verification-gate.ts` (enforcement) |
| Goal-Backward Methodology | `v1-agents/gsd-roadmapper.md` (success criteria), `v1-agents/gsd-planner.md` (must-haves), `gsd-2-next/.../auto-verification.ts` |
| File System as Database | `gsd-2-next/.../state.ts`, `gsd-2-next/.../files.ts`, `gsd-2-next/src/resources/GSD-WORKFLOW.md` (file locations) |
| Automation-First | `gsd-2-next/.../auto-loop.ts`, `gsd-2-next/.../auto.ts`, `v1-taxonomy.js` (checkpoint distribution) |
| Plans as Prompts | `v1-agents/gsd-planner.md`, `gsd-2-next/.../auto-dispatch.ts` (context pre-loading), `gsd-2-next/.../prompts/execute-task.md` |
| Anti-Enterprise | `v1-agents/gsd-roadmapper.md`, `gsd-2-next/VISION.md`, `gsd-2-next/.../complexity-classifier.ts` (right-sizing) |
| Deterministic Reliability Boundary | `gsd-2-next/.../state.ts` (deterministic), `gsd-2-next/.../git-service.ts` (deterministic), `gsd-2-next/.../auto-dispatch.ts` (LLM judgment) |

## v1 Agent Files — Why They Matter

The 11 v1 agent files in `v1-agents/` are the richest source for understanding prompt engineering techniques. They are large (256-1418 lines each), methodology-heavy prompts that teach the LLM HOW to think. The v2 application replaced most of this with programmatic control, but the prompt techniques remain transferable.

| File | Lines | Key Technique |
|------|-------|---------------|
| gsd-planner.md | 1418 | Quality degradation curve, plans-as-prompts, wave assignment |
| gsd-debugger.md | 1203 | Cognitive bias inoculation, methodology as education |
| gsd-project-researcher.md | 865 | Anti-features, three-mode research |
| gsd-executor.md | 823 | Deviation rules, checkpoint gates |
| gsd-plan-checker.md | 812 | 8 verification dimensions, goal-backward analysis |
| gsd-verifier.md | 778 | "Do NOT trust SUMMARY.md", 3-level artifact check |
| gsd-codebase-mapper.md | 761 | Motivation engineering, write-to-disk pattern |
| gsd-phase-researcher.md | 669 | Epistemological framing, confidence tiers |
| gsd-roadmapper.md | 605 | Coverage validation, requirement mapping |
| gsd-integration-checker.md | 423 | Read-only agent, bidirectional wiring checks |
| gsd-research-synthesizer.md | 256 | Fan-in aggregation |
