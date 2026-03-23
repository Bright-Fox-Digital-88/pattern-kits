# 02 — Extension Architecture

This document describes the structural architecture for building Claude Code extension systems: how to organize plugins, compose commands with skills and agents, and design command surfaces. It covers the system layer — how the pieces fit together — not the internals of any single piece.

---

## Plugin Structure

A Claude Code plugin is a directory with a manifest and a registry. The manifest declares what the plugin is. The registry tells Claude Code how to install it.

### Directory Layout

```
your-plugin/
  .claude-plugin/
    plugin.json            # Manifest: name, version, description
    marketplace.json       # Registry: installation source
  commands/                # Slash commands (invoked as /command-name)
    create-thing.md
    audit-thing.md
    consider/              # Namespaced commands (invoked as /consider:name)
      first-principles.md
    research/              # Namespaced commands (invoked as /research:name)
      deep-dive.md
  skills/                  # Autonomous workflow engines
    create-things/
      SKILL.md
      workflows/
      references/
      templates/
  agents/                  # Subagents for quality enforcement
    thing-auditor.md
  docs/                    # System documentation
    how-to-use.md
```

### plugin.json

```json
{
  "name": "your-plugin-name",
  "description": "What this plugin provides",
  "version": "1.0.0",
  "author": { "name": "Your Name", "email": "you@example.com" },
  "repository": "https://github.com/you/your-plugin",
  "license": "MIT",
  "keywords": ["skills", "commands", "agents"]
}
```

### marketplace.json

```json
{
  "name": "your-plugin-name",
  "owner": { "name": "Your Name", "email": "you@example.com" },
  "metadata": { "description": "What this plugin provides", "version": "1.0.0" },
  "plugins": [{
    "name": "your-plugin-name",
    "source": "./",
    "description": "What this plugin provides",
    "version": "1.0.0",
    "strict": true
  }]
}
```

The `strict: true` flag enforces tool restrictions defined in command YAML frontmatter. Without it, tool restrictions are advisory.

### Convention over Configuration

The directory structure IS the API. Files placed in the right directory with the right format are automatically discovered:

| Directory | Discovery Rule | Invocation |
|-----------|---------------|------------|
| `commands/` | `.md` files become slash commands | `/command-name` |
| `commands/namespace/` | Subdirectory creates namespace | `/namespace:command-name` |
| `skills/` | Directories with `SKILL.md` become skills | `Skill(skill-name)` tool |
| `agents/` | `.md` files become subagents | `Task` tool |

No registration code. No configuration files beyond the manifest. Drop a file in the right place and it works.

---

## The Extension Triad

The architecture has three layers with distinct responsibilities. Understanding this separation is the key to building clean extensions.

### Commands: The Invocation Layer

Commands are slash commands that expand as prompts in the current conversation. They are the user-facing surface.

**Characteristics:**
- Defined as markdown files with YAML frontmatter
- Typically < 10 lines for wrapper commands
- Can be self-contained (pure thinking commands) or delegate to skills/agents
- Accept arguments via `$ARGUMENTS` (free-form) or `$1`, `$2` (positional)
- Control tool access via `allowed-tools` in frontmatter

**Command Categories:**

| Category | Purpose | Example | Tool Access |
|----------|---------|---------|-------------|
| Create wrappers | Delegate to creation skills | `/create-plan` | `Skill(create-plans)` |
| Audit wrappers | Delegate to auditor agents | `/audit-skill` | `Task` |
| Mental models | Pure thinking, no tools | `/consider:first-principles` | None specified |
| Research | Investigation with output | `/research:deep-dive` | Full access |
| Utility | Standalone actions | `/whats-next`, `/add-to-todos` | Varies |

### Skills: The Logic Layer

Skills are autonomous workflow engines. They contain the actual intelligence — routing, decision-making, domain knowledge, and step-by-step procedures.

**Characteristics:**
- Directory with `SKILL.md` as entry point (router)
- Progressive disclosure via `workflows/`, `references/`, `templates/`, `scripts/`
- Pure XML structure for semantic parsing
- Context scan on invocation (detect state before acting)
- Intake/decision gates (gather requirements before executing)
- Success criteria at the end

**Skill Types:**

| Type | Characteristics | Example |
|------|----------------|---------|
| Router skill | SKILL.md routes to workflows, 200-500 lines | create-plans, create-agent-skills |
| Simple skill | Self-contained SKILL.md, < 200 lines | setup-ralph |
| Domain expertise | Reference library for other skills | expertise/iphone-apps |

### Agents: The Quality Layer

Agents are specialized subagents that run in isolated contexts with restricted tool access. They evaluate artifacts but cannot modify them.

**Characteristics:**
- Single markdown file with YAML frontmatter
- Read-only tools: `Read, Grep, Glob`
- Run as subagents via `Task` tool (separate context window)
- Cannot interact with users (no `AskUserQuestion`)
- Produce structured reports with severity-based findings
- Read best practices fresh before evaluating (not from memory)

### How They Compose

```
User types: /create-plan build an auth system

  Command Layer (create-plan.md)
  ├── YAML: allowed-tools: Skill(create-plans), Read, Bash, Write
  └── Body: "Invoke the create-plans skill for: $ARGUMENTS"
        │
        v
  Skill Layer (create-plans/SKILL.md)
  ├── Context scan: detect git repo, existing planning files
  ├── Intake gate: "What planning level do you need?"
  ├── Routing: user selects → load workflow
  ├── Workflow: step-by-step with references loaded on demand
  └── Output: PLAN.md written to disk
        │
        v
  User types: /audit-skill skills/create-plans

  Command Layer (audit-skill.md)
  └── Body: "Invoke the skill-auditor subagent to audit..."
        │
        v
  Agent Layer (skill-auditor.md)
  ├── Read create-agent-skills references (fresh standards)
  ├── Read the target skill
  ├── Evaluate against standards
  └── Return: severity-based findings report
```

---

## Command Design Patterns

### YAML Frontmatter Schema

Every command starts with YAML frontmatter that controls its behavior:

```yaml
---
description: Clear, specific description shown in /help
argument-hint: [what arguments to provide]
allowed-tools:
  - Skill(skill-name)        # Invoke a specific skill
  - Read                      # Read files
  - Write                     # Write files
  - Edit                      # Edit files
  - Bash                      # Run bash commands
  - Bash(git add:*)           # Restricted bash (pattern matching)
  - Task                      # Spawn subagents
  - Grep                      # Search files
  - Glob                      # Find files
  - SequentialThinking        # Extended reasoning
  - AskUserQuestion           # Ask the user
name: optional-override-name  # Override filename-based name
---
```

The `allowed-tools` field is the primary security mechanism. It determines what the command can do:

| Pattern | Effect |
|---------|--------|
| Omitted entirely | All tools available |
| `Skill(name)` | Only the named skill (plus listed tools) |
| `Read, Grep, Glob` | Read-only access |
| `SequentialThinking` | Pure reasoning, no file access |
| `Bash(git add:*)` | Restricted bash patterns |

### Argument Handling

Commands accept arguments in two forms:

**Free-form** (`$ARGUMENTS`):
```yaml
---
description: Debug an issue
argument-hint: [issue description]
---

Debug the following issue: $ARGUMENTS
```

**Positional** (`$1`, `$2`, `$3`):
```yaml
---
description: Review a pull request
argument-hint: [pr-number] [priority] [reviewer]
---

Review PR $1 with priority $2 for reviewer $3
```

**Optional arguments** — many commands work with or without arguments:
```xml
<objective>
Apply first principles thinking to $ARGUMENTS (or the current discussion if no arguments provided).
</objective>
```

### The Wrapper Pattern

The most common command pattern — a thin wrapper that delegates to a skill:

```yaml
---
description: Create hierarchical project plans for solo agentic development
argument-hint: [what to plan]
allowed-tools:
  - Skill(create-plans)
  - Read
  - Bash
  - Write
---

Invoke the create-plans skill for: $ARGUMENTS
```

This is a complete command. One line of body. All intelligence lives in the skill.

### The Delegation Pattern

For commands that delegate to agents (subagents running in isolated contexts):

```yaml
---
description: Audit skill for compliance and best practices
argument-hint: <skill-path>
---

<objective>
Invoke the skill-auditor subagent to audit the skill at $ARGUMENTS
</objective>

<process>
1. Invoke skill-auditor subagent
2. Pass skill path: $ARGUMENTS
3. Subagent evaluates and returns findings
</process>

<success_criteria>
- Subagent invoked successfully
- Arguments passed correctly to subagent
</success_criteria>
```

### Dynamic Context Loading

Commands can execute bash commands at expansion time using the `!` prefix with backtick-quoted commands. Output is injected into the prompt before Claude processes it:

```markdown
Here are the recent prompts:
!`ls -t ./.prompts/*.md | head -5`

Current git status:
!`git status --short`

Current timestamp:
!`date "+%Y-%m-%d %H:%M"`
```

This makes commands state-aware without requiring Claude to make tool calls first.

### Command Families

Related commands can be grouped into namespaced families using subdirectories:

**Consider commands** (`commands/consider/`):
Pure thinking frameworks — no tools, no file operations. All follow the same structure: `<objective>`, `<process>`, `<output_format>`, `<success_criteria>`.

**Research commands** (`commands/research/`):
Investigation frameworks with intake gates, structured output, file artifacts, and machine-parseable `<claude_context>` metadata.

```
commands/
  consider/
    first-principles.md     # /consider:first-principles
    inversion.md            # /consider:inversion
    pareto.md               # /consider:pareto
  research/
    deep-dive.md            # /research:deep-dive
    feasibility.md          # /research:feasibility
    landscape.md            # /research:landscape
```

---

## File Organization Conventions

### Naming

| Element | Convention | Example |
|---------|-----------|---------|
| Commands | `kebab-case.md` | `create-plan.md` |
| Skills | `kebab-case/SKILL.md` | `create-plans/SKILL.md` |
| Agents | `kebab-case.md` | `skill-auditor.md` |
| Workflows | `kebab-case.md` in `workflows/` | `create-new-skill.md` |
| References | `kebab-case.md` in `references/` | `skill-structure.md` |
| Namespaces | Subdirectory in `commands/` | `consider/`, `research/` |

### Skill Directory Structure

```
skill-name/
  SKILL.md              # Router + principles (ALWAYS loaded)
  workflows/            # Step-by-step procedures (FOLLOW when selected)
    workflow-a.md
    workflow-b.md
  references/           # Domain knowledge (READ when needed)
    topic-a.md
    topic-b.md
  templates/            # Output structures (COPY + FILL)
    output-template.md
  scripts/              # Executable code (EXECUTE when needed)
    setup.sh
```

### Project-Level Conventions

Extensions create per-project artifacts in standard locations:

| Location | Purpose |
|----------|---------|
| `.prompts/` | Meta-prompting pipeline artifacts |
| `.planning/` | Planning hierarchy (BRIEF, ROADMAP, phases) |
| `TO-DOS.md` | Deferred work items |
| `whats-next.md` | Session handoff document |
| `.continue-here.md` | Resume state for interrupted work |

---

## Composition Patterns

### Skill Chaining

One skill can reference another skill's output. The create-plans skill consumes domain expertise skills:

```
1. create-plans/SKILL.md scans for available expertise
2. User confirms domain: "Load iPhone app expertise?"
3. Skill reads expertise/iphone-apps/SKILL.md (~5k tokens)
4. For specific phases, loads selective references (~3-7k tokens)
5. Plans incorporate domain knowledge
```

### Command-to-Skill-to-Agent Pipeline

The full create-audit-heal loop composes all three layers:

```
/create-agent-skill → Skill(create-agent-skills) → produces skill files
/audit-skill → Task(skill-auditor) → produces findings report
/heal-skill → reads findings, applies corrections → updates skill files
```

### Parallel Agent Execution

Multiple agents can be spawned in a single message for true parallelism:

```
Spawn ALL Task agents in a SINGLE message:
- Task 1: Run prompt A
- Task 2: Run prompt B
- Task 3: Run prompt C
```

This is critical for the meta-prompting pipeline where independent prompts execute concurrently.

---

## Source References

> The following files in `sources/taches-cc-resources/` contain the concrete implementations of concepts discussed above.

| Concept | Source File | What to Look For |
|---------|-------------|-----------------|
| Plugin manifest | `sources/taches-cc-resources/.claude-plugin/plugin.json` | Minimal plugin metadata |
| Marketplace registry | `sources/taches-cc-resources/.claude-plugin/marketplace.json` | Installation source and strict mode |
| Extension triad overview | `sources/taches-cc-resources/README.md` | System overview with all three layers |
| Wrapper command | `sources/taches-cc-resources/commands/create-plan.md` | 6-line command delegating to skill |
| Agent delegation | `sources/taches-cc-resources/commands/audit-skill.md` | Command spawning auditor subagent |
| YAML frontmatter | `sources/taches-cc-resources/commands/create-prompt.md` | Full frontmatter with tool restrictions |
| Dynamic context | `sources/taches-cc-resources/commands/run-prompt.md` | `!` prefix for bash output injection |
| Arguments pattern | `sources/taches-cc-resources/skills/create-slash-commands/SKILL.md` | `arguments_intelligence` section |
| Consider commands | `sources/taches-cc-resources/commands/consider/first-principles.md` | Pure thinking command structure |
| Research commands | `sources/taches-cc-resources/commands/research/deep-dive.md` | Research with intake gate and claude_context |
| Mental model family | `sources/taches-cc-resources/commands/consider/inversion.md` | Consistent consider command structure |
| Skill directory layout | `sources/taches-cc-resources/skills/create-plans/` | Full skill with workflows, references, templates |
| Agent tool restriction | `sources/taches-cc-resources/agents/skill-auditor.md` | `tools: Read, Grep, Glob` in frontmatter |
| Command namespacing | `sources/taches-cc-resources/commands/consider/` | Directory-based namespace for 12 commands |
