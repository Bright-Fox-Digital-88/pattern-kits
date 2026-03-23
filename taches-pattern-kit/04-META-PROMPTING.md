# 04 — Meta-Prompting

Meta-prompting is Claude generating prompts for Claude. The main conversation handles requirements gathering and prompt design; subagents handle execution in pristine context windows. This is the pattern that enables complex, multi-step AI pipelines without context pollution — and it is unique to extension systems built on Claude Code.

---

## Analysis-Execution Separation

The core principle: separate analysis from execution by using different context windows.

### The Problem

Without separation, a single context window accumulates:
- Exploration and research context
- Requirements gathering conversation
- Implementation attempts
- Error messages and debugging
- Final output

By the time execution begins, the context window is 40-60% full of analysis artifacts that are no longer relevant. Quality degrades.

### The Solution

Split the work across context windows:

```
Main Context (Analysis)              Subagent Context (Execution)
┌──────────────────────┐            ┌──────────────────────┐
│ User describes need  │            │                      │
│ Claude asks questions│            │ Only the pristine    │
│ Claude generates     │──prompt──> │ specification        │
│ rigorous spec        │   file     │ lives here           │
│ Saves to .prompts/   │            │                      │
│                      │ <─output── │ Fresh context = peak │
│ Reviews output       │            │ quality execution    │
└──────────────────────┘            └──────────────────────┘
```

### Two Implementations

**Simple (two commands):**
- `/create-prompt` — Generates and saves a prompt to `.prompts/`
- `/run-prompt` — Reads saved prompt, spawns subagent, archives completed prompt

**Advanced (one skill):**
- `create-meta-prompts` — Adds dependency detection, chain execution, validation, SUMMARY.md generation, multiple execution modes

The skill is the evolved version of the two-command approach. It handles the full lifecycle.

---

## Prompt Architecture

### Prompt Structure

Every prompt follows a standard structure that makes it self-contained and executable:

```xml
<objective>
What this prompt should accomplish — specific and measurable.
</objective>

<context>
Background information, prior decisions, constraints.
References to other artifacts: @.prompts/001-research/findings.md
</context>

<requirements>
Specific requirements with enough detail that another Claude
instance could execute without clarifying questions.
</requirements>

<output>
Expected output format, file locations, structure.
</output>

<success_criteria>
How to verify the output is correct.
</success_criteria>
```

### The Specificity Test

The most important quality check for any prompt:

> Could a different Claude instance execute this prompt without asking clarifying questions?

If the answer is no, the prompt is not specific enough. Common failures:
- Vague objectives ("make it better")
- Missing context ("the user wants...")
- Ambiguous requirements ("appropriate structure")
- Undefined output location ("save the results")

### Prompt Types by Purpose

| Type | Purpose | Dependencies | Example |
|------|---------|-------------|---------|
| Research | Gather information, produce structured findings | Independent | "Research authentication patterns for mobile apps" |
| Plan | Create approach/strategy from research | Depends on research | "Create implementation plan from auth research" |
| Do | Execute implementation from plan | Depends on plan | "Implement auth module per plan" |
| Refine | Improve existing output | Depends on initial output | "Refine API documentation for clarity" |

---

## Prompt Chain Architecture

Complex work requires multiple prompts executed in sequence or parallel, with dependency awareness.

### Folder Structure

```
.prompts/
  001-auth-research/
    auth-research.md         # The prompt
    completed/               # Archived after execution
    SUMMARY.md               # Human-scannable summary
  002-auth-plan/
    auth-plan.md
    SUMMARY.md
  003-auth-implement/
    auth-implement.md
    SUMMARY.md
```

Numbering convention: `NNN-topic-purpose/`. The number provides ordering. The topic-purpose provides context.

### Dependency Detection

The system detects dependencies between prompts automatically:

**Explicit references:** Scan prompt content for `@.prompts/{number}-{topic}/` patterns. If prompt 002 references `@.prompts/001-research/findings.md`, it depends on 001.

**Inferred from purpose:** If no explicit references exist:
- Research prompts are independent (can run in parallel)
- Plan prompts depend on research prompts
- Do prompts depend on plan prompts
- Refine prompts depend on the initial output

**Cycle detection:** If A depends on B and B depends on A, error. Cycles are structural bugs.

### Execution Modes

| Mode | When | How |
|------|------|-----|
| Single | One prompt | Straightforward subagent execution |
| Sequential | Dependent prompts | Execute in dependency order, validate between steps |
| Parallel | Independent prompts | Spawn ALL Task agents in a SINGLE message |
| Mixed (DAG) | Some dependent, some independent | Layer execution: parallel within layers, sequential between |

**Critical for parallel execution:** All Task agents must be spawned in a single message to achieve true parallelism. Spawning them in separate messages results in sequential execution.

### DAG Execution Example

```
Layer 0 (independent):
  [001-research-auth] [002-research-payments] [003-research-notifications]
       │                      │                       │
       v                      v                       v
Layer 1 (depends on layer 0):
  [004-plan-auth]      [005-plan-payments]
       │                      │
       v                      v
Layer 2 (depends on layer 1):
  [006-implement-backend]
```

Layer 0 prompts run in parallel. Layer 1 waits for layer 0 to complete, then runs in parallel. Layer 2 waits for layer 1.

---

## SUMMARY.md Convention

Every prompt execution produces a SUMMARY.md for human scanning. This is the bridge between automated execution and human oversight.

### Required Sections

| Section | Purpose | Example |
|---------|---------|---------|
| One-liner | Substantive description (NOT generic) | "Identified JWT + refresh token pattern for mobile auth" |
| Key Findings | Actionable takeaways | "React Native supports native biometric auth via expo-local-authentication" |
| Decisions Needed | What requires user input | "Choose between Firebase Auth and custom JWT implementation" |
| Blockers | External impediments | "Need API key for the payments provider to test integration" |
| Next Step | Concrete forward action | "Create implementation plan using auth-research findings" |

### Machine-Readable Metadata

For Research and Plan outputs, include structured metadata:

```xml
<confidence>
High confidence in auth patterns. Medium confidence in payment integration timeline.
</confidence>

<dependencies>
- API documentation for the payments provider
- Decision on auth provider (Firebase vs custom)
</dependencies>

<open_questions>
- What is the expected concurrent user count?
- Are there regulatory requirements (GDPR, CCPA)?
</open_questions>

<assumptions>
- Mobile-first, web secondary
- Single-region deployment initially
</assumptions>
```

### Validation Rules

Before declaring a prompt execution complete:
- [ ] Output file exists
- [ ] Output file is non-empty (> 100 characters)
- [ ] Required metadata present (for research/plan types)
- [ ] SUMMARY.md exists
- [ ] SUMMARY.md one-liner is substantive (not "Research completed" or "Task done")

---

## Incremental Writing Pattern

Long outputs risk token limit failures. The incremental writing pattern prevents this.

### The Problem

If Claude generates a 5,000-token document in one shot and hits a token limit at token 4,500, all work is lost.

### The Solution

Write incrementally — section by section — to disk:

```
Step 1: Write the document header and first section to file
Step 2: Append the second section to file
Step 3: Append the third section to file
...
Step N: Append final section and verify completeness
```

Each section is saved as it is completed. If execution is interrupted, partial work is preserved on disk.

### When to Apply

- Documents expected to exceed 3,000 tokens
- Multi-section outputs with independent sections
- Any output where partial completion has value

---

## Claude-to-Claude Communication

When one Claude instance generates output for another Claude instance (rather than for a human), the communication format matters.

### XML-Structured Output

Use XML tags for inter-Claude artifacts. Claude parses XML tags with higher reliability than markdown sections:

```xml
<research_findings>
  <finding category="authentication">
    <summary>JWT with refresh tokens is the standard pattern for mobile apps</summary>
    <evidence>
      - Used by 8 of 10 surveyed apps
      - Recommended by OWASP Mobile Security Guide
    </evidence>
    <recommendation>Implement JWT with 15-min access tokens, 30-day refresh tokens</recommendation>
  </finding>
</research_findings>

<claude_context>
  <application>
    - when_to_use: Mobile apps requiring persistent authentication
    - prerequisites: HTTPS, secure token storage
  </application>
  <technical>
    - libraries: jsonwebtoken, express-jwt
    - gotchas: Refresh token rotation is critical for security
  </technical>
</claude_context>
```

The `<claude_context>` pattern embeds structured metadata within research output that subsequent prompts can parse directly.

### The Handoff Contract

When prompt A produces output consumed by prompt B:
1. Prompt A's output format must match prompt B's expected input format
2. Prompt A includes `<claude_context>` with machine-parseable takeaways
3. Prompt B references prompt A's output via `@.prompts/{number}-{topic}/output.md`
4. Both prompts use the same taxonomy (terms, categories, structure)

---

## Pipeline Lifecycle

The full meta-prompting lifecycle for a complex task:

```
1. User describes the goal in natural language
2. /create-meta-prompt (or /create-prompt for simple cases)
   a. Intake gate: gather requirements
   b. Adaptive analysis: infer purpose, scope, dependencies
   c. Decision gate: confirm before proceeding
   d. Generate prompt(s) with dependencies
   e. Save to .prompts/ directory
3. /run-prompt (or automated execution)
   a. Read prompt from .prompts/
   b. Detect execution mode (single/sequential/parallel/DAG)
   c. Spawn subagent(s) with fresh context
   d. Validate output after execution
   e. Generate SUMMARY.md
   f. Archive completed prompt to completed/ subdirectory
4. User reviews SUMMARY.md
5. Repeat for dependent prompts
```

### The Fresh Context Advantage

Why this pipeline produces better output than doing everything in one conversation:

| Single Conversation | Meta-Prompting Pipeline |
|--------------------|------------------------|
| Context fills with exploration | Fresh context per execution |
| Instructions degrade as context grows | Instructions at peak clarity |
| Error recovery pollutes context | Errors isolated to subagent |
| User sees all intermediate steps | User sees only summaries |
| One failure can derail everything | Failures are contained |

---

## Source References

> The following files in `sources/taches-cc-resources/` contain the concrete implementations of concepts discussed above.

| Concept | Source File | What to Look For |
|---------|-------------|-----------------|
| Analysis-execution separation | `sources/taches-cc-resources/docs/meta-prompting.md` | Core philosophy and rationale |
| Create prompt command | `sources/taches-cc-resources/commands/create-prompt.md` | Prompt generation with intake gate |
| Run prompt command | `sources/taches-cc-resources/commands/run-prompt.md` | Subagent execution with archiving |
| Full meta-prompting skill | `sources/taches-cc-resources/skills/create-meta-prompts/SKILL.md` | Complete pipeline with dependency detection |
| Dependency detection | `sources/taches-cc-resources/skills/create-meta-prompts/SKILL.md` | `dependency_detection` and `chain_detection` sections |
| Prompt chain execution | `sources/taches-cc-resources/skills/create-meta-prompts/SKILL.md` | `step_3_execute` with execution modes |
| Research patterns | `sources/taches-cc-resources/skills/create-meta-prompts/references/research-patterns.md` | Research prompt structure |
| Plan patterns | `sources/taches-cc-resources/skills/create-meta-prompts/references/plan-patterns.md` | Plan prompt structure |
| Do patterns | `sources/taches-cc-resources/skills/create-meta-prompts/references/do-patterns.md` | Execution prompt structure |
| Intelligence rules | `sources/taches-cc-resources/skills/create-meta-prompts/references/intelligence-rules.md` | Quality rules for prompt generation |
| Summary template | `sources/taches-cc-resources/skills/create-meta-prompts/references/summary-template.md` | SUMMARY.md structure |
| Research commands | `sources/taches-cc-resources/commands/research/deep-dive.md` | Research with claude_context output |
| Metadata guidelines | `sources/taches-cc-resources/skills/create-meta-prompts/references/metadata-guidelines.md` | Confidence and dependency metadata |
| Question bank | `sources/taches-cc-resources/skills/create-meta-prompts/references/question-bank.md` | Contextual question generation |
| Research pitfalls | `sources/taches-cc-resources/skills/create-meta-prompts/references/research-pitfalls.md` | Common research prompt failures |
