---
name: {skill-name}
description: {What this skill does}. Use when {when to use it}. {What it produces or achieves}.
---

<!-- INSTRUCTIONS: This is a router skill template.
     - Replace all {placeholders} with your content
     - Remove sections you don't need (conditional tags)
     - Keep SKILL.md under 500 lines
     - Use pure XML tags for structure, markdown for formatting within tags
     - DO NOT use markdown headings (##, ###) in the body
-->

<essential_principles>
  <principle name="{principle-1-name}">
    {Core rule that ALWAYS applies, stated with strong modal verbs (MUST, NEVER, ALWAYS).}
  </principle>
  <principle name="{principle-2-name}">
    {Another core rule. Keep to 2-4 principles maximum.}
  </principle>
  <principle name="progressive_disclosure">
    Load only the references needed for the current workflow. NEVER load all references at once.
  </principle>
</essential_principles>

<context_scan>
```bash
# Detect existing state — customize these commands for your domain
ls -la ./{relevant-directory}/ 2>/dev/null
find . -name ".continue-here.md" -type f 2>/dev/null
# Detect project type
find . -maxdepth 2 -type f 2>/dev/null | grep -E '\.({ext1}|{ext2})$' | head -5
```
</context_scan>

<intake>
Present scan findings, then ask:

What would you like to do?

1. {Primary workflow — most common action}
2. {Secondary workflow — second most common}
3. {Tertiary workflow — less common}
4. Get guidance on {domain}

**Wait for response before proceeding.**
</intake>

<routing>
| Response | Workflow |
|----------|----------|
| 1, "{keyword}" | `workflows/{primary-workflow}.md` |
| 2, "{keyword}" | `workflows/{secondary-workflow}.md` |
| 3, "{keyword}" | `workflows/{tertiary-workflow}.md` |
| 4, "guidance", "help" | `workflows/get-guidance.md` |

**After reading the workflow, follow it exactly.**
</routing>

<reference_index>
All in `references/`:

**{Category A}:** {reference-a}.md - {what knowledge it contains}
**{Category B}:** {reference-b}.md - {what knowledge it contains}
**{Category C}:** {reference-c}.md - {what knowledge it contains}
**Always relevant:** {core-reference}.md - {fundamental knowledge}
</reference_index>

<workflows_index>
| Workflow | Purpose |
|----------|---------|
| {primary-workflow}.md | {What it does} |
| {secondary-workflow}.md | {What it does} |
| {tertiary-workflow}.md | {What it does} |
| get-guidance.md | Design advice and best practices |
</workflows_index>

<!-- Optional: Include if this skill produces files from templates -->
<!--
<templates_index>
| Template | Purpose |
|----------|---------|
| {template-a}.md | {What output it structures} |
| {template-b}.md | {What output it structures} |
</templates_index>
-->

<success_criteria>
- Context scan runs before intake
- Appropriate workflow selected based on current state
- {Domain-specific criterion 1}
- {Domain-specific criterion 2}
- {Domain-specific criterion 3}
- References loaded selectively (not all at once)

**CRITICAL: Do NOT mark this task as complete until every item above is verified.**
</success_criteria>
