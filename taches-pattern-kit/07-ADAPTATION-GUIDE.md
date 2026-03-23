# 07 — Adaptation Guide

This guide walks you through building your own Claude Code extension system using the patterns from this kit. Follow the steps in order. Each step builds on the previous one. By the end, you will have a functional plugin with skills, commands, agents, and quality loops.

---

## Step 1: Define Your Extension Scope

Before writing any files, decide what your extension system will do.

### Questions to Answer

| Question | Why It Matters |
|----------|---------------|
| What domain does this serve? | Determines skill content and expertise files |
| What workflows will users need? | Determines which skills to build |
| What commands will users type? | Determines your command surface |
| What quality standards matter? | Determines your auditor criteria |
| Will you need meta-prompting? | Determines whether to build a prompt pipeline |
| How much domain expertise is needed? | Determines whether to build expertise skills |

### Scope Template

```markdown
**Domain:** {your domain}
**Core workflows:** {3-5 key things users will do}
**Command surface:** {list of slash commands}
**Quality focus:** {what matters most — structure, content, compliance}
**Meta-prompting:** {yes/no — do users need Claude-to-Claude delegation?}
**Expertise:** {list of domain knowledge areas}
```

### Example

```markdown
**Domain:** Data pipeline development
**Core workflows:** Create ETL pipelines, debug data issues, generate schemas
**Command surface:** /create-pipeline, /debug-data, /create-schema, /audit-pipeline
**Quality focus:** Schema compliance, data validation rules, idempotency
**Expertise:** SQL patterns, Spark optimization, Airflow DAGs
```

---

## Step 2: Design Your Skill Architecture

Skills are the primary extension mechanism. Design them before commands or agents.

### For Each Skill, Decide

1. **Router or simple?** Does it need multiple workflows (router) or is it a single procedure (simple)?
2. **What references?** What domain knowledge does it need?
3. **What context to scan?** What filesystem state should it detect on invocation?
4. **What intake questions?** What does the skill need to know before executing?
5. **What success criteria?** How will the skill know it succeeded?

### Skill Design Worksheet

```markdown
### Skill: {skill-name}

**Type:** Router / Simple
**Purpose:** {one sentence}
**When to use:** {when users should reach for this}

**Context Scan:**
- [ ] Check for existing {artifacts}
- [ ] Detect project type
- [ ] Find handoff files

**Intake Options:**
1. {Primary workflow}
2. {Secondary workflow}
3. {Guidance/help}

**Workflows:**
| Name | Purpose | References Needed |
|------|---------|------------------|
| {workflow-a} | {what it does} | {which references} |
| {workflow-b} | {what it does} | {which references} |

**References:**
| Name | Content | Size Estimate |
|------|---------|--------------|
| {reference-a} | {what knowledge} | {~lines} |
| {reference-b} | {what knowledge} | {~lines} |

**Success Criteria:**
- {measurable criterion 1}
- {measurable criterion 2}
```

### Progressive Disclosure Budget

Before building, estimate your context budget:

| Component | Target | Max |
|-----------|--------|-----|
| SKILL.md (router) | 200-300 lines | 500 lines |
| Each workflow | 50-100 lines | 150 lines |
| Each reference | 50-200 lines | 300 lines |
| Loaded per invocation | ~8-12k tokens | ~15k tokens |

If your SKILL.md exceeds 500 lines, split content into references.

---

## Step 3: Create Your Command Surface

Commands are the user-facing invocation layer. Design them after skills.

### Command Mapping

Map each command to its implementation:

| Command | Type | Delegates To | Tool Restrictions |
|---------|------|-------------|-------------------|
| `/create-{thing}` | Wrapper | `Skill(create-{things})` | Skill + Read + Write + Bash |
| `/audit-{thing}` | Delegation | `Task(thing-auditor)` | Task |
| `/think-about` | Self-contained | None (pure thinking) | None |
| `/research-{topic}` | Self-contained | None (investigation) | Full access |

### Command Design Rules

1. **Wrapper commands:** Under 10 lines. `Invoke the {skill} skill for: $ARGUMENTS`
2. **Delegation commands:** Under 20 lines. Spawn subagent with path argument.
3. **Self-contained commands:** Under 100 lines. Complete logic in the command file.
4. **Thinking commands:** No tool restrictions. Pure reasoning applied to context.

### YAML Frontmatter Checklist

For every command, define:
- [ ] `description` — Clear, specific, shown in `/help`
- [ ] `argument-hint` — What arguments to provide (if any)
- [ ] `allowed-tools` — Tool restrictions (the security boundary)

### Command Families

Group related commands into namespaced subdirectories:

```
commands/
  create-{thing}.md          # /create-{thing}
  audit-{thing}.md           # /audit-{thing}
  think/                     # /think:* namespace
    about-risks.md           # /think:about-risks
    about-trade-offs.md      # /think:about-trade-offs
  investigate/               # /investigate:* namespace
    deep-dive.md             # /investigate:deep-dive
    feasibility.md           # /investigate:feasibility
```

---

## Step 4: Build Your Agent Validators

Agents enforce quality. Build one for each major artifact type.

### Auditor Design Template

For each auditor:

1. **What does it evaluate?** (skills, commands, pipelines, schemas)
2. **What standards does it enforce?** (point to the creation skill's references)
3. **What evaluation areas?** (3-5 named areas with specific checks)
4. **What contextual judgment rules?** (simple vs complex artifact handling)

### Auditor Checklist

- [ ] YAML frontmatter with `tools: Read, Grep, Glob` (read-only)
- [ ] `model: sonnet` (cost-effective)
- [ ] `<role>` with expert identity
- [ ] `<constraints>` with MUST/NEVER/ALWAYS rules (7 is a good number)
- [ ] `<critical_workflow>` — MANDATORY read-before-evaluate sequence
- [ ] `<evaluation_areas>` with named `<area>` sections
- [ ] `<contextual_judgment>` with simple/complex/delegation rules
- [ ] `<output_format>` with severity categories (Critical/Recommendation/Strength/Quick Fix)
- [ ] `<final_step>` with post-audit action options

### Standards Source

Your auditor should read standards from the creation skill, not contain them:

```xml
<critical_workflow>
1. Read @skills/create-{things}/SKILL.md for overview
2. Read @skills/create-{things}/references/{relevant-ref}.md
3. Read the target artifact
4. Evaluate against the patterns found in steps 1-2
"Use ACTUAL patterns from references, not memory."
</critical_workflow>
```

---

## Step 5: Establish Your Meta-Prompting Pipeline (If Applicable)

Not every extension system needs meta-prompting. You need it if:
- Users perform multi-step research-then-implement workflows
- Context windows fill up during exploration before execution begins
- Work products benefit from Claude-to-Claude delegation

### Minimum Viable Pipeline

If you need meta-prompting, start with the simple two-command version:

1. **Create prompt command:** Generates structured prompts saved to `.prompts/`
2. **Run prompt command:** Reads prompt, spawns subagent, archives completed prompt

### Advanced Pipeline

If you need dependency detection, parallel execution, or chain management:

1. Build a `create-meta-prompts` skill with:
   - Intake gate for requirements
   - Prompt type classification (research/plan/do/refine)
   - Dependency detection
   - Execution engine (single/sequential/parallel/DAG)
   - Validation after execution
   - SUMMARY.md generation

### Folder Convention

```
.prompts/
  NNN-topic-purpose/
    topic-purpose.md         # The prompt
    completed/               # Archived after execution
    SUMMARY.md               # Human-scannable summary
```

---

## Step 6: Set Up Quality Loops

The create-audit-heal loop is what turns a collection of files into a living system.

### Implementation Checklist

**Create phase:**
- [ ] Creation skills exist for each extension type
- [ ] Creation skills encode conventions as references
- [ ] Templates exist for common patterns

**Audit phase:**
- [ ] Auditor agents exist for each extension type
- [ ] Auditors read creation skill references (not hardcoded standards)
- [ ] Auditors produce severity-based findings
- [ ] Audit commands delegate to auditors

**Heal phase:**
- [ ] Heal command exists for primary extension type
- [ ] Heal workflow detects failing artifact from context
- [ ] Heal presents before/after diffs
- [ ] Heal requires approval before modifying files
- [ ] Heal documents root cause and discovery method

### Minimum Viable Quality Loop

If you build only one quality loop, build it for skills:

```
/create-{thing}  → Skill(create-{things})  → artifact produced
/audit-{thing}   → Task(thing-auditor)     → findings report
/heal-{thing}    → correction workflow      → artifact updated
```

---

## Step 7: Package as a Plugin

Once your extensions work, package them as a Claude Code plugin.

### Plugin Structure

```
your-plugin/
  .claude-plugin/
    plugin.json              # Manifest
    marketplace.json         # Registry
  commands/
    {all command files}
  skills/
    {all skill directories}
  agents/
    {all agent files}
  docs/
    {system documentation}
```

### Plugin Manifest

Fill in `plugin.json`:
```json
{
  "name": "your-plugin-name",
  "description": "What your plugin provides — be specific",
  "version": "1.0.0",
  "author": { "name": "Your Name" },
  "keywords": ["your", "domain", "keywords"],
  "license": "MIT"
}
```

### Testing

Before distributing:
- [ ] Every command invokes successfully
- [ ] Every skill routes correctly
- [ ] Every agent produces structured findings
- [ ] Tool restrictions work as expected
- [ ] Progressive disclosure loads selectively (not everything at once)
- [ ] Success criteria gate prevents premature completion
- [ ] Handoff/resume cycle works

---

## Quick Start Checklist

For the impatient — the minimum steps to get a working extension system:

### Phase 1: Foundation (30 minutes)

- [ ] Create plugin directory structure (`.claude-plugin/`, `commands/`, `skills/`, `agents/`)
- [ ] Write `plugin.json` and `marketplace.json`
- [ ] Create one simple skill with SKILL.md (use the SKILL.md template)
- [ ] Create one wrapper command that invokes the skill
- [ ] Test: `/your-command` should invoke the skill

### Phase 2: Quality (30 minutes)

- [ ] Create one auditor agent (use the AGENT.md template)
- [ ] Create one audit command that delegates to the agent
- [ ] Test: `/audit-your-thing` should produce findings

### Phase 3: Depth (1-2 hours)

- [ ] Add workflows/ to your skill (progressive disclosure)
- [ ] Add references/ with domain knowledge
- [ ] Add context scan to detect project state
- [ ] Add intake/decision gate to gather requirements
- [ ] Test: skill should route to different workflows based on state

### Phase 4: Lifecycle (30 minutes)

- [ ] Create heal command for your primary extension type
- [ ] Create handoff command (whats-next pattern)
- [ ] Test: full create-audit-heal cycle

### Phase 5: Polish (1 hour)

- [ ] Add command families (namespaced subdirectories)
- [ ] Add success criteria to all skills
- [ ] Add strong modal verbs to all constraints
- [ ] Test all commands end to end
- [ ] Verify tool restrictions work

### You Are Done When

- [ ] Every command works from `/help`
- [ ] Skills route correctly based on context scan
- [ ] Auditors produce actionable findings
- [ ] The create-audit-heal cycle closes the quality loop
- [ ] Progressive disclosure keeps context budgets under control
- [ ] Success criteria prevent premature completion

---

## Source References

> The following files in `sources/taches-cc-resources/` contain the concrete implementations of concepts discussed above.

| Concept | Source File | What to Look For |
|---------|-------------|-----------------|
| Plugin structure | `sources/taches-cc-resources/.claude-plugin/plugin.json` | Minimal plugin manifest |
| Plugin registry | `sources/taches-cc-resources/.claude-plugin/marketplace.json` | Marketplace registration |
| Wrapper command | `sources/taches-cc-resources/commands/create-plan.md` | Thin wrapper delegating to skill |
| Audit command | `sources/taches-cc-resources/commands/audit-skill.md` | Command delegating to auditor |
| Heal command | `sources/taches-cc-resources/commands/heal-skill.md` | Self-healing workflow |
| Router skill | `sources/taches-cc-resources/skills/create-plans/SKILL.md` | Full router with all patterns |
| Simple skill | `sources/taches-cc-resources/skills/setup-ralph/SKILL.md` | Minimal skill structure |
| Auditor agent | `sources/taches-cc-resources/agents/skill-auditor.md` | Full auditor with read-before-evaluate |
| Command family | `sources/taches-cc-resources/commands/consider/` | Namespaced command directory |
| Self-referential creation | `sources/taches-cc-resources/skills/create-agent-skills/SKILL.md` | Skill that creates skills |
| Handoff command | `sources/taches-cc-resources/commands/whats-next.md` | Context handoff generation |
| Meta-prompting pipeline | `sources/taches-cc-resources/skills/create-meta-prompts/SKILL.md` | Full prompt pipeline |
| Domain expertise | `sources/taches-cc-resources/skills/expertise/iphone-apps/SKILL.md` | Domain knowledge skill |
