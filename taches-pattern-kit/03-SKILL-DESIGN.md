# 03 — Skill Design

Skills are the primary extension mechanism. Commands are invocation wrappers. Agents are quality enforcers. But skills are where the intelligence lives — the routing, the domain knowledge, the workflow logic, the decision-making. This document covers how to design skills that are autonomous, context-efficient, and self-documenting.

---

## Anatomy of a SKILL.md

A skill is defined by its `SKILL.md` file — a markdown file with YAML frontmatter and pure XML structure. No markdown headings (`##`, `###`) in the body. Structure is always XML tags; formatting (bold, lists, code blocks) is used within tag content.

### Why XML Over Markdown Headings

- ~25% better token efficiency for structural organization
- Consistent parsing by Claude — XML tags provide semantic boundaries
- Clean separation between structure (XML) and formatting (markdown)
- Auditors can check for structural completeness by scanning tag names

### YAML Frontmatter

```yaml
---
name: create-things
description: Create standardized things optimized for quality output. Use when building new things or upgrading existing ones. Produces ready-to-use things following established patterns.
---
```

Rules:
- `name` is lowercase-with-hyphens, matches the directory name
- `description` includes BOTH what it does AND when to use it, written in third person
- Description should be specific enough that `/help` output tells users exactly when to reach for this skill

### Standard XML Tags

Every skill uses some subset of these tags. Tags are categorized as required or conditional based on skill complexity:

**Required tags:**

| Tag | Purpose |
|-----|---------|
| `<essential_principles>` | Core rules that ALWAYS apply (loaded every invocation) |
| `<success_criteria>` | Verification checklist — how to know the skill succeeded |

**Conditional tags (router skills):**

| Tag | Purpose | When Needed |
|-----|---------|-------------|
| `<objective>` | What this skill does | Simple skills |
| `<quick_start>` | Immediate actionable guidance | When users need fast paths |
| `<context_scan>` | Bash commands for state detection | When skill interacts with filesystem |
| `<intake>` | User-facing menu/questions | When routing is needed |
| `<routing>` | Maps responses to workflow files | When multiple workflows exist |
| `<automated_workflow>` | Step-by-step gated process | When skill is a single workflow |
| `<reference_index>` | Index of reference files by category | When references exist |
| `<workflows_index>` | Table of available workflows | When workflows exist |
| `<templates_index>` | Table of template files | When templates exist |
| `<output_format>` | Expected output structure | When output format matters |

### Minimal Skill (Simple)

```xml
---
name: do-thing
description: Does a specific thing. Use when you need this thing done.
---

<essential_principles>
  <principle name="core_rule">
    The one rule that always applies.
  </principle>
</essential_principles>

<objective>
Do the thing based on the provided context.
</objective>

<automated_workflow>
  <step_1>
    <title>Analyze Input</title>
    Examine the provided context and determine requirements.
  </step_1>
  <step_2>
    <title>Execute</title>
    Perform the action based on analysis.
  </step_2>
  <step_3>
    <title>Verify</title>
    Check that success criteria are met.
  </step_3>
</automated_workflow>

<success_criteria>
- Output exists and is not empty
- Output follows the expected format
- Core rule was followed
</success_criteria>
```

---

## The Router Pattern

Complex skills use SKILL.md as a **router** — an entry point that detects state, presents options, and routes to specific workflow files. The router stays lean (under 500 lines) while enabling arbitrary complexity through its subdirectories.

### Router Flow

```
SKILL.md loaded
    │
    ├── 1. Essential principles loaded (always)
    ├── 2. Context scan executed (detect current state)
    ├── 3. Findings presented to user
    ├── 4. Intake question asked (what do you want to do?)
    ├── 5. Routing table consulted
    ├── 6. Workflow file loaded (on demand)
    ├── 7. Workflow references loaded (on demand)
    └── 8. Success criteria checked
```

### Router SKILL.md Structure

```xml
---
name: create-things
description: Create standardized things. Use when building new things or upgrading existing ones.
---

<essential_principles>
  <principle name="quality_first">
    Every thing must pass its success criteria before being marked complete.
  </principle>
  <principle name="progressive_disclosure">
    Load only the references needed for the current workflow. NEVER load all references at once.
  </principle>
</essential_principles>

<context_scan>
```bash
# Detect existing things
ls -la ./things/ 2>/dev/null
# Check for work-in-progress
find . -name ".continue-here.md" -type f 2>/dev/null
# Detect project type
find . -maxdepth 2 -type f 2>/dev/null | grep -E '\.(py|js|ts)$' | head -5
```
</context_scan>

<intake>
Present scan findings, then ask:

What would you like to do?

1. Create a new thing
2. Upgrade an existing thing
3. Add a workflow to a thing
4. Get guidance on thing design

**Wait for response before proceeding.**
</intake>

<routing>
| Response | Workflow |
|----------|----------|
| 1, "new", "create" | `workflows/create-new-thing.md` |
| 2, "upgrade" | `workflows/upgrade-thing.md` |
| 3, "add workflow" | `workflows/add-workflow.md` |
| 4, "guidance", "help" | `workflows/get-guidance.md` |

**After reading the workflow, follow it exactly.**
</routing>

<reference_index>
All in `references/`:

**Structure:** thing-structure.md - required tags, YAML format
**Patterns:** common-patterns.md - reusable design patterns
**Quality:** best-practices.md - quality checklist
**Examples:** examples.md - annotated examples
</reference_index>

<workflows_index>
| Workflow | Purpose |
|----------|---------|
| create-new-thing.md | Create from scratch |
| upgrade-thing.md | Enhance existing thing |
| add-workflow.md | Add workflow to existing thing |
| get-guidance.md | Design advice |
</workflows_index>

<success_criteria>
- Context scan runs before intake
- Appropriate workflow selected based on state
- Output follows established patterns
- Success criteria from the specific workflow are met
</success_criteria>
```

---

## Progressive Disclosure

Progressive disclosure is the most important design pattern for skills. It layers content so the context window only contains what is needed for the current operation.

### The Four Layers

| Layer | Directory | When Loaded | Purpose |
|-------|-----------|-------------|---------|
| L1 | `SKILL.md` | Always | Principles, routing, indexes |
| L2 | `workflows/` | When user selects a path | Step-by-step procedures |
| L3 | `references/` | When workflow needs domain knowledge | Deep expertise |
| L4 | `templates/`, `scripts/` | When output is being generated | Structures and code |

### Reference Loading Strategy

The router indexes references by category, and workflows specify which references they need:

**In SKILL.md (the index):**
```xml
<reference_index>
All in `references/`:

**For database phases:** references/data-persistence.md, references/concurrency.md
**For UI phases:** references/swiftui-patterns.md, references/navigation.md
**For testing:** references/testing.md, references/verification.md
**Always relevant:** references/core-principles.md
</reference_index>
```

**In a workflow file (the consumer):**
```xml
<references_to_load>
Read these BEFORE proceeding:
- references/data-persistence.md
- references/core-principles.md
</references_to_load>
```

### Budget Example

A well-designed skill with selective loading:

| Scenario | Token Budget |
|----------|-------------|
| SKILL.md only | ~5k tokens |
| SKILL.md + 1 workflow + 2 references | ~8-12k tokens |
| All references loaded (anti-pattern) | ~20-27k tokens |

The difference between selective loading and loading everything is the difference between operating in the PEAK quality zone and operating in the DEGRADING zone.

---

## Context Scan Pattern

Skills that interact with the filesystem begin with a `<context_scan>` section — bash commands that execute on every invocation to detect the current state.

### What to Scan

| Category | What to Detect | Example Command |
|----------|---------------|-----------------|
| Project state | Git repo, existing files | `git rev-parse --git-dir 2>/dev/null` |
| Prior work | Handoff files, previous output | `find . -name ".continue-here.md" -type f 2>/dev/null` |
| Technology | Language, framework | `find . -maxdepth 2 -type f \| grep -E '\.(py\|js\|ts)$' \| head -10` |
| Available resources | Domain expertise, skills | `ls ~/.claude/skills/expertise/ 2>/dev/null` |
| Directory structure | Existing organization | `ls -la .planning/ 2>/dev/null` |

### The Rule

**Present findings BEFORE the intake question.** This makes the intake context-aware:

```xml
<context_scan>
```bash
git rev-parse --git-dir 2>/dev/null || echo "NO_GIT_REPO"
ls -la .planning/ 2>/dev/null
find . -name ".continue-here.md" -type f 2>/dev/null
```
</context_scan>

<intake>
**Scan Results:**
[Present what was found — existing plans, handoff files, project type]

Based on what I found, what would you like to do?
1. Resume from handoff (handoff file detected)
2. Start a new plan
3. View existing plans
</intake>
```

Without context scan, the intake is generic ("What do you want to do?"). With context scan, it is specific ("I found an existing handoff file from yesterday. Resume or start fresh?").

---

## Intake and Decision Gate Pattern

Skills implement a two-phase requirements gathering process that prevents premature execution.

### Phase 1: Intake Gate

```xml
<step_0_intake_gate>

<critical_first_action>
IF no context provided ($ARGUMENTS is empty):
  -> IMMEDIATELY use AskUserQuestion with structured options

IF context was provided:
  -> Run adaptive_analysis to extract and infer requirements
  -> Detect any chained/dependent artifacts
  -> Generate 2-4 contextual questions based on GENUINE GAPS only
</critical_first_action>

<adaptive_analysis>
Extract and infer from provided context:
- Purpose: What type of work
- Scope: How large
- Dependencies: What this builds on
- Constraints: What limitations apply
</adaptive_analysis>

</step_0_intake_gate>
```

### Phase 2: Decision Gate

After receiving answers, present three options and loop:

```xml
<decision_gate>
After receiving answers, present:
- **Proceed** — Create/execute with current context
- **Ask more questions** — Generate new questions from gaps
- **Let me add context** — Receive additional information

Loop until "Proceed" selected. NEVER execute before explicit confirmation.
</decision_gate>
```

### Key Rules

1. **Only ask about genuine gaps.** Never re-ask what is already stated or inferable.
2. **Generate contextual questions.** Questions should be specific to the user's request, not generic.
3. **The user explicitly starts execution.** The system never proceeds without "Proceed" being selected.

---

## Automated Workflow Pattern

Complex skills use `<automated_workflow>` with numbered steps and gates for multi-step processes.

### Structure

```xml
<automated_workflow>
  <step_0_intake_gate>
    <title>Requirements Gathering</title>
    [Intake and decision gate pattern]
  </step_0_intake_gate>

  <step_1_analyze>
    <title>Analysis</title>
    Examine the inputs and determine approach.

    <references_to_load>
    - references/analysis-patterns.md
    </references_to_load>

    Gate: Analysis complete. Present findings before proceeding.
  </step_1_analyze>

  <step_2_generate>
    <title>Generation</title>
    Produce the output based on analysis.

    <validation>
    Before proceeding to step 3:
    - Output exists and is non-empty
    - Format matches expected structure
    - All required sections present
    </validation>
  </step_2_generate>

  <step_3_present>
    <title>Review</title>
    Present output to user for confirmation.
    Options: Accept, Revise, Cancel.
  </step_3_present>
</automated_workflow>
```

### Step Patterns

- **Intake steps** (`step_0`): Always the first step. Gather requirements.
- **Analysis steps**: Load references, examine inputs, determine approach.
- **Generation steps**: Produce output. Include validation gates.
- **Review steps**: Present to user. Offer accept/revise/cancel.
- **Execution steps**: Execute the plan. Can branch based on characteristics (single/sequential/parallel).

### Validation Gates

Between steps, include explicit validation:

```xml
<validation>
Before proceeding:
- [ ] Output file exists
- [ ] Output file is not empty (> 100 chars)
- [ ] Required metadata present
- [ ] SUMMARY.md created with substantive one-liner
</validation>
```

---

## Domain Expertise Skills

Some skills exist not to perform actions but to provide domain knowledge to other skills. These are reference libraries with a skill interface.

### Structure

```
expertise/
  domain-name/
    SKILL.md              # Overview + reference index
    references/           # Deep domain knowledge
      topic-a.md
      topic-b.md
    workflows/            # Domain-specific procedures
      common-task-a.md
      common-task-b.md
```

### Loading Pattern

Other skills dynamically discover and load domain expertise:

```
1. Scan: ls ~/.claude/skills/expertise/
2. Infer: Match keywords in user request to available expertise
3. Confirm: "Detected iPhone app domain. Load expertise?"
4. Load: SKILL.md first (~5k tokens), then selective references
5. Degrade gracefully: If no expertise found, proceed without it
```

### Keyword-to-Skill Mapping

```xml
<domain_expertise>
| Keywords | Skill |
|----------|-------|
| swift, ios, iphone, app | expertise/iphone-apps |
| macos, desktop, mac | expertise/macos-apps |
| n8n, automation, workflow | expertise/n8n-automations |
</domain_expertise>
```

---

## Methodology-as-Education Pattern

Some skills encode expert reasoning approaches rather than just procedures. Instead of "do X then Y," they encode "think like an expert who does X."

### Example: Debug Methodology

Rather than a diagnostic algorithm, the debug skill activates a mindset:

```xml
<essential_principles>
  <principle name="scientific_method">
    Evidence -> Hypotheses -> Tests -> Confirm/Eliminate.
    NEVER skip straight to a fix.
  </principle>
  <principle name="anti_assumption">
    Code you wrote is guilty until proven innocent.
    Your assumptions are WRONG until you verify them.
  </principle>
  <principle name="one_variable">
    Change ONE thing at a time. Test. Then change the next thing.
  </principle>
  <principle name="complete_reads">
    Read the ENTIRE error message. Read the ENTIRE function.
    Scanning is how you miss the critical detail.
  </principle>
</essential_principles>
```

### When to Use This Pattern

- The domain requires judgment, not just procedure
- Quality depends on the reasoning approach, not just the steps
- Common failure mode is "jumping to conclusions"
- Expert practitioners have a distinct mindset that novices lack

---

## The Self-Referential Pattern

The most powerful skill pattern: a skill that creates skills following its own conventions. This enables bootstrapping — the system extends itself.

### What It Encodes

The "create skills" skill encodes:
- YAML frontmatter requirements (name format, description conventions)
- XML structure patterns (required tags, conditional tags)
- Router vs simple skill decision criteria
- Progressive disclosure rules (SKILL.md under 500 lines)
- Directory structure conventions (workflows/, references/, templates/, scripts/)
- Naming conventions (create-*, manage-*, setup-*)
- Anti-patterns (markdown headings in body, loading all references)

### Available Workflows

```
create-new-skill          # Build from scratch
create-domain-expertise   # Build reference library
audit-skill              # Evaluate against standards
verify-skill             # Verify structure
add-workflow             # Add workflow to existing skill
add-reference            # Add reference to existing skill
add-template             # Add template to existing skill
add-script               # Add script to existing skill
upgrade-to-router        # Convert simple skill to router
get-guidance             # Design advice
```

### Why This Matters

Without self-referential creation, every new skill requires manually studying existing skills and manually applying conventions. With it, you invoke `/create-agent-skill my-new-skill` and the system produces a skill that follows all established patterns — including progressive disclosure, XML structure, context scan, intake gates, and success criteria.

---

## Success Criteria Design

Every skill ends with a `<success_criteria>` section. This is not optional decoration — it is the self-enforcing quality gate that prevents premature completion.

### Characteristics of Good Success Criteria

| Property | Bad | Good |
|----------|-----|------|
| Specificity | "Output is good" | "Output file exists and contains > 100 characters" |
| Measurability | "Well structured" | "All required XML tags present" |
| Actionability | "Quality is high" | "Success criteria checklist passes with all items checked" |
| Self-reference | (generic) | "CRITICAL: Do NOT mark task as complete until this checklist passes" |

### The Self-Enforcement Pattern

End success criteria with an explicit gate instruction:

```xml
<success_criteria>
- Context scan runs before intake
- Appropriate workflow selected based on state
- Output follows established patterns
- All required sections present and non-empty
- References loaded selectively (not all at once)
- User confirmed output before finalizing

**CRITICAL: Do NOT mark this task as complete until every item above is verified.**
</success_criteria>
```

The strong modal verb (CRITICAL, Do NOT) is essential. Without it, Claude may report success prematurely.

---

## Source References

> The following files in `sources/taches-cc-resources/` contain the concrete implementations of concepts discussed above.

| Concept | Source File | What to Look For |
|---------|-------------|-----------------|
| SKILL.md router pattern | `sources/taches-cc-resources/skills/create-plans/SKILL.md` | Full router with context scan, intake, routing |
| Pure XML structure | `sources/taches-cc-resources/skills/create-agent-skills/SKILL.md` | Principle #4: XML structure enforcement |
| Progressive disclosure | `sources/taches-cc-resources/skills/create-agent-skills/SKILL.md` | Principle #5: four-layer disclosure |
| Context scan | `sources/taches-cc-resources/skills/create-plans/SKILL.md` | `<context_scan>` with bash commands |
| Context scan | `sources/taches-cc-resources/skills/debug-like-expert/SKILL.md` | Context scan detecting project type |
| Intake/decision gate | `sources/taches-cc-resources/skills/create-meta-prompts/SKILL.md` | `step_0_intake_gate` with adaptive analysis |
| Intake/decision gate | `sources/taches-cc-resources/commands/ask-me-questions.md` | Standalone intake gate command |
| Automated workflow | `sources/taches-cc-resources/skills/create-meta-prompts/SKILL.md` | `<automated_workflow>` with numbered steps |
| Domain expertise | `sources/taches-cc-resources/skills/expertise/iphone-apps/SKILL.md` | Domain expertise skill structure |
| Domain expertise loading | `sources/taches-cc-resources/skills/create-plans/SKILL.md` | `domain_expertise` section with selective loading |
| Methodology-as-education | `sources/taches-cc-resources/skills/debug-like-expert/SKILL.md` | Expert mindset encoding |
| Self-referential creation | `sources/taches-cc-resources/skills/create-agent-skills/SKILL.md` | Skill that creates skills |
| Self-referential creation | `sources/taches-cc-resources/skills/create-agent-skills/workflows/create-new-skill.md` | Step-by-step skill creation |
| Success criteria | `sources/taches-cc-resources/skills/create-plans/SKILL.md` | `<success_criteria>` with CRITICAL gate |
| Reference index | `sources/taches-cc-resources/skills/create-meta-prompts/SKILL.md` | Categorized reference index |
| Skill structure spec | `sources/taches-cc-resources/skills/create-agent-skills/references/skill-structure.md` | Complete YAML/XML specification |
| Simple skill | `sources/taches-cc-resources/skills/setup-ralph/SKILL.md` | Minimal router skill (~94 lines) |
| XML tag reference | `sources/taches-cc-resources/skills/create-agent-skills/references/use-xml-tags.md` | Why XML over markdown, token efficiency |
