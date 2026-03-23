# 05 — Quality System

Quality in a Claude Code extension system is not a one-time review. It is a continuous loop: create artifacts, audit them against standards, heal them based on real-world usage. This document covers how to build that loop — the auditor architecture, the finding format, the self-healing mechanism, and the enforcement patterns that make quality structural rather than aspirational.

---

## The Create-Audit-Heal Lifecycle

Every extension type (skills, commands, agents) goes through three phases:

```
Create ────> Audit ────> Heal
  │            │           │
  │ creation   │ auditor   │ reflection-based
  │ skills     │ agents    │ correction
  │            │           │
  v            v           v
Artifact    Findings    Updated
Produced    Report      Artifact
```

### Phase 1: Create

Creation skills encode the system's conventions as executable knowledge. When you invoke `/create-agent-skill`, the skill applies all established patterns — XML structure, progressive disclosure, YAML frontmatter, success criteria — automatically.

Creation skills produce artifacts that are correct by construction, but not necessarily perfect. Real-world usage reveals gaps that creation could not anticipate.

### Phase 2: Audit

Auditor agents evaluate artifacts against standards. They are read-only (no write access), run in isolated contexts, and read the current best practices fresh before evaluating.

Auditing is not a rubber stamp. It is adversarial evaluation by a structurally independent agent that cannot be influenced by the creator.

### Phase 3: Heal

Healing is triggered when real-world usage reveals issues that auditing did not catch — or when standards evolve after creation. The heal workflow detects what is broken, analyzes the root cause, proposes corrections as diffs, and applies them with explicit approval.

### Why Three Phases

| Approach | Problem |
|----------|---------|
| Create only | Works initially, degrades over time as patterns evolve |
| Create + audit | Catches structural issues but not runtime failures |
| Create + audit + heal | Closes the feedback loop between design and usage |

---

## Auditor Agent Architecture

Auditor agents are the enforcement mechanism. They share a common architecture that can be replicated for any artifact type.

### Core Properties

| Property | Value | Why |
|----------|-------|-----|
| Tools | `Read, Grep, Glob` only | Structurally cannot modify artifacts |
| Model | `sonnet` (or cost-effective model) | Evaluation does not need the most powerful model |
| Context | Isolated (runs as subagent via Task) | Cannot be influenced by main conversation |
| User access | None (cannot use AskUserQuestion) | Operates autonomously, returns only final output |
| Input | Path to artifact to evaluate | Receives via $ARGUMENTS from invoking command |
| Output | Structured findings report | Markdown with severity categories |

### Agent Structure

Every auditor follows this XML skeleton:

```xml
---
name: {type}-auditor
description: Expert {type} auditor. MUST BE USED when user asks to audit a {type}.
tools: Read, Grep, Glob
model: sonnet
---

<role>
You are an expert {type} auditor. You evaluate {artifacts} against established best practices.
</role>

<constraints>
- NEVER modify files during audit — ONLY analyze and report findings
- MUST read all reference documentation before evaluating
- ALWAYS provide file:line locations for every finding
- MUST assess the artifact for its actual purpose, not an imagined one
- NEVER invent issues — only report verified findings
- ALWAYS include both issues AND strengths
- MUST use contextual judgment proportional to complexity
</constraints>

<critical_workflow>
MANDATORY sequence — do NOT skip steps:
1. Read @skills/create-{type}/SKILL.md for overview
2. Read @skills/create-{type}/references/ for best practices
3. Read the target artifact
4. Evaluate against best practices
"Use ACTUAL patterns from references, not memory."
</critical_workflow>

<evaluation_areas>
  <area name="structure">
    Check for: required tags, YAML format, naming conventions
  </area>
  <area name="content_quality">
    Check for: specificity, completeness, anti-patterns
  </area>
  <area name="progressive_disclosure">
    Check for: SKILL.md size, reference loading strategy
  </area>
</evaluation_areas>

<contextual_judgment>
Simple artifacts (< 100 lines, single task):
- Required tags only — don't flag missing conditional tags
- Minimal examples acceptable
- Light validation sufficient

Complex artifacts (multi-step, external APIs, security):
- Missing conditional tags is a real issue
- Comprehensive examples expected
- Thorough validation required

Delegation artifacts (invoke subagents):
- Success criteria can focus on invocation success
- Pre-validation may be redundant
</contextual_judgment>

<output_format>
## Audit Results: {artifact-name}

### Assessment
1-2 sentence fitness-for-purpose summary.

### Critical Issues
Issues that hurt effectiveness or violate required patterns.
- **{Issue Title}**
  - Current: {what it is now}
  - Should be: {what it should be}
  - Why it matters: {impact}
  - Fix: {specific correction}

### Recommendations
Would make it better but not critical.
- **{Title}**
  - Current: {state}
  - Recommendation: {change}
  - Benefit: {improvement}

### Strengths
What is working well — keep these.

### Quick Fixes
Minor issues easily resolved (one-line fixes).

### Context
File locations, total lines, complexity assessment.
</output_format>

<final_step>
After presenting findings, offer:
1. Implement all fixes now
2. Show examples for specific issues
3. Focus on critical issues only
4. Other
</final_step>
```

### The Read-Before-Evaluate Pattern

This is the most critical pattern in the auditor architecture. Auditors read the current best practices from the creation skill's references BEFORE evaluating any artifact.

```
1. Read @skills/create-agent-skills/SKILL.md        # Overview
2. Read @skills/create-agent-skills/references/use-xml-tags.md    # XML rules
3. Read @skills/create-agent-skills/references/skill-structure.md # YAML rules
4. Read @skills/create-agent-skills/references/common-patterns.md # Anti-patterns
5. Read @skills/create-agent-skills/references/core-principles.md # Principles
```

Why this matters:
- Evaluation uses the CURRENT version of the standard, not a stale cached version
- If the standard evolves, auditing automatically evolves with it
- Auditors never rely on "what I think the rules are" — they rely on "what the rules actually say"

This creates a circular dependency by design: the creation skill defines the standard, the auditor enforces the standard by reading the creation skill fresh each time.

---

## Severity-Based Findings

Auditors produce findings categorized by severity, never numerical scores. Scores create false precision; categories create actionable priorities.

### Categories

| Category | Meaning | Action Required |
|----------|---------|----------------|
| **Critical Issues** | Hurts effectiveness or violates required patterns | Must fix |
| **Recommendations** | Would improve quality | Should fix |
| **Strengths** | Working well — keep these | None |
| **Quick Fixes** | Minor issues, one-line fixes | Quick win |

### Finding Format

Every finding includes:

```markdown
- **{Issue Title}** (file:line)
  - Current: What it is now
  - Should be: What it should be (or recommendation)
  - Why it matters: Impact on the artifact's purpose
  - Fix: Specific correction to apply
```

The "why it matters" field is essential. It prevents cargo-cult enforcement: "You should have a context_scan because the rules say so" vs "You should have a context_scan because your skill interacts with the filesystem and will present generic options without detecting existing state."

### What NOT to Do

- **Never score.** "This skill is 7/10" tells you nothing. "This skill has 2 critical issues and 3 recommendations" tells you exactly what to fix.
- **Never flag rules without explanation.** "Missing context_scan" is useless without "because your skill needs to detect existing planning files before presenting options."
- **Never omit strengths.** Acknowledging what works reinforces good patterns and prevents developers from "fixing" things that are not broken.

---

## Self-Healing Workflow

The heal-skill workflow closes the feedback loop between design and real-world usage. It is triggered when a skill does not work as expected during actual use.

### Heal Process

```
1. Detect: Which skill is running from conversation context
2. Reflect: What went wrong and how the fix was discovered
3. Analyze: Root cause identification
4. Propose: Before/after diffs for each change
5. Approve: User confirms (4 options)
6. Apply: Make changes, optionally commit
```

### Root Cause Categories

| Category | Description | Example |
|----------|------------|---------|
| Outdated API | Skill references an API that has changed | Library function renamed in new version |
| Incorrect parameters | Skill passes wrong arguments | Wrong flag name for CLI command |
| Wrong endpoint | Skill targets wrong URL or path | API v1 URL when v2 is current |
| Missing context | Skill lacks information needed for success | Missing environment variable documentation |
| Pattern drift | Skill follows an outdated convention | Using markdown headings instead of XML tags |

### Discovery Methods

The heal workflow documents HOW the issue was discovered:
- Error messages during execution
- Trial and error during real usage
- Documentation lookup revealing correct approach
- External tool research (Context7, official docs)
- User feedback after execution

### Approval Flow

Before modifying any file, present:

```markdown
## Proposed Changes

### File: skills/my-skill/references/api-reference.md

**Before:**
```
endpoint: /api/v1/users
method: POST
```

**After:**
```
endpoint: /api/v2/users
method: PUT
```

**Reason:** API v2 changed user creation to use PUT at /api/v2/users

---

Options:
1. Apply all changes and commit
2. Apply changes without committing
3. Revise proposed changes
4. Cancel
```

### Cross-File Consistency

The heal workflow verifies that changes are consistent across files:
- SKILL.md examples match references/
- Workflow instructions match the actual API/CLI behavior
- Templates match the current output format
- Success criteria match the actual verification steps

---

## The Three Auditor Pattern

For a complete extension system, implement three auditors — one for each extension type:

| Auditor | Evaluates | Standards Source |
|---------|-----------|----------------|
| Skill Auditor | SKILL.md files, workflows, references | `create-agent-skills` skill references |
| Command Auditor | Slash command files | `create-slash-commands` skill references |
| Subagent Auditor | Agent definition files | `create-subagents` skill references |

Each auditor follows the same architecture but evaluates against different standards. The standards live in the corresponding creation skill's references, not in the auditor itself.

### Auditor-to-Creation-Skill Mapping

```
skill-auditor      ──reads──> skills/create-agent-skills/references/
command-auditor    ──reads──> skills/create-slash-commands/references/
subagent-auditor   ──reads──> skills/create-subagents/references/
```

This mapping ensures:
- Standards evolve in one place (the creation skill)
- Auditors always use the current standard
- No duplication between creation standards and evaluation criteria

---

## Best Practices Enforcement

### Structural Enforcement vs. Instructional Enforcement

| Approach | Mechanism | Reliability |
|----------|-----------|-------------|
| Structural | Remove tools (no write access for auditors) | Guaranteed |
| Instructional | "NEVER modify files" in prompt | High but not guaranteed |
| Both | Structural + instructional | Maximum |

Always prefer structural enforcement. Tool restrictions are the primary security model. Instructions are the backup.

### Anti-Pattern Catalogs

Embed known anti-patterns in auditor evaluation areas:

```xml
<evaluation_areas>
  <area name="anti_patterns">
    Check for these known issues:
    - Markdown headings (##, ###) in skill body instead of XML tags
    - Loading all references at once instead of selective loading
    - Missing success_criteria section
    - SKILL.md over 500 lines (should use progressive disclosure)
    - Generic intake questions instead of context-aware ones
    - Weak modal verbs for constraints ("should" instead of "MUST")
  </area>
</evaluation_areas>
```

### Strong Modal Verbs

Use strong modal verbs for constraints across all extension types:

| Verb | Use For | Example |
|------|---------|---------|
| MUST | Required behavior | "MUST read references before evaluating" |
| NEVER | Prohibited behavior | "NEVER modify files during audit" |
| ALWAYS | Invariant behavior | "ALWAYS provide file:line locations" |
| CRITICAL | Highest priority | "CRITICAL: Do NOT skip the read-before-evaluate sequence" |

Avoid weak modals ("should", "consider", "might") for constraints. They invite the LLM to exercise judgment where none should be exercised. Reserve weak modals for recommendations.

---

## Source References

> The following files in `sources/taches-cc-resources/` contain the concrete implementations of concepts discussed above.

| Concept | Source File | What to Look For |
|---------|-------------|-----------------|
| Skill auditor | `sources/taches-cc-resources/agents/skill-auditor.md` | Full auditor with read-before-evaluate, evaluation areas |
| Command auditor | `sources/taches-cc-resources/agents/slash-command-auditor.md` | Command-specific evaluation criteria |
| Subagent auditor | `sources/taches-cc-resources/agents/subagent-auditor.md` | Agent-specific evaluation with contextual judgment |
| Audit command | `sources/taches-cc-resources/commands/audit-skill.md` | Command delegating to auditor agent |
| Heal command | `sources/taches-cc-resources/commands/heal-skill.md` | Self-healing workflow with diff presentation |
| Create skill (standards) | `sources/taches-cc-resources/skills/create-agent-skills/SKILL.md` | Standards that auditors evaluate against |
| XML tag standards | `sources/taches-cc-resources/skills/create-agent-skills/references/use-xml-tags.md` | XML structure requirements with anti-patterns |
| Skill structure spec | `sources/taches-cc-resources/skills/create-agent-skills/references/skill-structure.md` | YAML and structural requirements |
| Common patterns | `sources/taches-cc-resources/skills/create-agent-skills/references/common-patterns.md` | Patterns and anti-patterns catalog |
| Core principles | `sources/taches-cc-resources/skills/create-agent-skills/references/core-principles.md` | Principles that auditors enforce |
| Audit workflow | `sources/taches-cc-resources/skills/create-agent-skills/workflows/audit-skill.md` | Audit workflow within creation skill |
| Verify workflow | `sources/taches-cc-resources/skills/create-agent-skills/workflows/verify-skill.md` | Verification workflow |
| Create command standards | `sources/taches-cc-resources/skills/create-slash-commands/SKILL.md` | Command standards that command auditor reads |
| Command tool restrictions | `sources/taches-cc-resources/skills/create-slash-commands/references/tool-restrictions.md` | Tool restriction best practices |
