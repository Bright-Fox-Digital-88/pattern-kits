<!-- INSTRUCTIONS: This is a workflow template for a skill's workflows/ subdirectory.
     - Replace all {placeholders} with your content
     - This file is loaded ON DEMAND when the skill's router selects it
     - Keep under 150 lines — move domain knowledge to references/
     - Reference specific reference files when deep knowledge is needed
-->

<title>{Workflow Name}</title>

<references_to_load>
Read these BEFORE proceeding:
- references/{relevant-reference-1}.md
- references/{relevant-reference-2}.md
</references_to_load>

<prerequisites>
Before starting this workflow, verify:
- {Prerequisite 1 — e.g., "Git repository initialized"}
- {Prerequisite 2 — e.g., "Project directory exists"}
- {Prerequisite 3 — e.g., "Required input files present"}
</prerequisites>

<steps>

<step_1>
<title>{First Step Title}</title>

{Clear instructions for what to do in this step.}

{Use specific commands, file paths, and examples where helpful:}
```bash
# Example command
{command} {arguments}
```

**Gate:** {What must be true before proceeding to step 2}
</step_1>

<step_2>
<title>{Second Step Title}</title>

{Instructions for step 2.}

{If this step has conditional paths:}
- **If {condition A}:** {Do this}
- **If {condition B}:** {Do this instead}
- **If {condition C}:** {Handle this edge case}

**Gate:** {What must be true before proceeding to step 3}
</step_2>

<step_3>
<title>{Third Step Title}</title>

{Instructions for step 3.}

{If this step produces output:}
- Output location: `{path/to/output}`
- Output format: {description}
- Use template: `templates/{template-name}.md` if available

**Gate:** {What must be true before proceeding}
</step_3>

<step_4>
<title>Verify and Complete</title>

Verify all success criteria:
- [ ] {Criterion 1 from the workflow}
- [ ] {Criterion 2}
- [ ] {Criterion 3}
- [ ] Output exists and is non-empty

If any criterion fails, return to the relevant step.

**CRITICAL: Do NOT mark this workflow as complete until all criteria pass.**
</step_4>

</steps>

<output>
**Expected output:**
- {File or artifact 1}: `{path}`
- {File or artifact 2}: `{path}` (if applicable)

**Output validation:**
- {How to verify the output is correct}
</output>
