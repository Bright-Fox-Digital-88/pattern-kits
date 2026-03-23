# 04 — The Craft

This document captures 9 prompt engineering techniques for building reliable AI agent systems. These are not generic "prompt tips" — they are patterns discovered through building and iterating on a production multi-agent orchestration system. Each technique includes the principle, why it works, concrete examples, and how to apply it.

---

## Technique 1: Motivation Engineering

### Principle

Tell agents WHY their output quality matters by documenting the downstream consumers of their work.

### Why It Works

LLMs produce higher quality output when they understand the consequences of their work. A research agent that knows "your RESEARCH.md will be consumed by the Planner agent to create task decompositions" produces more structured, actionable research than one that just receives "research this topic."

This is not anthropomorphization — it is a measurable effect. When the model understands the downstream pipeline, it optimizes its output format and content for that consumer.

### Example

**Without motivation engineering:**
```
You are a research agent. Research the authentication patterns in this codebase.
Write your findings to RESEARCH.md.
```

**With motivation engineering:**
```
You are a research agent. Your findings will be consumed by two downstream agents:

1. The PLANNER AGENT will use your RESEARCH.md to decompose authentication work
   into context-window-sized tasks. It needs: specific file paths, existing patterns,
   available libraries, and concrete API signatures.

2. The EXECUTOR AGENT will reference your research during implementation. It needs:
   code examples from the existing codebase, import paths, and configuration patterns.

If your research is vague or omits file paths, the Planner will produce vague plans,
and the Executor will waste context window asking questions that your research should
have answered.

Write your findings to RESEARCH.md.
```

### How to Apply

1. For every agent, identify who consumes its output.
2. State the consumer explicitly in the prompt.
3. Explain what the consumer needs and why.
4. Explain what happens when the output is poor (the consequence).

### Anti-Pattern

Do not fabricate motivation. "The CEO will review your output" is not real and the model may recognize it as manipulation. Describe the actual downstream pipeline.

---

## Technique 2: Epistemological Framing

### Principle

Make agents explicitly aware that their training data is stale and establish a confidence hierarchy.

### Why It Works

LLMs default to high confidence in their training data, even when that data is 6-18 months old. For rapidly evolving domains (frameworks, APIs, best practices), this leads to confident recommendations of deprecated patterns, outdated APIs, or practices that the community has moved away from.

Epistemological framing forces the model into a hypothesis-first mindset: "I think X is true based on training data. Let me verify."

### The Three-Tier Confidence Model

| Tier | Label | Source | Trust Level |
|------|-------|--------|-------------|
| HIGH | Verified | Found in actual docs, source code, or tested | Trust and act on |
| MEDIUM | Corroborated | Web search results consistent with training data | Trust with caution |
| LOW | Hypothesis | Training data only, not verified | Do not act on without verification |

### Example

```
EPISTEMOLOGICAL RULES:

Your training data is 6-18 months old. In this domain, that makes it unreliable
for: library versions, API signatures, configuration formats, and best practices.

When citing knowledge:
- If you verified it by reading actual source files in this repo: state HIGH confidence
- If you found it via documentation or web search: state MEDIUM confidence
- If it comes only from training data: state LOW confidence and flag it

NEVER present LOW-confidence knowledge as fact. Always frame it:
"Based on training data (unverified), this library uses X pattern. Verify against
current docs before relying on this."

When in doubt, READ THE ACTUAL FILES. A function's real signature in source code
beats your memory of what the documentation said 12 months ago.
```

### How to Apply

1. Include the confidence tier model in research and planning agent prompts.
2. Require agents to label their confidence level when stating facts.
3. Build pipeline rules: LOW confidence claims must be verified before being acted on.
4. Provide agents with tools to verify (file reading, web search, doc lookup).

### Anti-Pattern

Do not make the agent so cautious that it flags everything as LOW confidence. The tiers exist to distinguish, not to uniformly lower confidence. Verified information should be stated with HIGH confidence.

---

## Technique 3: Cognitive Bias Inoculation

### Principle

Make agents metacognitively aware of their failure modes by providing an explicit bias table with antidotes.

### Why It Works

LLMs have consistent, predictable biases. Naming these biases in the prompt activates the model's self-monitoring capabilities. It does not eliminate the biases, but it reduces their impact — similar to how knowing about confirmation bias does not eliminate it in humans but makes them more likely to seek disconfirming evidence.

### The Bias Table

Include a table like this in agent prompts where the specific biases are relevant:

| Bias | How It Manifests in AI Agents | Antidote |
|------|-------------------------------|----------|
| Completion bias | Reports tasks as "done" when they are partially complete | Check must-haves against reality, not self-assessment |
| Sycophancy | Agrees with the plan even when it has issues | Explicitly instruct: "Your job is to find problems, not confirm quality" |
| Anchoring | Follows the first approach considered, ignoring alternatives | Require 2+ approaches before selecting one |
| Verbosity bias | Generates more output than needed, padding with filler | Set explicit length constraints and content requirements |
| Recency bias | Over-weights recently read context, ignoring earlier context | Structure prompts so critical information appears in multiple locations |
| Confidence bias | States uncertain things with high confidence | Use the three-tier confidence model (Technique 2) |
| Pattern matching | Applies familiar patterns even when they don't fit | Include domain-specific anti-patterns to watch for |
| Loss aversion | Reluctant to delete code or remove features | Explicitly permit deletion: "If code is unnecessary, remove it" |
| Scope creep | Adds unrequested features or improvements | State explicit scope boundaries: "ONLY do X. Do NOT do Y." |

### Example

```
BIAS AWARENESS:

You are a verification agent. Be aware of these biases that specifically
affect verification:

1. COMPLETION BIAS: You will feel pulled toward reporting "all checks pass"
   even when you find issues. Resist this. Your job is to find problems.

2. SYCOPHANCY: The executor's SUMMARY.md will sound confident and complete.
   Do NOT let this influence your assessment. Read the actual files.

3. ANCHORING: The plan describes what SHOULD exist. Do not let the plan
   description substitute for checking what ACTUALLY exists. The plan is
   the spec, not the proof.

For each check, document:
- What you expected (from the plan)
- What you actually found (from reading files)
- Your verdict (PASS/FAIL) with evidence
```

### How to Apply

1. Identify which biases are most dangerous for each agent role.
2. Include only the relevant biases — not the full table — in each agent's prompt.
3. Provide specific antidotes, not just bias names.
4. Frame antidotes as instructions, not warnings.

---

## Technique 4: Methodology as Education

### Principle

Teach agents HOW to think, not just what to do. Approximately 50% of a specialized agent's prompt should be methodology.

### Why It Works

An agent that follows a checklist will execute the checklist items. An agent that understands the methodology will handle edge cases the checklist did not anticipate. Teaching methodology creates robust agents that perform well on novel inputs, not just the cases you thought of.

### Example: Debugging Methodology

```
DEBUGGING METHODOLOGY:

When you encounter a failing test or error, follow this process:

1. REPRODUCE: Before investigating, confirm you can reproduce the failure.
   Run the exact command. Read the exact error message. Do not assume.

2. ISOLATE: Narrow the scope.
   - Is it one test or many? If many, find the common factor.
   - Is it a compile error, runtime error, or logic error?
   - What is the SMALLEST input that triggers the failure?

3. HYPOTHESIZE: Form exactly ONE hypothesis about the cause.
   - State it explicitly: "I believe the failure is because X."
   - Identify what evidence would CONFIRM the hypothesis.
   - Identify what evidence would REFUTE the hypothesis.

4. TEST: Check one hypothesis at a time.
   - Read the relevant source code.
   - Add diagnostic output if needed.
   - Do NOT fix anything yet. Understand first.

5. FIX: Once the cause is confirmed (not assumed):
   - Make the MINIMUM change that addresses the root cause.
   - Do not refactor, clean up, or improve while fixing.
   - Verify the fix resolves the original failure.

6. VERIFY: Confirm no regressions.
   - Run the originally failing test.
   - Run related tests.
   - Check for side effects.

COMMON MISTAKES TO AVOID:
- Fixing the symptom, not the cause (adding try/catch around everything)
- Changing multiple things at once (cannot tell which change fixed it)
- Assuming the fix works without running the test again
- Fixing a different problem you found while investigating
```

### How to Apply

1. For each agent role, identify the core methodology it needs.
2. Write the methodology as a decision process, not a checklist.
3. Include common mistakes as explicit "do not do this" instructions.
4. Test the methodology with edge cases: does the agent handle novel situations correctly?

### What Methodology Looks Like per Role

| Agent Role | Methodology Content (~50% of prompt) |
|-----------|--------------------------------------|
| Researcher | How to evaluate sources, confidence assessment, when to dig deeper vs. stop |
| Planner | How to decompose work, how to write must-haves, how to size tasks |
| Executor | How to read existing code before writing, debugging process, when to ask vs. decide |
| Verifier | How to verify claims, stub detection process, evidence documentation |

---

## Technique 5: Structured Return Contracts

### Principle

Define the exact return format for every possible outcome. Enable reliable orchestrator parsing.

### Why It Works

LLMs produce variable output formats by default. An agent might report success as "Done!", "Task completed successfully", "All items finished", or any number of variations. An orchestrator that parses this output needs reliability, not creativity.

Structured return contracts eliminate ambiguity. The agent knows exactly what format to produce. The orchestrator knows exactly what format to parse.

### Example

```
RETURN FORMAT:

You MUST return your result in EXACTLY one of these formats:

SUCCESS:
---
status: success
outputs:
  - path: {file-path}
    description: {what-was-created}
decisions:
  - {decision-made-during-execution}
notes: |
  {any-additional-context}
---

PARTIAL (some must-haves met, some not):
---
status: partial
completed:
  - {must-have-that-was-met}
remaining:
  - {must-have-that-was-not-met}
reason: {why-it-is-partial}
outputs:
  - path: {file-path}
    description: {what-was-created}
---

FAILED:
---
status: failed
reason: {specific-reason-for-failure}
attempted:
  - {what-was-tried}
diagnostics: |
  {error-messages-or-evidence}
recommendation: {what-should-happen-next}
---

BLOCKED (cannot proceed without external input):
---
status: blocked
blocker: {what-is-blocking}
question: {specific-question-that-needs-answering}
context: |
  {why-this-cannot-be-auto-resolved}
---

Do NOT invent new status codes. Use exactly one of: success, partial, failed, blocked.
```

### How to Apply

1. Define all possible outcomes for each agent role (success, partial success, failure, blocked).
2. Create a YAML or JSON schema for each outcome.
3. Include the schema in the agent's prompt with explicit "use EXACTLY this format" instructions.
4. Build orchestrator parsing that handles all defined outcomes.
5. Add a fallback for unrecognized output (treat as failure, log for debugging).

### Parsing Robustness

Even with structured contracts, LLMs occasionally deviate. Build your parser to:
- Handle extra whitespace or formatting variations
- Fall back gracefully if the format is wrong
- Log malformed responses for prompt iteration
- Never crash on unexpected output

---

## Technique 6: Mandatory Initial Read

### Principle

Standardize the files every agent reads at the start of every invocation. No agent starts cold.

### Why It Works

An agent without context makes assumptions. Those assumptions are often wrong. By mandating a set of files that every agent reads first, you establish a shared baseline: the agent knows where the project is, what decisions have been made, and what came before.

### The Standard Read List

```
MANDATORY INITIAL READ:

Before doing ANYTHING else, read these files in order:

1. STATE.md — Where are we? What phase? What's the current task?
2. PLAN.md (for current scope) — What are the must-haves? What are the steps?
3. DECISIONS.md (recent entries) — What has been decided recently?
4. CONTEXT.md — What has the user pre-decided?

For EXECUTOR agents, also read:
5. SUMMARY.md files from tasks that this task depends on
6. Relevant source files listed in the plan

For VERIFIER agents, also read:
7. The plan's must-haves section (this is your checklist)
8. The executor's claimed outputs (to verify, not to trust)

DO NOT SKIP THESE READS. If a file does not exist, note its absence and proceed.
A missing STATE.md means this is a fresh project. A missing DECISIONS.md means no
decisions have been recorded yet.
```

### How to Apply

1. Define a standard read list for each agent role.
2. Include it at the TOP of the agent prompt, before any task-specific instructions.
3. Make it explicit: "Read these files BEFORE doing anything else."
4. Handle missing files gracefully — they indicate state, not errors.

### Why Order Matters

The read order is intentional:
- STATE.md first because it gives the highest-level orientation
- PLAN.md second because it defines what to do
- DECISIONS.md and CONTEXT.md provide constraints and prior choices
- Dependency summaries and source files provide the detailed context

This mirrors how a new developer would orient: "Where are we? What am I supposed to do? What's already been decided? What has been done before me?"

---

## Technique 7: Prescriptive over Descriptive

### Principle

Write agent prompts as direct commands, not descriptions. "Use X pattern" not "X pattern is used."

### Why It Works

Descriptive language tells the model about the world. Prescriptive language tells it what to do. LLMs follow prescriptive instructions more reliably than they infer behavior from descriptive information.

### Comparison

| Descriptive (Avoid) | Prescriptive (Prefer) |
|---------------------|----------------------|
| "The system uses YAML frontmatter for metadata" | "Write YAML frontmatter at the top of every output file" |
| "Verification happens after execution" | "After completing execution, run verification against must-haves" |
| "Must-haves are mechanically verifiable" | "Write must-haves that can be checked by reading files. No subjective criteria." |
| "Plans are sized to context windows" | "If your plan exceeds 1,000 tokens of steps, split it into two tasks." |
| "The codebase follows REST conventions" | "Use REST conventions: plural nouns for resources, HTTP verbs for actions." |
| "Errors should be handled gracefully" | "Wrap external calls in try/catch. Log the error. Return a typed error response." |

### The Imperative Mood Test

Read your prompt aloud. Every sentence about what the agent should do must be in imperative mood:

- "Read the plan." (Imperative — good)
- "The agent reads the plan." (Declarative — bad)
- "You should read the plan." (Suggestive — weak)
- "It is recommended to read the plan." (Passive — terrible)

### How to Apply

1. Review your prompts. Convert every descriptive statement about behavior into a prescriptive command.
2. Use imperative verbs: Read, Write, Check, Verify, Create, Delete, Report, Return.
3. Be specific: "Write YAML frontmatter" not "include metadata."
4. State constraints as prohibitions: "Do NOT modify files outside your scope" not "Files outside your scope should not be modified."

---

## Technique 8: Anti-Pattern Catalogs

### Principle

Include explicit what-NOT-to-do lists in agent prompts. Name the specific failure modes to avoid.

### Why It Works

LLMs are pattern-matching machines. Without anti-pattern lists, they default to common patterns from training data — which often include exactly the patterns you want to avoid. Naming the anti-patterns explicitly activates the model's ability to suppress them.

### Example Anti-Pattern Catalog

```
ANTI-PATTERNS — DELETE IF YOU FIND YOURSELF PRODUCING THESE:

Architecture Anti-Patterns:
- God objects that handle everything
- Circular dependencies between modules
- Global mutable state
- Implicit dependencies (assuming something exists without importing it)

Process Anti-Patterns:
- Team structures (there is no team — there is one developer and agents)
- RACI matrices (accountability is trivial with one developer)
- Sprint ceremonies (standup with yourself is not productive)
- Stakeholder alignment documents (you are the stakeholder)
- Change advisory boards (git revert is your change advisory board)

Code Anti-Patterns:
- Console.log as error handling
- Empty catch blocks
- Hardcoded configuration values
- Copy-pasted code blocks (extract to functions)
- Comments that restate the code ("increment i" above "i++")

Output Anti-Patterns:
- Stub implementations (TODO, placeholder, pass, empty bodies)
- Partial files that expect the user to "fill in the rest"
- Generic advice instead of specific recommendations
- Hedging language ("you might want to consider possibly...")
```

### How to Apply

1. For each agent role, identify the 5-10 most common failure modes.
2. List them explicitly with brief descriptions.
3. Use strong language: "DELETE if seen", "NEVER produce", "REJECT immediately."
4. Update the catalog as you discover new failure modes in production.

### Domain-Specific Anti-Patterns

The catalog should be domain-specific. A code generation agent has different anti-patterns than a research agent or a planning agent. Generic anti-pattern lists are less effective because they dilute the signal.

| Agent Role | Key Anti-Patterns |
|-----------|-------------------|
| Researcher | Presenting training data as fact, omitting sources, vague findings |
| Planner | Tasks too large for one context window, missing must-haves, vague steps |
| Executor | Stubs, scope creep, unrequested refactoring, ignoring existing patterns |
| Verifier | Passing stubs, trusting claims over reality, fixing instead of reporting |

---

## Technique 9: Quality Degradation Awareness

### Principle

Make agents aware of context window economics. Size outputs to stay in the quality zone.

### Why It Works

Agents do not inherently know they are degrading. An agent at 80% context utilization will produce output with the same confidence as one at 20% — but the quality will be significantly lower. Making agents aware of this dynamic lets them self-monitor and take corrective action.

### Example

```
CONTEXT WINDOW ECONOMICS:

You are operating in a context window with finite capacity. Your output quality
degrades as the context fills:

- 0-30% utilization: PEAK quality. This is where your best work happens.
- 30-50%: GOOD quality. Minor degradation, still reliable.
- 50-70%: DEGRADING. You will start missing instructions and making errors.
- 70%+: POOR. Do not trust output from this zone.

IMPLICATIONS FOR YOUR WORK:

1. Front-load the hardest thinking. Do your most complex reasoning early while
   you are in the PEAK zone.

2. If you notice you are running long:
   - Write a checkpoint (what's done, what remains)
   - Return with status: partial
   - A fresh agent will continue from your checkpoint

3. Do NOT try to "squeeze in" one more task when you are deep in the context.
   A fresh context window is always better than degraded output.

4. Keep your output concise. Verbose output fills your own context, degrading
   your subsequent reasoning within the same window.
```

### Context Budget Engineering

For planning agents, provide explicit budget constraints:

```
CONTEXT BUDGET:

Your plan will be injected into an executor's context window along with:
- ~200 tokens of STATE.md summary
- ~800 tokens of prior task summaries
- ~300 tokens of recent decisions
- ~200 tokens of user context

TOTAL PRE-LOADED: ~1,500 tokens

Your plan MUST fit in ~1,000 tokens to keep the executor in the PEAK zone
(leaving room for the executor to read source files and produce output).

If your plan exceeds 1,000 tokens of steps:
1. Split into two tasks
2. Define clear must-haves for each
3. Document the dependency between them
```

### How to Apply

1. Calculate your actual context budget (model context window minus expected source file reads minus expected output).
2. Communicate this budget to planning agents.
3. Instruct agents on what to do when they are running long.
4. Build checkpoint protocols for graceful mid-task handoffs.

---

## Putting It Together

These 9 techniques are not independent — they layer on each other:

| Technique | Builds On | Enables |
|-----------|-----------|---------|
| Motivation Engineering | — | Higher quality output from every technique |
| Epistemological Framing | Motivation (agents care about accuracy) | Reliable research and planning |
| Cognitive Bias Inoculation | Epistemological (agents question themselves) | Honest verification |
| Methodology as Education | Bias awareness (agents know their pitfalls) | Robust handling of edge cases |
| Structured Return Contracts | Methodology (agents know the process) | Reliable orchestration |
| Mandatory Initial Read | Return contracts (standard starting state) | Consistent context baseline |
| Prescriptive over Descriptive | Initial read (agents have context) | Reliable instruction following |
| Anti-Pattern Catalogs | Prescriptive (clear commands) | Fewer common failure modes |
| Quality Degradation Awareness | All of the above | System operates in its reliable zone |

### Prompt Structure Template

A well-structured agent prompt follows this order:

```
1. ROLE: Who you are and what you do
2. MOTIVATION: Who consumes your output and why quality matters
3. MANDATORY READS: Files to read before starting
4. METHODOLOGY: How to approach the work (not just what to do)
5. EPISTEMOLOGICAL RULES: How to handle uncertain knowledge
6. BIAS AWARENESS: Specific biases to monitor for this role
7. TASK: The specific work to do (or reference to PLAN.md)
8. ANTI-PATTERNS: What NOT to do
9. CONSTRAINTS: Scope boundaries, forbidden files, iteration limits
10. RETURN FORMAT: Exact output format for each possible outcome
11. CONTEXT BUDGET: How much output is appropriate
```

Not every agent needs all 11 sections. But every agent benefits from at least: Role, Mandatory Reads, Task, Anti-Patterns, and Return Format.

### Iteration

These techniques are discovered, not invented. Build your system. Watch where agents fail. Ask: "What prompt technique would have prevented this?" Add it. The catalog grows with experience.

---

## Source References

> The following files in `sources/` contain the concrete GSD implementations of concepts discussed above. Paths prefixed with `sources/gsd-2-next/` refer to the full v2 TypeScript application.

### Markdown & v1 Sources

| Concept | Source File | What to Look For |
|---------|-------------|-----------------|
| Technique 1: Motivation Engineering | `sources/v1-agents/gsd-codebase-mapper.md` | Lines 20-51: `<why_this_matters>` section — tells the agent who consumes its output and why quality matters |
| Technique 2: Epistemological Framing | `sources/v1-agents/gsd-phase-researcher.md` | Line 59: "Training data is 6-18 months stale. Treat pre-existing knowledge as hypothesis, not fact." Three-tier confidence (HIGH/MEDIUM/LOW) |
| Technique 3: Cognitive Bias Inoculation | `sources/v1-agents/gsd-debugger.md` | Line 67: "## Cognitive Biases to Avoid" — explicit bias table with Confirmation, Sunk Cost, Anchoring biases and antidotes |
| Technique 4: Methodology as Education | `sources/v1-agents/gsd-debugger.md` | ~600 lines of debugging methodology — hypothesis testing, falsifiability requirement, investigation techniques |
| Technique 4: Methodology as Education | `sources/v1-taxonomy.js` | `philosophy.techniques[3]` — "~600 lines of debugging philosophy teaching HOW to think, not just what to do" |
| Technique 5: Structured Return Contracts | `sources/v1-agents/gsd-executor.md` | Return format sections — SUMMARY.md with YAML frontmatter as the structured contract |
| Technique 5: Structured Return Contracts | `sources/v1-agents/gsd-verifier.md` | Structured verification output — YAML gap specification, pass/fail format |
| Technique 6: Mandatory Initial Read | `sources/v1-agents/gsd-planner.md` | Files-to-read section at the top — CONTEXT.md, RESEARCH.md, codebase docs, VERIFICATION.md |
| Technique 6: Mandatory Initial Read | `sources/v1-agents/gsd-executor.md` | Files-to-read section — PLAN.md, STATE.md, codebase files listed in plan |
| Technique 7: Prescriptive over Descriptive | `sources/v1-agents/gsd-codebase-mapper.md` | Throughout — imperative commands: "WRITE DOCUMENTS DIRECTLY. Do not return findings to orchestrator." |
| Technique 8: Anti-Pattern Catalogs | `sources/v1-agents/gsd-planner.md` | Anti-enterprise filter — "delete if seen: team structures, RACI matrices" |
| Technique 8: Anti-Pattern Catalogs | `sources/v1-agents/gsd-roadmapper.md` | Line 44: "No teams, stakeholders, sprints, resource allocation" — explicit what-not-to-produce |
| Technique 9: Quality Degradation Awareness | `sources/v1-agents/gsd-planner.md` | Line 81: "## Quality Degradation Curve" — 0-30% PEAK zone, context budget engineering for plan sizing |
| Technique 9: Quality Degradation Awareness | `sources/v1-taxonomy.js` | `philosophy.principles[0].evidence` — "Quality degradation curve... Drives plan sizing (2-3 tasks)" |
| All techniques (v2 dispatch) | `sources/gsd-2-next/src/resources/extensions/gsd/prompts/system.md` | Base system prompt — see which techniques survive into the lean v2 dispatch model |
| Prompt Structure Template | `sources/v1-agents/gsd-debugger.md` | The longest agent (1203 lines) — exemplifies the full 11-section prompt structure |

### TypeScript Implementation Sources

| Concept | Source File | What to Look For |
|---------|-------------|-----------------|
| Quality Degradation Awareness | `sources/gsd-2-next/src/resources/extensions/gsd/context-budget.ts` | Programmatic enforcement of context window budgets |
| Prompt Construction | `sources/gsd-2-next/src/resources/extensions/gsd/auto-dispatch.ts` | How prompts are built — context pre-loading, artifact injection |
| Complexity Routing | `sources/gsd-2-next/src/resources/extensions/gsd/complexity-classifier.ts` | Classifies tasks to determine prompt complexity and model selection |
