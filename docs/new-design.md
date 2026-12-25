# codesdlc Product Plan

**Product:** codesdlc  
**Category:** Agentic Software Development Lifecycle (SDLC) Framework  
**Tagline:** An open, agent-agnostic framework for human-governed Agentic SDLC.  
**Package:** `codesdlc`  
**CLI:** `codesdlc` (existing executable; naming can be standardized as part of the rename)  
**Repository:** `github.com/kalehdoo/codesdlc` (repository rename can be handled separately)  
**License:** Open source  
**Status:** Early development

---

# 1. Product Vision

codesdlc is an open, agent-agnostic framework that provides a structured, traceable, and human-governed software development lifecycle for projects using AI coding agents.

It provides a common methodology for humans and AI agents to collaborate throughout software development, from initial requirements and discovery through specification, planning, implementation, testing, review, approval, and delivery.

Rather than depending on a particular AI agent, model, IDE, or development platform, codesdlc defines the processes, rules, artifacts, and governance mechanisms that different agents can follow.

The framework uses project files as its source of truth. It keeps decisions, requirements, specifications, plans, tasks, tests, approvals, and implementation reports in transparent, version-controlled formats.

A CLI provides initialization, validation, and workflow operations. A local web application will eventually provide a visual interface for browsing, searching, reviewing, and managing SDLC artifacts.
The CLI is the primary interface. Teams can optionally run a local web UI to browse artifacts, trace changes, and inspect workflow status. Both interfaces use the same project configuration and files.

## Vision statement

Make AI-assisted software development more structured, transparent, accountable, and maintainable without locking teams into a particular AI tool or platform.

# 2. Problem Statement

AI coding agents have made it easier to generate code and implement changes. However, software engineering involves much more than writing code.

Teams still need to:
- Understand existing applications and their architecture.
- Clarify requirements and resolve ambiguity.
- Evaluate the impact of proposed changes.
- Maintain consistent specifications and engineering decisions.
- Plan implementation and break work into manageable tasks.
- Define testing and acceptance criteria before implementation.
- Review implementation independently.
- Obtain human approval at appropriate stages.
- Maintain traceability between requirements, decisions, code, and test results.
- Document what was delivered and what remains outstanding.

Many AI-assisted development workflows focus primarily on prompting an agent and reviewing its code.

This creates several problems:

1. **Inconsistent development processes:** Different agents and developers may follow different workflows.
2. **Insufficient requirements management:** Initial requests are often converted directly into code without sufficient discovery or alignment.
3. **Weak traceability:** It is difficult to connect original requests to specifications, implementation tasks, tests, and delivered changes.
4. **Limited governance:** Approval requirements and human decision-making are often informal.
5. **Loss of project knowledge:** Important decisions and assumptions remain in conversations rather than durable project documentation.
6. **Agent dependency:** Workflows and instructions can become tightly coupled to one AI vendor or development environment.
7. **Poor continuity:** Context is lost when switching agents, models, sessions, or developers.
8. **Difficult auditing:** It can be challenging to establish what was requested, approved, implemented, tested, and delivered.

codesdlc addresses these problems by introducing a consistent, artifact-driven development methodology.

# 3. Target Users

## Primary users

**Individual developers**
- Use AI coding agents for personal and professional projects.
- Want a repeatable development process.
- Need to preserve project knowledge across sessions.
- Want more control over AI-generated changes.

**Small engineering teams**
- Use multiple developers and AI coding agents.
- Need consistent engineering practices.
- Want traceability without adopting an expensive enterprise platform.
- Need human review and approval.

**Startups and small businesses**
- Have limited engineering resources.
- Depend increasingly on AI-assisted development.
- Need lightweight governance and documentation.
- Want to maintain control over their codebase and engineering knowledge.

## Secondary users

**Software development organizations**
- Need standardized SDLC practices across teams.
- Want to introduce AI agents into existing engineering processes.
- Need auditability and controlled implementation.

**AI development tool builders**
- Want a reusable SDLC methodology for their agents.
- Need a common way to interpret project instructions and artifacts.

# 4. Product Principles

codesdlc will follow these principles.

## 4.1 Agent and model agnostic

The methodology must not depend on a particular AI agent, LLM provider, IDE, or model.

The same project artifacts and process should work across supported coding agents.

## 4.2 Human governed

AI agents can analyze, recommend, prepare, implement, and validate work.

However, required human approval gates cannot be bypassed by agents.

Approval must be explicit and recorded.

## 4.3 Artifact driven

Important development activities must produce durable, identifiable artifacts.

Artifacts are stored in open formats, primarily Markdown and YAML, and can be inspected and maintained without codesdlc.

## 4.4 Traceable

Every change should be traceable from the original request through its decisions, specifications, plans, tasks, tests, reviews, approvals, and final report.

## 4.5 Project ownership

The project owns its artifacts, decisions, configuration, and development history.

codesdlc must not require a hosted service or proprietary database to use the framework.

## 4.6 Practical and proportional

The process should adapt to the impact and complexity of a change.

A minor documentation correction should not require the same process as a major architectural change.

## 4.7 Transparent and maintainable

The methodology, rules, configuration, and generated artifacts should be understandable to developers.

Avoid unnecessary abstraction, proprietary formats, and hidden state.

# 5. Product Scope

codesdlc will consist of five major components.

1. SDLC methodology and governance.
2. Artifact management and traceability.
3. Agent integration and reusable skills.
4. CLI and project initialization.
5. Local web application.

These components share the same methodology, configuration, artifact definitions, and validation rules.

# 6. SDLC Methodology

The methodology defines how humans and AI agents collaborate throughout the development lifecycle.

## 6.1 Lifecycle phases

### Phase 1: Intake

Capture the initial change request.

The request may originate from:
- A human developer.
- A product owner.
- A business stakeholder.
- An approved external requirement.

Create a small Change Request (CR) with only the intake information needed to identify and preserve the request:
- Title.
- Original request text, in the requestor's words.
- Creator/requestor.
- Request type.
- Creation date, status, and stable ID in metadata.

The CR is not a specification. Background, expected outcomes, impact, scope, constraints, open questions, and detailed references are gathered during discovery and recorded in downstream artifacts. `related_artifacts` may be added as an optional list when links already exist, but it is not required at intake.

The original human-authored request is protected. Agents must not rewrite its intent or modify it without authorization.

### Phase 2: Discovery and alignment

The agent reviews relevant project context.

This includes:
- Product documentation.
- Design documentation.
- Architecture.
- Project rules.
- Existing specifications.
- Engineering standards.
- Relevant source code.
- Existing decisions.
- Related changes.

The agent identifies ambiguities, assumptions, dependencies, constraints, and potential impacts.

Human clarification is obtained where necessary.

### Phase 3: Request review

Evaluate whether the request is sufficiently understood and suitable for implementation.

Identify:
- Missing requirements.
- Conflicting requirements.
- Technical feasibility.
- Dependencies.
- Risks.
- Scope concerns.

The request can be accepted, rejected, deferred, or returned for clarification.

### Phase 4: Specification

Create one or more specifications for the approved change scope.

Specifications should describe:
- Functional requirements.
- Non-functional requirements.
- User workflows.
- Business rules.
- Data requirements.
- Integration requirements.
- Security requirements.
- Acceptance criteria.
- Constraints and dependencies.

A CR may have multiple specifications.

### Phase 5: Specification review and approval

The agent reviews the specification for completeness, consistency, and testability.

A human approves the specification before implementation planning proceeds.

An approved specification becomes the implementation baseline.

Material changes require a documented proposal and renewed approval.

### Phase 6: Implementation planning

Create implementation plans associated with the relevant specifications.

Plans describe:
- Technical approach.
- Architectural impact.
- Components affected.
- Data model changes.
- API changes.
- Dependencies.
- Migration considerations.
- Risks.
- Rollback considerations.

Agent review and human approval are required according to the configured workflow.

### Phase 7: Task generation

Break implementation plans into actionable tasks.

Each task should have:
- Unique ID.
- Description.
- Scope.
- Acceptance criteria.
- Dependencies.
- Relevant specification references.
- Expected tests.

Tasks should be independently understandable and manageable.

### Phase 8: Test planning and readiness approval

Create test plans before implementation.

Test plans map requirements and acceptance criteria to test cases.

Test categories may include:
- Functional.
- Unit and component.
- Integration.
- UI.
- Regression.
- Security.
- Performance.
- Accessibility.
- Non-functional.

The implementation readiness review verifies that specifications, plans, tasks, and test plans are sufficiently complete.

A human must approve readiness before implementation begins.

### Phase 9: Implementation

Agents implement approved tasks.

Implementation rules:
- Follow approved specifications and plans.
- Respect project engineering rules.
- Reuse existing components and libraries.
- Avoid unnecessary dependencies.
- Track task status.
- Run required tests.
- Document deviations.
- Do not silently expand scope.

Out-of-scope findings are recorded separately.

### Phase 10: Testing and code review

Execute the approved test plan.

Review implementation for:
- Correctness.
- Maintainability.
- Security.
- Performance.
- Architecture compliance.
- Test coverage.
- Scope compliance.

Prefer an independent reviewer or separate agent session when practical.

### Phase 11: Human validation

A human validates the completed implementation against agreed acceptance criteria.

The human can approve, reject, or request changes.

Unresolved issues must remain visible.

### Phase 12: Completion and reporting

Generate an implementation report containing:
- Summary of delivered functionality.
- Files created, modified, and deleted.
- Completed tasks.
- Tests executed and results.
- Review findings.
- Approval references.
- Deviations.
- Deferred work.
- Known limitations.
- Human validation outcome.

The change is closed only when required completion conditions are met.

## 6.2 Workflow profiles

Support configurable workflow profiles.

**Trivial**
- Lightweight discovery.
- Minimal documentation.
- Reduced approval requirements only where explicitly permitted.

**Standard**
- Full specification and planning.
- Test planning.
- Human approval gates.
- Code review and human validation.

**High impact**
- Standard workflow.
- Additional risk assessment.
- Independent review.
- Stronger approval requirements.
- Additional security, performance, or compliance validation where applicable.

Agents cannot independently select a weaker profile to bypass required controls.

# 7. Artifact Management

Artifacts are the durable records of the SDLC process.

## 7.1 Artifact types

| Artifact | Prefix | Purpose |
|---|---|---|
| Change Request | CR | Human-originated change request |
| Agent Backlog | AB | Deferred or discovered agent work |
| Specification | SPEC | Functional and technical requirements |
| Implementation Plan | PLAN | Implementation approach |
| Task | TASK | Individual implementation work |
| Test Plan | TEST-PLAN | Test strategy and test cases |
| Project Decision Record | PDR | Project-wide decision |
| Change Decision Record | CDR | Decision associated with a CR |
| Review | REVIEW | Independent assessment |
| Approval | APPROVAL | Recorded human decision |
| Implementation Report | REPORT | Delivery and validation summary |

## 7.2 Directory organization

Maintain artifact-type-based directories rather than nesting every artifact under its CR.

```text
project-root/
├── docs/
│   └── decisions/
│       ├── index.md
│       └── PDR-0001.md
│
├── sdlc/
│   ├── config/
│   │   └── codesdlc.yml
│   │
│   ├── registry/
│   │   ├── change-requests/
│   │   │   ├── index.yml
│   │   │   └── 2026/
│   │   │       ├── index.yml
│   │   │       └── CR-0001.md
│   │   └── agent-backlog/
│       ├── specifications/
│       ├── plans/
│       ├── tasks/
│       ├── test-plans/
│       ├── reviews/
│       ├── approvals/
│       └── reports/
│   │
│   ├── decisions/
│   │   └── CDR-0001.md
│   ├── specifications/
│   │   └── SPEC-0001.md
│   ├── plans/
│   │   └── PLAN-0001.md
│   ├── tasks/
│   │   └── TASK-0001.md
│   ├── test-plans/
│   │   └── TEST-PLAN-0001.md
│   ├── reviews/
│   ├── approvals/
│   └── reports/
│
└── .codesdlc/
    └── internal/
        └── artifact-catalog.yml
```

The configuration must allow projects to choose different paths.

## 7.3 Artifact relationships

A CR can have multiple specifications.

A specification can have multiple plans, test plans, reviews, and reports.

Tasks generally belong to an implementation plan.

A CDR belongs to a CR.

A PDR represents a project-wide decision and remains independent of individual CRs.

Example:

```text
CR-0001
├── CDR-0001
├── SPEC-0001
│   ├── PLAN-0001
│   │   ├── TASK-0001
│   │   └── TASK-0002
│   ├── TEST-PLAN-0001
│   ├── REVIEW-0001
│   └── REPORT-0001
└── SPEC-0002
    ├── PLAN-0002
    └── TEST-PLAN-0002

Project Decisions
└── PDR-0001
```

Use explicit metadata for parent-child relationships and cross-references.

## 7.4 Artifact catalog

Maintain a generated artifact catalog for navigation and relationship discovery.

The catalog should:
- Identify all known artifacts.
- Record IDs, types, titles, statuses, versions, and paths.
- Represent parent-child relationships.
- Represent cross-references.
- Support global search and filtering.
- Detect missing and broken references.

The catalog is rebuildable and is not the source of truth.

The actual Markdown and YAML artifacts remain authoritative.

## 7.5 Artifact standards

- Markdown for human-readable artifacts.
- YAML frontmatter for metadata.
- YAML or JSON for indexes and configuration.
- Stable, globally unique, sequential IDs.
- Never reuse IDs.
- ISO 8601 timestamps.
- Explicit artifact versions where versioning is required.
- Approval records tied to exact artifact versions.
- Preserve superseded versions and decision history.

Test cases remain inside test plans initially, with stable individual IDs.

# 8. Project Configuration

Use one project-level configuration file:

`sdlc/config/codesdlc.yml`

It should define:
- Project identity.
- Project type.
- Methodology.
- Workflow profile.
- Workflow requirements.
- Agent preferences.
- Project documentation locations.
- Artifact directory locations.
- Artifact naming prefixes.
- Decision record locations.
- Skill installation preferences.
- Catalog settings.

Example logical sections:

```yaml
version: 1

project: {}
framework: {}
workflow: {}
agents: {}
project_files: {}
documentation: {}
artifacts: {}
numbering: {}
skills: {}
catalog: {}
```

All project paths should be relative to the project root by default.

Configuration should be validated before artifact operations.

Changing a configured path must not silently move existing artifacts.

Initialization should detect existing project files and let the user map them to logical locations.

# 9. Agent Integration

codesdlc should support different coding agents through adapters.

## 9.1 Common methodology

Maintain canonical instructions and skills in the framework repository.

Agent-specific adapters expose the common methodology through the instruction and skill mechanisms supported by each agent.

## 9.2 Initial agent support

Prioritize:
- OpenAI Codex.
- Claude Code.

Future candidates:
- GitHub Copilot.
- Cursor.
- Gemini CLI.
- Other tools that support project instructions or reusable agent skills.

Do not assume all agents use the same instruction filename or skill-discovery mechanism.

## 9.3 Skills

Skills should be focused, reusable, and independent of a particular model.

Initial skills:

- Project discovery.
- Change request analysis.
- Requirements clarification.
- Specification creation.
- Specification review.
- Implementation planning.
- Task generation.
- Test planning.
- Implementation.
- Code review.
- Human validation preparation.
- Implementation reporting.
- Decision record preparation.

Each skill should define:
- Purpose.
- When to use it.
- Required inputs.
- Expected outputs.
- Rules and constraints.
- References to relevant templates and policies.

Canonical skills should live in the codesdlc repository and be copied into agent-specific locations during installation.

# 10. CLI

The CLI is the primary initial interface.

It should make initialization, artifact management, and validation accessible without requiring a web application.

## 10.1 Existing functionality

Preserve and improve:
- `init`
- `create-change-request`
- `validate`
- `validate-artifacts`

## 10.2 Planned commands

```text
codesdlc init
codesdlc create-change-request
codesdlc create-artifact
codesdlc validate
codesdlc validate-artifacts
codesdlc list
codesdlc show
codesdlc search
codesdlc status
codesdlc serve
```

Command names and executable names should be standardized with the package name.

## 10.3 CLI responsibilities

- Initialize greenfield and brownfield projects.
- Detect supported agents.
- Install framework instructions and skills.
- Create artifacts from templates.
- Allocate unique artifact IDs.
- Maintain registry indexes.
- Validate project configuration.
- Validate artifact metadata and relationships.
- Detect missing references and inconsistent statuses.
- Display artifact relationships.
- Start the local web application.

The CLI should use shared core services rather than implementing separate business logic for each command.

# 11. Local Web Application

Develop a lightweight local application for users who prefer a visual interface over CLI commands.

The web application should not replace the file-based architecture.

It should provide a convenient way to explore and manage the project.

## 11.1 Architecture

Initial recommendation:

- Frontend: React, Vite, TypeScript.
- Backend: Fastify.
- Shared services: codesdlc core.
- Storage: project Markdown and YAML files.
- Search: in-memory index initially.
- Optional future index: SQLite with FTS5.

Run locally by default, bound to `127.0.0.1`.

No cloud service, PostgreSQL, Redis, or Docker dependency should be required.

## 11.2 Initial screens

**Project Dashboard**
- Project information.
- Open change requests.
- Work in progress.
- Blocked work.
- Pending approvals.
- Recent activity.

**Change Requests**
- List and filter CRs.
- View CR details.
- Navigate to associated artifacts.
- Display workflow status.

**Artifact Explorer**
- Browse artifacts by type.
- Search by ID, title, content, or status.
- View metadata and relationships.
- Open the original file.

**Change Detail**
- Show the complete artifact hierarchy.
- Display specifications, plans, tasks, test plans, reviews, approvals, and reports.
- Identify missing or pending artifacts.

**Project Decisions**
- Browse PDRs.
- View accepted and superseded decisions.
- Navigate to related CDRs.

**Configuration**
- View project configuration.
- Validate configured paths.
- Display detected project files.
- Help users map existing documentation.

## 11.3 Editing and governance

Later releases should support:
- Creating and editing draft artifacts.
- Reviewing specifications.
- Recording approval decisions.
- Updating task statuses.
- Viewing change history.
- Comparing artifact versions.

The web application must enforce the same governance rules as the CLI and agent instructions.

It must not permit unauthorized approval or bypass of required gates.

## 11.4 Synchronization

Project files remain authoritative.

The application should:
- Scan artifacts at startup.
- Build an in-memory catalog.
- Watch for external file changes.
- Refresh the catalog when files change.
- Read artifact content directly from disk.
- Validate before saving.
- Detect concurrent modifications before overwriting files.

SQLite may be introduced later as a rebuildable search and indexing layer.

# 12. Security and Governance

Security and governance are foundational rather than optional enhancements.

Requirements:
- Local web server binds to localhost by default.
- Restrict filesystem operations to the selected project.
- Validate paths, including symlink-aware path traversal.
- Protect write endpoints against cross-origin requests.
- Do not store secrets in artifacts or configuration.
- Do not allow agents to approve their own work when human approval is required.
- Preserve approval evidence.
- Prevent unauthorized modification of protected human-owned artifacts.
- Record the exact artifact version approved.
- Do not claim tests passed unless they were executed.
- Keep deferred work visible and separate from approved implementation scope.

# 13. Installation and Initialization

Support two project initialization paths.

## 13.1 Greenfield

For a new project:
- Create the codesdlc directory structure.
- Generate default configuration.
- Create starter project documentation.
- Install agent instructions.
- Install canonical skills.
- Create templates and indexes.
- Validate the initialized project.

## 13.2 Brownfield

For an existing project:
- Detect existing project structure.
- Identify project documentation.
- Identify existing engineering rules.
- Detect supported agents.
- Ask the user to map existing documentation.
- Preserve existing files.
- Install codesdlc instructions and skills.
- Generate configuration based on the existing project.
- Validate without modifying existing business or source files.

Never overwrite existing project documentation without explicit permission.

# 14. Product Roadmap

The roadmap should be delivered in incremental releases.

## Phase 1: Framework foundation

**Objective:** Establish a stable, usable SDLC framework.

Deliverables:
- Finalize codesdlc naming and repository structure.
- Define methodology documentation.
- Finalize artifact definitions and metadata schemas.
- Finalize project configuration schema.
- Establish artifact relationship rules.
- Implement PDR and CDR handling.
- Complete artifact templates.
- Implement registry and numbering rules.
- Improve validation.
- Establish comprehensive automated tests.
- Publish CLI package.

Exit criteria:
- A brownfield project can initialize codesdlc.
- Users can create CRs and related artifacts.
- Artifact relationships validate correctly.
- Configuration supports alternate project layouts.
- No agent-specific dependency exists in the core methodology.

## Phase 2: Agent integration

**Objective:** Make the methodology usable across coding agents.

Deliverables:
- Canonical skills.
- Codex adapter.
- Claude Code adapter.
- Agent installation and update process.
- Project instruction templates.
- Workflow execution guidance.
- Agent-specific compatibility tests.

Exit criteria:
- The same project can be used with supported agents.
- Agents can discover and follow project rules.
- Agents produce consistent artifact structures.
- Human approval gates remain enforceable.

## Phase 3: Workflow automation and artifact management

**Objective:** Make the CLI useful for everyday development work.

Deliverables:
- Complete artifact creation commands.
- Improved ID allocation.
- Catalog generation.
- Relationship validation.
- Artifact search and listing.
- Status reporting.
- Approval management.
- Workflow readiness checks.
- Better migration and recovery support.

Exit criteria:
- Users can manage the complete lifecycle from the CLI.
- Artifacts are traceable.
- The catalog can be rebuilt.
- Validation detects structural and governance problems.

## Phase 4: Local web application

**Objective:** Provide a visual interface for navigating and managing SDLC artifacts.

Deliverables:
- Local Fastify server.
- React/Vite frontend.
- Project dashboard.
- Change request explorer.
- Artifact browser.
- Global search.
- Change relationship view.
- Project decisions view.
- Configuration viewer.
- External file change detection.

Exit criteria:
- Users can browse a project without using the CLI.
- Related artifacts are easy to navigate.
- Changes made by agents and external editors appear in the UI.
- The application does not become a competing source of truth.

## Phase 5: Collaborative governance and advanced workflows

**Objective:** Improve support for teams and larger projects.

Potential deliverables:
- Rich artifact version comparison.
- More advanced approval workflows.
- Configurable review policies.
- Multiple reviewer support.
- Change impact analysis.
- Cross-change dependency discovery.
- Project-wide decision impact tracking.
- Better reporting and audit exports.
- Additional agent adapters.
- Optional team integrations.

These features should be prioritized based on actual user demand.

# 15. Non-Goals

codesdlc is not intended to become:
- A replacement for Git.
- A source code hosting platform.
- A replacement for Jira or other general-purpose project management tools.
- An AI coding agent.
- An LLM hosting platform.
- A cloud-based development environment.
- A proprietary document management system.
- A mandatory heavyweight enterprise SDLC process.

The product should complement existing development tools rather than replace them.

# 16. Success Metrics

Measure product success through practical adoption and workflow outcomes.

## Adoption
- Number of active projects using codesdlc.
- Number of developers using the CLI.
- Number of projects initialized as greenfield versus brownfield.
- Number of supported agents used.

## Workflow quality
- Percentage of changes with complete traceability.
- Percentage of required approval gates with recorded evidence.
- Number of broken artifact references.
- Percentage of implementation reports with test evidence.
- Number of changes completed without undocumented scope expansion.

## Product quality
- CLI installation success rate.
- Initialization success rate.
- Validation accuracy.
- Artifact creation reliability.
- Test coverage.
- Compatibility across supported agents.

## User experience
- Time required to initialize a project.
- Time required to locate a related artifact.
- Ease of navigating a complete change.
- User feedback on process complexity.

# 17. Technical Architecture Principles

The implementation should follow these architectural boundaries.

**Core**
- Owns artifact models, schemas, configuration, validation, numbering, registry, relationships, and workflow rules.
- Independent of CLI, web UI, and specific agents.

**CLI**
- Provides command-line access to core services.
- Does not duplicate business logic.

**Web application**
- Uses the same core services.
- Reads and writes project artifacts.
- Does not introduce a separate authoritative database.

**Agent adapters**
- Translate common methodology and skills into agent-specific instructions.
- Do not redefine the underlying workflow.

**Project storage**
- Markdown and YAML remain authoritative.
- Catalogs and indexes are rebuildable.
- No mandatory hosted infrastructure.

# 18. Immediate Priorities

The immediate development sequence should be:

1. Complete the product and architecture documentation.
2. Standardize the codesdlc naming across package, CLI, documentation, and repository.
3. Finalize the configuration schema, including project files and artifact paths.
4. Finalize artifact relationships and metadata conventions.
5. Implement PDR/CDR support.
6. Update CR templates with optional plural `related_artifacts` references.
7. Improve catalog generation and navigation.
8. Complete artifact validation and test coverage.
9. Complete Codex and Claude Code integration.
10. Validate the complete workflow in the Nodeberries brownfield project.
11. Begin the read-only local web application.

# 19. Long-Term Direction

codesdlc should become a reusable, open SDLC foundation for AI-assisted software engineering.

A developer should be able to bring any supported coding agent into a project, provide access to the project instructions and artifacts, and have that agent operate within a consistent development process.

Humans retain ownership of requirements, decisions, and approvals. Agents contribute analysis and execution. Artifacts preserve the history and evidence.

The result is a development process that remains understandable and maintainable even when AI models, agents, developers, and tools change.

20. Git branching policy
Branching is a project-wide setting, not a contributor preference. Add a configurable Git policy to the project YAML. Proposed schema:
git:
  branching:
    strategy: per_change_request
    base_branch: main
    branch_name: "codesdlc/{change_request_id}"
    create: require_approval


For CR-0012, the proposed local branch is codesdlc/CR-0012. The contributor can push it to the shared remote and open a pull request. The base branch and naming pattern are configurable.

The agent rules must require agents to:
- Check the current branch and working tree before changing code.
- Follow the configured branching policy and request approval before creating a branch when required.
- Preserve existing uncommitted work.
- Never switch branches, commit, or push without authorization.
This Git schema and its enforcement are planned features, not capabilities of the current CLI.

21. CLI and local UI
The CLI remains the default. Initialization supports brownfield and greenfield projects and selected agent adapters. Existing commands include init, create-change-request, validate, and validate-artifacts.

The proposed interface choice is:
codesdlc init --interface cli
codesdlc init --interface web


The web option includes the CLI and a local UI launched with codesdlc serve, bound to 127.0.0.1:4317 by default. The UI starts read-only, with a change request hierarchy, artifact search, status, approval history, and links between related artifacts. It watches local files and uses the same validation and catalog logic as the CLI.