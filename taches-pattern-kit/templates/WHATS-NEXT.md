<!-- INSTRUCTIONS: This is a context handoff template.
     - Generate at end of session with /whats-next
     - Load at start of next session with @whats-next.md
     - OVERWRITE each time (snapshot, not log)
     - DELETE when work is complete
     - Prioritize PRECISION over brevity — capture everything
-->

<original_task>
{What was initially requested — the precise scope.
NOT scope creep. NOT what it evolved into.
The original ask, as close to verbatim as possible.}
</original_task>

<work_completed>
{Everything accomplished with specific references:}

- {Artifact 1}: {path/to/file} — {what was done}
- {Artifact 2}: {path/to/file} — {what was done}
- {Decision made}: {what was decided and why}
- {Commit}: {hash if applicable} — {what it contains}
</work_completed>

<work_remaining>
{Actionable steps with precise locations:}

1. {Step 1}: {what to do} in `{file path}:{line range}`
2. {Step 2}: {what to do} — depends on Step 1
3. {Step 3}: {what to do}
4. {Validation}: {verification steps needed after implementation}
</work_remaining>

<attempted_approaches>
{What was tried, including failures — this prevents repeating dead ends:}

- {Approach A}: {what was tried} — {failed because / didn't work because}
- {Approach B}: {what was tried} — {partially worked but had limitation}
- {Dead end}: {path not to pursue again and why}
</attempted_approaches>

<critical_context>
{Decisions, constraints, discoveries that the next session MUST know:}

- {Key trade-off}: chose {X} over {Y} because {reason}
- {Constraint}: must use {library/tool} version >= {version}
- {Discovery}: {something learned during work that affects approach}
- {Environment}: {relevant environment details}
- {Gotcha}: {non-obvious detail that caused issues}
</critical_context>

<current_state>
{Status of all deliverables:}

- {Deliverable 1}: {percentage}% complete ({what remains})
- {Deliverable 2}: {status} ({details})
- {Tests}: {X} of {Y} passing
- {Temporary workaround}: {location and what it does}
- {Config}: {status — finalized/temporary/needs review}
</current_state>
