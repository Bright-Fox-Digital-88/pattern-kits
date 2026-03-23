---
description: {Clear, specific description shown in /help — what this command does}
argument-hint: [{what arguments to provide}]
allowed-tools:
  - Skill({skill-name})
  - Read
  - Bash
  - Write
---

<!-- INSTRUCTIONS: This is a wrapper command template.
     Choose ONE of the patterns below and delete the others.
-->

<!-- PATTERN A: Wrapper command (delegates to skill)
     Use when: Logic lives in a skill. Command is just invocation.
     Typical size: 1-3 lines of body.
-->

Invoke the {skill-name} skill for: $ARGUMENTS

<!-- PATTERN B: Delegation command (spawns subagent)
     Use when: Work should run in isolated context (auditing, execution).
     Change allowed-tools to: Task
-->

<!--
<objective>
Invoke the {agent-name} subagent to {action} the {target} at $ARGUMENTS
</objective>

<process>
1. Invoke {agent-name} subagent
2. Pass target path: $ARGUMENTS
3. Subagent {performs action} and returns findings
</process>

<success_criteria>
- Subagent invoked successfully
- Arguments passed correctly to subagent
</success_criteria>
-->

<!-- PATTERN C: Self-contained command (pure thinking)
     Use when: No tools needed, just structured reasoning.
     Remove allowed-tools from frontmatter entirely.
-->

<!--
<objective>
Apply {framework/methodology} to $ARGUMENTS (or the current discussion if no arguments provided).
</objective>

<process>
1. {Step 1 of the thinking framework}
2. {Step 2}
3. {Step 3}
4. {Step 4}
</process>

<output_format>
**{Section 1}:**
{What to include}

**{Section 2}:**
{What to include}

**{Section 3}:**
{What to include}
</output_format>

<success_criteria>
- {What good application of this framework looks like}
- {Measurable quality criterion}
</success_criteria>
-->

<!-- PATTERN D: Self-contained command with intake gate
     Use when: Command needs to gather context before executing.
     Keep allowed-tools with full access.
-->

<!--
<objective>
{What this command does with $ARGUMENTS}
</objective>

<intake_gate>
If $ARGUMENTS is empty or insufficient:
1. Analyze conversation context
2. Ask 2-3 targeted questions about genuine gaps
3. Present decision gate: Proceed / Ask more / Add context
4. Loop until "Proceed" selected
</intake_gate>

<process>
1. {Step 1}
2. {Step 2}
3. {Step 3}
</process>

<output_format>
{Expected output structure}
</output_format>

<artifact_output>
Save to: {file path convention}
</artifact_output>

<success_criteria>
- {Criterion 1}
- {Criterion 2}
</success_criteria>
-->
