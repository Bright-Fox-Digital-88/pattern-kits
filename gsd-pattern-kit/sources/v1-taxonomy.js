// ============================================================================
// GSD Dashboard v2 - Core Data
// Extracted from v1 inline data model
// ============================================================================

window.GSD_DATA = window.GSD_DATA || {};

// ----- AGENTS -----
window.GSD_DATA.agents = [
  {
    id: 'gsd-codebase-mapper', name: 'Codebase Mapper', color: 'cyan', lines: 765,
    role: 'Explores a codebase for a specific focus area and writes analysis documents to .planning/codebase/.',
    tools: ['Read','Bash','Grep','Glob','Write'],
    deniedTools: ['Edit','WebSearch','WebFetch','Context7'],
    modes: ['tech','arch','quality','concerns'],
    keyDesign: 'Context reduction pattern: writes directly to disk instead of returning data to orchestrator.',
    upstream: ['map-codebase orchestrator'],
    downstream: ['gsd-planner','gsd-executor'],
    outputs: ['STACK.md','INTEGRATIONS.md','ARCHITECTURE.md','STRUCTURE.md','CONVENTIONS.md','TESTING.md','CONCERNS.md'],
    quote: 'WRITE DOCUMENTS DIRECTLY. Do not return findings to orchestrator. The whole point is reducing context transfer.',
    techniques: ['Motivation engineering via why_this_matters','Bash exploration scripts per focus area','Parameterized agent (4 modes)']
  },
  {
    id: 'gsd-debugger', name: 'Debugger', color: 'orange', lines: 1202,
    role: 'Investigates bugs using systematic scientific method, manages persistent debug sessions, handles checkpoints.',
    tools: ['Read','Write','Edit','Bash','Grep','Glob','WebSearch'],
    deniedTools: ['WebFetch','Context7'],
    modes: ['symptoms_prefilled','find_root_cause_only','find_and_fix'],
    keyDesign: 'Methodology-first prompt: ~50% is debugging methodology (philosophy, hypothesis testing, investigation techniques).',
    upstream: ['debug command','diagnose-issues workflow'],
    downstream: ['debug files','plan-phase --gaps','code fixes'],
    outputs: ['.planning/debug/{slug}.md'],
    quote: 'Assume your fix is wrong until proven otherwise. This isn\'t pessimism -- it\'s professionalism.',
    techniques: ['Falsifiability requirement','Immutable/append-only file sections','Cognitive bias inoculation table','Research vs Reasoning decision tree']
  },
  {
    id: 'gsd-executor', name: 'Executor', color: 'yellow', lines: 470,
    role: 'Executes PLAN.md files atomically, creating per-task commits, handling deviations, and producing SUMMARY.md.',
    tools: ['Read','Write','Edit','Bash','Grep','Glob'],
    deniedTools: ['WebSearch','WebFetch','Context7'],
    modes: ['Pattern A (autonomous)','Pattern B (checkpoints)','Pattern C (continuation)'],
    keyDesign: 'Deviation rules as graduated autonomy: 4 rules ranked from auto-fix to ask-human.',
    upstream: ['execute-phase orchestrator','gsd-planner (PLAN.md)'],
    downstream: ['gsd-verifier','gsd-planner (gap closure)','gsd-integration-checker'],
    outputs: ['SUMMARY.md','per-task git commits','STATE.md updates'],
    quote: 'Plans are prompts, not documents that become prompts.',
    techniques: ['Authentication gates as checkpoints','Per-task atomic commits','Self-check protocol','3 auto-fix attempt limit']
  },
  {
    id: 'gsd-integration-checker', name: 'Integration Checker', color: 'blue', lines: 444,
    role: 'Verifies that phases work together as a system. Focus on connections, not existence.',
    tools: ['Read','Bash','Grep','Glob'],
    deniedTools: ['Write','Edit','WebSearch','Context7'],
    modes: [],
    keyDesign: 'Read-only agent: purely diagnostic, finds problems but doesn\'t fix them.',
    upstream: ['milestone auditor','gsd-executor (SUMMARY.md)'],
    downstream: ['milestone auditor','gsd-planner --gaps'],
    outputs: ['Structured wiring report (YAML)'],
    quote: 'Existence does not equal Integration.',
    techniques: ['Three-category wiring taxonomy (CONNECTED/IMPORTED_NOT_USED/ORPHANED)','Bidirectional checking','Bash function verification library']
  },
  {
    id: 'gsd-phase-researcher', name: 'Phase Researcher', color: 'cyan', lines: 562,
    role: 'Answers "What do I need to know to PLAN this phase well?" Produces RESEARCH.md for the planner.',
    tools: ['Read','Write','Bash','Grep','Glob','WebSearch','WebFetch','Context7'],
    deniedTools: ['Edit'],
    modes: [],
    keyDesign: 'Epistemological rigor: three-tier confidence system (HIGH/MEDIUM/LOW) tied to source quality.',
    upstream: ['plan-phase orchestrator','research-phase command'],
    downstream: ['gsd-planner'],
    outputs: ['RESEARCH.md'],
    quote: 'Training data is 6-18 months stale. Treat pre-existing knowledge as hypothesis, not fact.',
    techniques: ['Training Data = Hypothesis philosophy','Negative claim verification','Nyquist-Shannon applied to AI code generation','Don\'t Hand-Roll section']
  },
  {
    id: 'gsd-plan-checker', name: 'Plan Checker', color: 'green', lines: 745,
    role: 'Verifies plans WILL achieve the phase goal, not just that they look complete. Pre-execution QA gate.',
    tools: ['Read','Bash','Glob','Grep'],
    deniedTools: ['Write','Edit','WebSearch','Context7'],
    modes: [],
    keyDesign: 'Eight verification dimensions: Req Coverage, Task Completeness, Dependency, Key Links, Scope, Verification, Context, Nyquist.',
    upstream: ['plan-phase orchestrator','gsd-planner'],
    downstream: ['gsd-planner (revision mode)'],
    outputs: ['Structured VERIFICATION PASSED or ISSUES FOUND'],
    quote: 'Plan completeness =/= Goal achievement',
    techniques: ['Goal-backward plan verification','Scope as quality metric (2-3 tasks target)','Context compliance verification','YAML structured issue format']
  },
  {
    id: 'gsd-planner', name: 'Planner', color: 'green', lines: 1195,
    role: 'Creates executable phase plans with task breakdown, dependency analysis, and goal-backward verification.',
    tools: ['Read','Write','Bash','Glob','Grep','WebFetch','Context7'],
    deniedTools: ['Edit','WebSearch'],
    modes: ['standard','gap_closure','revision'],
    keyDesign: 'Quality degradation curve: 0-30% PEAK, 30-50% GOOD, 50-70% DEGRADING, 70%+ POOR. Plans sized to ~50% context.',
    upstream: ['plan-phase orchestrator','CONTEXT.md','RESEARCH.md','codebase docs','VERIFICATION.md (gaps)','plan-checker (revision)'],
    downstream: ['gsd-executor','gsd-plan-checker','gsd-verifier'],
    outputs: ['PLAN.md files with YAML frontmatter'],
    quote: 'Plans are prompts, not documents that become prompts.',
    techniques: ['Plans as prompts','Specificity test','Anti-enterprise filter','History digest pattern','Wave assignment algorithm']
  },
  {
    id: 'gsd-project-researcher', name: 'Project Researcher', color: 'cyan', lines: 622,
    role: 'Answers "What does this domain ecosystem look like?" Writes research files for roadmap creation.',
    tools: ['Read','Write','Bash','Grep','Glob','WebSearch','WebFetch','Context7'],
    deniedTools: ['Edit'],
    modes: ['Ecosystem','Feasibility','Comparison'],
    keyDesign: 'Parallel execution, deferred commit: writes but doesn\'t commit, synthesizer commits atomically.',
    upstream: ['new-project orchestrator','new-milestone'],
    downstream: ['gsd-research-synthesizer'],
    outputs: ['STACK.md','FEATURES.md','ARCHITECTURE.md','PITFALLS.md'],
    quote: 'Be comprehensive but opinionated. "Use X because Y" not "Options are X, Y, Z."',
    techniques: ['Anti-features as deliverable','Three-mode research agent','Phase-specific pitfall warnings']
  },
  {
    id: 'gsd-research-synthesizer', name: 'Research Synthesizer', color: 'purple', lines: 240,
    role: 'Reads outputs from 4 parallel researcher agents and synthesizes into cohesive SUMMARY.md.',
    tools: ['Read','Write','Bash'],
    deniedTools: ['Grep','Glob','Edit','WebSearch','WebFetch','Context7'],
    modes: [],
    keyDesign: 'Minimal agent (240 lines) with pure aggregation function. Commit point for research pipeline.',
    upstream: ['new-project orchestrator','4x gsd-project-researcher'],
    downstream: ['gsd-roadmapper'],
    outputs: ['research/SUMMARY.md'],
    quote: 'Synthesized, not concatenated -- Findings are integrated, not just copied.',
    techniques: ['Fan-in aggregation','Commit delegation pattern','Research flags as output']
  },
  {
    id: 'gsd-roadmapper', name: 'Roadmapper', color: 'purple', lines: 643,
    role: 'Creates project roadmaps that map requirements to phases with goal-backward success criteria.',
    tools: ['Read','Write','Bash','Glob','Grep'],
    deniedTools: ['Edit','WebSearch','WebFetch','Context7'],
    modes: [],
    keyDesign: '100% coverage validation: every v1 requirement must map to exactly one phase.',
    upstream: ['new-project orchestrator','PROJECT.md','REQUIREMENTS.md','research/SUMMARY.md'],
    downstream: ['gsd-planner','gsd-plan-checker','gsd-verifier','gsd-executor'],
    outputs: ['ROADMAP.md','STATE.md','updated REQUIREMENTS.md'],
    quote: 'Derive phases from requirements. Don\'t impose structure.',
    techniques: ['Coverage as hard gate','Anti-enterprise encoding','Decimal phases for insertions','Write-first, return-second']
  },
  {
    id: 'gsd-verifier', name: 'Verifier', color: 'green', lines: 559,
    role: 'Verifies that a phase achieved its GOAL, not just completed its TASKS. Post-execution adversarial checker.',
    tools: ['Read','Write','Bash','Grep','Glob'],
    deniedTools: ['Edit','WebSearch','Context7'],
    modes: ['initial','re-verification'],
    keyDesign: 'Three-level artifact verification: EXISTS -> SUBSTANTIVE (not a stub) -> WIRED (imported and used).',
    upstream: ['verify-phase workflow','PLAN.md','SUMMARY.md','ROADMAP.md','REQUIREMENTS.md'],
    downstream: ['gsd-planner --gaps','orchestrator'],
    outputs: ['VERIFICATION.md'],
    quote: 'Do NOT trust SUMMARY.md claims. SUMMARYs document what Claude SAID it did. You verify what ACTUALLY exists.',
    techniques: ['Adversarial verification','Three-level artifact check','Stub detection catalog','YAML gap specification']
  }
];

// ----- COMMANDS -----
window.GSD_DATA.commands = [
  { name: 'new-project', category: 'Project Lifecycle', workflow: 'new-project', description: 'Initialize a new project with deep context gathering', agents: 'Up to 10 agents', flow: 'questioning -> research -> requirements -> roadmap' },
  { name: 'map-codebase', category: 'Project Lifecycle', workflow: 'map-codebase', description: 'Analyze codebase with parallel mapper agents', agents: '4 parallel mappers', flow: 'spawn 4 agents -> collect -> verify -> commit' },
  { name: 'discuss-phase', category: 'Phase Planning', workflow: 'discuss-phase', description: 'Capture user vision and context as CONTEXT.md', agents: 'None (direct)', flow: 'questioning -> write CONTEXT.md' },
  { name: 'list-phase-assumptions', category: 'Phase Planning', workflow: 'list-phase-assumptions', description: 'Surface Claude\'s thinking before commitment', agents: 'None', flow: 'analyze -> present assumptions' },
  { name: 'research-phase', category: 'Phase Planning', workflow: 'research-phase', description: 'Investigate ecosystem for phase planning', agents: '1 researcher', flow: 'research -> write RESEARCH.md' },
  { name: 'plan-phase', category: 'Phase Planning', workflow: 'plan-phase', description: 'Create executable phase plans with revision loop', agents: '2-7 agents', flow: 'research -> plan -> check -> revision (max 3)' },
  { name: 'execute-phase', category: 'Execution', workflow: 'execute-phase', description: 'Wave-based parallel plan execution', agents: 'N+1+ agents', flow: 'group waves -> parallel execution -> verify' },
  { name: 'quick', category: 'Execution', workflow: 'quick', description: 'Lightweight planner+executor for ad-hoc tasks', agents: '2-4 agents', flow: 'plan -> execute (abbreviated)' },
  { name: 'verify-work', category: 'Verification', workflow: 'verify-work', description: 'Conversational UAT testing with auto-diagnosis', agents: 'Variable', flow: 'test -> diagnose -> plan gaps -> execute fixes' },
  { name: 'audit-milestone', category: 'Milestone Management', workflow: 'audit-milestone', description: '3-source cross-reference milestone audit', agents: '1+ (integration checker)', flow: 'aggregate -> check integration -> cross-reference' },
  { name: 'plan-milestone-gaps', category: 'Milestone Management', workflow: 'plan-milestone-gaps', description: 'Create phases from audit gaps', agents: '1 planner', flow: 'analyze gaps -> create phases' },
  { name: 'complete-milestone', category: 'Milestone Management', workflow: 'complete-milestone', description: 'Archive milestone, tag git, evolve PROJECT.md', agents: 'None', flow: 'archive -> tag -> evolve' },
  { name: 'new-milestone', category: 'Milestone Management', workflow: 'new-milestone', description: 'Initialize next milestone cycle', agents: 'Up to 6', flow: 'mirrors new-project for brownfield continuation' },
  { name: 'add-phase', category: 'Roadmap Management', workflow: 'add-phase', description: 'Append sequential integer phase to roadmap', agents: 'None', flow: 'gsd-tools CLI operation' },
  { name: 'insert-phase', category: 'Roadmap Management', workflow: 'insert-phase', description: 'Insert decimal phase between existing phases', agents: 'None', flow: 'create decimal phase (e.g., 72.1)' },
  { name: 'remove-phase', category: 'Roadmap Management', workflow: 'remove-phase', description: 'Delete phase and renumber subsequent', agents: 'None', flow: 'delete + renumber' },
  { name: 'pause-work', category: 'Session Management', workflow: 'pause-work', description: 'Create handoff file + WIP commit', agents: 'None', flow: 'write .continue-here.md + commit' },
  { name: 'resume-work', category: 'Session Management', workflow: 'resume-project', description: 'Restore context and route to next action', agents: 'None', flow: 'detect state -> route to action', note: 'Name mismatch: command=resume-work, workflow=resume-project' },
  { name: 'progress', category: 'Progress Tracking', workflow: 'progress', description: 'Situational awareness dashboard with intelligent routing', agents: 'None', flow: 'generate progress -> route (A-F)' },
  { name: 'add-todo', category: 'Todo Management', workflow: 'add-todo', description: 'Capture idea with context from conversation', agents: 'None', flow: 'extract -> infer area -> check dupes -> create' },
  { name: 'check-todos', category: 'Todo Management', workflow: 'check-todos', description: 'List, select, and route todos to action', agents: 'None', flow: 'list -> select -> offer actions' },
  { name: 'debug', category: 'Debugging', workflow: null, description: 'Scientific method debugging with persistent state', agents: '1+ debugger', flow: 'gather symptoms -> spawn debugger -> handle returns', note: 'Inline orchestration, no workflow file' },
  { name: 'settings', category: 'Configuration', workflow: 'settings', description: 'Interactive 7-question configuration', agents: 'None', flow: '7 questions -> write config.json' },
  { name: 'set-profile', category: 'Configuration', workflow: 'set-profile', description: 'Quick model profile switch', agents: 'None', flow: 'switch quality/balanced/budget' },
  { name: 'help', category: 'Utility', workflow: 'help', description: 'Static command reference output', agents: 'None', flow: 'output reference' },
  { name: 'update', category: 'Utility', workflow: 'update', description: 'Check npm versions and update', agents: 'None', flow: 'check -> show changelog -> confirm -> install' },
  { name: 'cleanup', category: 'Utility', workflow: 'cleanup', description: 'Archive completed milestone phase directories', agents: 'None', flow: 'find completed -> archive' },
  { name: 'health', category: 'Utility', workflow: 'health', description: 'Validate .planning/ integrity with optional --repair', agents: 'None', flow: 'validate -> report -> optionally repair' },
  { name: 'join-discord', category: 'Utility', workflow: null, description: 'Output Discord invite link', agents: 'None', flow: 'static output', note: 'Self-contained, no workflow' },
  { name: 'reapply-patches', category: 'Utility', workflow: null, description: 'Merge user modifications after GSD update', agents: 'None', flow: 'merge backed-up changes', note: 'Self-contained, no workflow' }
];

// ----- ORCHESTRATION -----
window.GSD_DATA.orchestration = {
  patterns: [
    { name: 'Command-Workflow-Agent Delegation', description: 'Three-layer routing: Commands (UI) -> Workflows (orchestration) -> Agents (expertise). Thin templates, rich agents.' },
    { name: 'Wave-Based Parallelization', description: 'Plans declare dependency waves at planning time. Parallel within waves, sequential across. Pre-computed at planning, not runtime.' },
    { name: 'Fan-In Synthesis', description: '4 parallel researchers -> 1 synthesizer. Researchers write but don\'t commit. Synthesizer aggregates and commits atomically.' },
    { name: 'Parameterized Agents', description: 'Single definitions serve multiple modes via flags. Debugger: 3 modes. Planner: 3 modes. Mapper: 4 modes.' },
    { name: 'Checkpoint-Mediated Continuation', description: 'Agent returns checkpoint -> orchestrator presents to user -> FRESH agent spawned. Original never resumed. State in files.' }
  ],
  commandCategories: [
    { name: 'Project Lifecycle', count: 2, icon: '&#9733;' },
    { name: 'Phase Planning', count: 4, icon: '&#9881;' },
    { name: 'Execution', count: 2, icon: '&#9654;' },
    { name: 'Verification', count: 1, icon: '&#10003;' },
    { name: 'Milestone Management', count: 4, icon: '&#9878;' },
    { name: 'Roadmap Management', count: 3, icon: '&#9776;' },
    { name: 'Session Management', count: 2, icon: '&#8634;' },
    { name: 'Progress Tracking', count: 1, icon: '&#9632;' },
    { name: 'Todo Management', count: 2, icon: '&#9744;' },
    { name: 'Debugging', count: 1, icon: '&#128027;' },
    { name: 'Configuration', count: 2, icon: '&#9881;' },
    { name: 'Utility', count: 6, icon: '&#128295;' }
  ],
  runtimeModules: [
    { name: 'gsd-tools.cjs', role: 'CLI Entry Point / Router', exports: 0, description: 'Routes ~60 CLI commands to 11 library modules. Pure dispatch, no middleware.', deps: ['All 11 modules'], lines: '~200', key: 'Zero dependencies, manual argv parsing, --raw flag support' },
    { name: 'core.cjs', role: 'Shared Utilities', exports: 16, description: 'Output formatting, error handling, file I/O, git operations, config loading, model resolution, slug generation.', deps: ['(none)'], lines: '~400', key: 'Imported by ALL modules. MODEL_PROFILES constant. >50KB temp file pattern.' },
    { name: 'state.cjs', role: 'STATE.md Manager', exports: 14, description: 'CRUD operations on STATE.md using regex-based field patterns. Markdown-as-database.', deps: ['core'], lines: '~250', key: 'Bold:value regex CRUD. Under 100 lines constraint. Snapshot for diff.' },
    { name: 'phase.cjs', role: 'Phase Operations', exports: 8, description: 'Phase directory management, renumbering, status calculation, plan indexing.', deps: ['core','frontmatter'], lines: '~300', key: 'Decimal phase support. File-existence-as-completion.' },
    { name: 'roadmap.cjs', role: 'Roadmap Operations', exports: 3, description: 'ROADMAP.md parsing, phase extraction, requirement coverage checking.', deps: ['core'], lines: '~100', key: 'Dual representation parsing (summary + detail).' },
    { name: 'verify.cjs', role: 'Verification Tools', exports: 9, description: 'Artifact verification, key-link checking, commit validation, summary extraction.', deps: ['core','frontmatter'], lines: '~200', key: 'Three-level artifact check (EXISTS/SUBSTANTIVE/WIRED).' },
    { name: 'config.cjs', role: 'Configuration Manager', exports: 3, description: 'Config section management, key-value operations on config.json.', deps: ['core'], lines: '~80', key: 'Three-tier merge: hardcoded -> defaults -> user.' },
    { name: 'template.cjs', role: 'Template Operations', exports: 2, description: 'Template file generation from predefined templates.', deps: ['core','frontmatter'], lines: '~60', key: 'Minimal module. Template rendering.' },
    { name: 'milestone.cjs', role: 'Milestone Management', exports: 2, description: 'Milestone archival and metadata extraction.', deps: ['core','frontmatter'], lines: '~80', key: 'Archive to milestones/ directory.' },
    { name: 'commands.cjs', role: 'Command Utilities', exports: 12, description: 'Git commit, todo management, websearch, progress calculation, history digest.', deps: ['core','frontmatter'], lines: '~300', key: 'Most varied module. Commit orchestration.' },
    { name: 'init.cjs', role: 'Init Batch Queries', exports: 12, description: '12 init commands that gather ALL context for a workflow in a single call.', deps: ['core'], lines: '~250', key: 'Init-as-batch-query optimization. Single JSON response.' },
    { name: 'frontmatter.cjs', role: 'YAML Frontmatter Parser', exports: 9, description: 'Custom stack-based YAML parser for plan/summary/verification frontmatter.', deps: ['core'], lines: '~150', key: 'Zero-dependency custom parser. FRONTMATTER_SCHEMAS validation.' },
    { name: 'gsd-statusline.js', role: 'SessionStart Hook', exports: 0, description: 'Reads context metrics, writes bridge file for context monitor.', deps: ['(filesystem)'], lines: '~80', key: 'Hook: writes /tmp/claude-ctx-{session}.json' },
    { name: 'gsd-context-monitor.js', role: 'PostToolUse Hook', exports: 0, description: 'Reads bridge file, injects context warnings at 35% WARNING, 25% CRITICAL.', deps: ['(filesystem)'], lines: '~60', key: 'Hook: debounced warnings with thresholds.' },
    { name: 'gsd-check-update.js', role: 'SessionStart Hook', exports: 0, description: 'Spawns detached background process for npm version checking.', deps: ['(npm)'], lines: '~40', key: 'Hook: background process, cache file.' }
  ]
};

// ----- MASTERY LEVELS -----
window.GSD_DATA.mastery = [
  {
    level: 1, name: 'User', color: '#22c55e',
    description: 'Can invoke commands and follow the guided workflow. Treats GSD as a tool.',
    capabilities: ['Run /gsd:new-project','Follow prompted workflows','Accept/reject suggestions','Use /gsd:progress for status'],
    practices: ['Let GSD guide you','Read checkpoint prompts carefully','Use /gsd:help when stuck']
  },
  {
    level: 2, name: 'Practitioner', color: '#3b82f6',
    description: 'Understands the pipeline, makes configuration decisions, diagnoses failures. Treats GSD as a workflow.',
    capabilities: ['Configure model profiles','Toggle research/verification/auto-advance','Diagnose stuck states','Use /gsd:debug effectively','Manage milestones end-to-end'],
    practices: ['Tune settings for project complexity','Use discuss-phase before plan-phase','Understand the plan-check-revise loop']
  },
  {
    level: 3, name: 'Power User', color: '#a855f7',
    description: 'Understands agent architecture, prompt patterns, quality degradation, adversarial trust. Treats GSD as an architecture.',
    capabilities: ['Predict agent behavior from prompt structure','Understand context budget implications','Leverage wave-based parallelization','Debug verification failures by understanding the trust model','Use --gaps and --skip-research flags strategically'],
    practices: ['Read agent prompt files to understand behavior','Monitor context usage patterns','Use decimal phases for urgent work','Leverage CONTEXT.md for constraint enforcement']
  },
  {
    level: 4, name: 'System Modifier', color: '#f97316',
    description: 'Can fork, extend, and customize GSD while maintaining coherence. Treats GSD as a platform.',
    capabilities: ['Add new agent types following established patterns','Create custom workflow files','Extend gsd-tools CLI','Modify verification dimensions','Add new checkpoint types'],
    practices: ['Maintain the goal-backward methodology when adding features','Keep verification agents read-only','Follow naming conventions for new artifacts','Test modifications against the form\'s coherence principles']
  },
  {
    level: 5, name: 'System Creator', color: '#ef4444',
    description: 'Can extract transferable principles and build original AI agent orchestration systems. Treats GSD as a case study.',
    capabilities: ['Design new agent topologies for different domains','Apply context budget engineering to novel problems','Build adversarial trust architectures','Create file-mediated agent communication systems','Apply the information refinement pipeline to new domains'],
    practices: ['Measure your own quality degradation curves','Design verification that is structurally separate from execution','Use file formats that serve both human and machine audiences','Build for crash recovery from the start']
  }
];

// ----- PHILOSOPHY -----
window.GSD_DATA.philosophy = {
  principles: [
    {
      name: 'Context Window as Central Constraint',
      statement: 'Every architectural decision traces back to the LLM context window as a physical engineering constraint.',
      evidence: 'Quality degradation curve: 0-30% PEAK, 30-50% GOOD, 50-70% DEGRADING, 70%+ POOR. Drives plan sizing (2-3 tasks), agent isolation (fresh 200k windows), STATE.md brevity (under 100 lines), file-mediated handoffs.',
      transferability: 'Treat AI context windows as quantitative engineering constraints. Measure quality degradation empirically. Size all artifacts to operate within the measured quality zone.'
    },
    {
      name: 'Adversarial Trust Architecture',
      statement: 'No single agent\'s claims go unverified. Verification agents explicitly distrust execution agents.',
      evidence: 'Verifier: "Do NOT trust SUMMARY.md claims -- these often differ from reality." Plan-checker validates planner independently. Verification agents lack Write/Edit tools. Three layers: self-distrust, peer distrust, scope-level verification.',
      transferability: 'Build verification agents structurally incapable of fixing what they find. Separate doer and checker roles. Treat all AI-generated claims as hypotheses.'
    },
    {
      name: 'Goal-Backward Methodology',
      statement: '"What must be TRUE for X to be achieved?" is the foundational pattern at every scope level.',
      evidence: 'Roadmapper: "What must be TRUE for users when this phase completes?" Planner: 5-step must_haves derivation. Plan-checker: maps tasks to truths. Verifier: EXISTS -> SUBSTANTIVE -> WIRED.',
      transferability: 'Define success criteria at every scope BEFORE beginning work. Derive verification from goals, not task lists. Create machine-readable contracts between planning and verification.'
    },
    {
      name: 'File System as Database',
      statement: 'Local file system as primary database. Markdown as human-readable storage. YAML frontmatter as machine-readable metadata. Git as transaction log.',
      evidence: 'STATE.md uses **Bold:** value regex CRUD. PLAN.md frontmatter serves as API contract. Directory structure is semantically meaningful. File presence determines state.',
      transferability: 'For AI-agent systems in developer environments, design file formats that serve dual purposes: human-readable content with machine-readable metadata.'
    },
    {
      name: 'Automation-First, Human-Judgment-Second',
      statement: 'Maximize autonomous AI execution. Reserve human involvement for judgment calls requiring perception or credentials.',
      evidence: 'Checkpoint distribution: 90% human-verify, 9% decision, 1% human-action. Golden rule: "If Claude CAN automate it, Claude MUST automate it." Users NEVER run CLI commands.',
      transferability: 'Create explicit automation boundaries. Default to automation, make human interaction an exception that must be justified.'
    },
    {
      name: 'Plans as Prompts',
      statement: 'PLAN.md files ARE direct LLM consumption artifacts -- they are execution instructions, not human specs that get translated.',
      evidence: '"Plans are prompts, not documents that become prompts." XML-structured tasks, @-references for context assembly, frontmatter for orchestration. Specificity test: "Could a different Claude instance execute without asking clarifying questions?"',
      transferability: 'Design inter-agent artifacts to be directly consumable by receiving agents, not as human-readable documents requiring translation.'
    },
    {
      name: 'Solo Developer Anti-Enterprise',
      statement: 'Explicitly designed for "solo developer + AI" workflow. Active rejection of enterprise patterns.',
      evidence: '"Anti-enterprise patterns (delete if seen): Team structures, RACI matrices, stakeholder management, Sprint ceremonies." Project init is "dream extraction, not requirements gathering."',
      transferability: 'Identify which traditional patterns exist for human coordination vs genuine technical necessity. Strip coordination overhead ruthlessly.'
    },
    {
      name: 'Deterministic Reliability Boundary',
      statement: 'Sharp boundary between probabilistic LLM execution (judgment) and deterministic code execution (state management, parsing, git).',
      evidence: 'gsd-tools.cjs: ~60 CLI commands for mechanical operations. Custom YAML parser, zero dependencies. "ALWAYS use Write tool -- never use Bash heredoc for file creation." "NEVER git add . or git add -A".',
      transferability: 'Move mechanical operations to deterministic code. Expose via simple CLI interfaces that agents invoke. This dramatically improves reliability.'
    }
  ],
  techniques: [
    { name: 'Motivation Engineering', description: 'Telling agents WHY output quality matters by documenting downstream consumers.', agent: 'gsd-codebase-mapper' },
    { name: 'Epistemological Framing', description: 'Training data as "hypothesis, not fact" with three-tier confidence system.', agent: 'gsd-phase-researcher' },
    { name: 'Cognitive Bias Inoculation', description: 'Explicit bias table with antidotes making LLM metacognitively aware.', agent: 'gsd-debugger' },
    { name: 'Methodology as Education', description: '~600 lines of debugging philosophy teaching HOW to think, not just what to do.', agent: 'gsd-debugger' },
    { name: 'Structured Return Contracts', description: 'Exact return formats for every outcome enabling reliable orchestrator parsing.', agent: 'All agents' },
    { name: 'Immutable/Append/Overwrite Sections', description: 'Section-level mutability rules in persistent state files for crash recovery.', agent: 'gsd-debugger' },
    { name: 'Mandatory Initial Read', description: 'Standardized files_to_read context injection before any action.', agent: 'All agents' },
    { name: 'Prescriptive over Descriptive', description: '"Use X pattern" over "X pattern is used" for downstream agent consumption.', agent: 'gsd-codebase-mapper' },
    { name: 'Anti-Pattern Catalogs', description: 'Explicit what-NOT-to-do lists preventing known failure modes.', agent: 'Multiple agents' }
  ],
  errorPhilosophy: {
    prevention: [
      'Tool restrictions as guardrails (no Write/Edit for verifiers)',
      'Scope boundaries (only fix own task\'s changes)',
      'Fix attempt limits (3 max per task)',
      'Graduated autonomy (4 deviation rules)',
      'Forbidden files list',
      'Iteration caps (3 revisions)'
    ],
    detection: [
      '3-level artifact check (EXISTS/SUBSTANTIVE/WIRED)',
      'Self-check protocol after SUMMARY.md',
      'Spot-checking after each wave',
      '3-source milestone cross-reference',
      'Health check with --repair',
      'Stub detection catalog'
    ],
    recovery: [
      'File-based crash recovery (update BEFORE action)',
      'Session resume via .continue-here.md',
      'Gap closure pipeline (auto-plan fixes)',
      'Debug session persistence (survives /clear)',
      'State reconstruction from artifacts',
      'Reapply-patches after updates'
    ],
    quote: 'Assume everything will fail at some point; design so that failures are detectable, recoverable, and never silent.'
  }
};

// ----- OVERVIEW -----
window.GSD_DATA.overview = {
  totalFiles: '90+',
  agents: 11,
  commands: 30,
  workflows: 32,
  runtimeModules: 15,
  references: 13,
  templates: 28,
  totalLines: '~7,447 agent lines',
  exportedFunctions: 90,
  cliCommands: '~60'
};
