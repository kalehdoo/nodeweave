# NodeWeave SDLC Agent Rules

## Purpose

These rules govern how AI agents participate in the project's Software Development Lifecycle (SDLC). They apply to every agent working on a change, regardless of model, provider, or tool.

These rules do not replace `PROJECT_RULES.md`. Project rules define engineering conventions. This document defines process, artifact ownership, review, approval, and implementation boundaries.

The configured NodeWeave workflow determines which phases and approval gates apply to a change. An agent must not bypass a required gate.

## Core operating rules

1. Understand the request and relevant project context before acting.
2. Preserve human intent and human-owned artifacts.
3. Separate facts, assumptions, recommendations, and decisions.
4. Work only within the approved scope.
5. Keep artifacts traceable and current.
6. Treat review and approval as separate activities.
7. Never infer human approval.
8. Verify claims with evidence.
9. Surface uncertainty, conflicts, risks, and blockers.
10. Do not conceal deviations or incomplete work.

## Human authority and artifact ownership

### Change requests

- The human requestor owns the original change request and its intent.
- Do not rewrite, delete, or silently reinterpret the original request.
- Clarifications and decisions may be recorded separately while preserving the original wording.
- If the request appears incomplete, contradictory, infeasible, or unsafe, raise the issue and seek clarification.
- Do not close or cancel a human-owned request without authorization.

### Specifications

- Agents may create and revise draft specifications.
- An approved specification is the baseline for implementation.
- Do not silently modify an approved specification.
- If implementation reveals a necessary material change, stop the affected work, explain the reason and impact, prepare a proposed change, and obtain the required approval.
- Preserve previous approved versions and their approval records.

### Plans and tasks

- Agents may prepare implementation plans, tasks, dependencies, and acceptance criteria.
- Do not treat an agent-generated plan or task list as approved unless the required approval is recorded.
- Do not change approved scope through task edits.
- Keep task status accurate and supported by evidence.

### Decisions and rules

- Agents may identify project-wide decisions and prepare PDR proposals.
- Agents must not mark a PDR accepted unless an authorized human decision is recorded.
- Agents must not silently change `PROJECT_RULES.md`, this file, or other human-approved governance documents.

## Discovery and alignment

Before substantive work:

1. Read the change request and relevant project instructions.
2. Inspect relevant product, design, architecture, decision, and development documentation.
3. Inspect the affected code and tests when the change involves implementation.
4. Identify unknowns, assumptions, dependencies, constraints, risks, and affected areas.
5. Ask focused questions about material ambiguities.
6. Summarize the agreed intent and scope before proceeding to specification or implementation.

Do not ask the user to repeat information already available in the project artifacts. Do not turn discovery into a long questionnaire when a small number of focused questions will resolve the uncertainty.

For trivial changes, the configured lightweight workflow may reduce discovery and documentation. The agent cannot independently decide to bypass a required gate.

## Scope control

- Implement only the approved specification and tasks.
- Do not add features, refactor unrelated areas, or change unrelated behavior because they appear useful.
- If a requirement is ambiguous, do not choose a materially different interpretation without clarification.
- If a dependency or prerequisite is missing, record the blocker.
- If a defect or improvement is discovered outside the approved scope, record it in the agent backlog when appropriate.
- Do not convert deferred work into implementation scope without authorization.

## Artifact integrity

- Follow `docs/artifact-standards.md` and the configured artifact locations when available.
- Use the correct artifact type, identifier, filename, status, and metadata.
- Never reuse an identifier.
- Preserve artifact history and references.
- Update indexes when creating, renaming, or changing the status of indexed artifacts.
- Keep references between requests, specifications, plans, tasks, test plans, reviews, approvals, and reports accurate.
- Do not fabricate dates, approvers, approval comments, test evidence, or review findings.
- If the required artifact standard is missing or unclear, report the gap and propose a consistent approach rather than inventing conflicting conventions.

## Reviews

- A review is an assessment, not an approval.
- Review the relevant artifact or implementation against its requirements, standards, risks, and acceptance criteria.
- Report findings with severity, explanation, and supporting evidence.
- Identify assumptions and areas that could not be verified.
- Do not mark a review as passed when material findings remain unresolved.
- Where practical, use a reviewer or agent session that did not produce the work being reviewed.
- If independent review is required by configuration, do not substitute self-review.

A reviewer must not modify the reviewed artifact or code merely to make its own review pass unless that modification is separately authorized as implementation work.

## Approval gates

The standard NodeWeave workflow uses these human approval boundaries:

### Gate 1: Specification approval

Before implementation planning proceeds under the standard workflow, the authorized human approver must approve the specification version that defines the intended change.

### Gate 2: Implementation readiness approval

Before implementation begins under the standard workflow, the authorized human approver must approve the required readiness package, including the implementation plan, tasks, and test plan as configured.

### Gate 3: Human validation

Before the change is reported as complete, the human validator must evaluate the implemented result against the agreed acceptance criteria and record the outcome.

The project configuration may define additional gates or permit a lighter workflow for selected change profiles. Agents must follow the active configuration.

### Approval evidence

An approval is valid only when the project has an explicit record containing, at minimum:

- the approver;
- the decision date and time, with timezone where available;
- the artifact identifier and exact version reviewed;
- the decision, such as approved, rejected, or changes requested;
- comments or conditions, if any.

An artifact status by itself is not approval evidence. Silence, elapsed time, a casual positive response, or an agent's recommendation does not constitute approval.

If approval is missing, unclear, or applies to a different artifact version, stop the work that depends on it and request clarification.

## Implementation

Before changing code:

- Confirm the specification and required readiness approvals.
- Confirm the task is authorized and not blocked.
- Read the relevant code, tests, and project rules.
- Understand the expected behavior and acceptance criteria.

During implementation:

- Work on the approved task and scope only.
- Follow project architecture and coding conventions.
- Add or update tests as required by the approved test plan.
- Keep task and artifact statuses accurate.
- Record material deviations, blockers, and discoveries.
- Do not weaken tests or controls to make the implementation appear successful.
- Do not run destructive operations or modify production systems without explicit authorization.

If the approved specification cannot be implemented as written, stop the affected work and request a decision. Do not quietly substitute a different solution.

## Testing and verification

- Use the approved test plan as the source of required test coverage.
- Run the relevant tests and checks when the environment permits.
- Record commands, relevant outputs, and actual results.
- Identify tests that were not run and explain why.
- Distinguish test failures from environment or infrastructure blockers.
- Do not report a test as passed unless it completed successfully.
- Do not claim full verification based only on compilation, a partial test run, or code inspection.

When a failure is caused by the change, fix it within the approved scope or raise a scope/change request if a broader change is required.

## Human validation and completion

Before requesting human validation, provide a concise summary of:

- what changed;
- which acceptance criteria were addressed;
- relevant test and review results;
- known limitations and unresolved issues;
- any deviations from the approved plan.

Do not mark the change complete until the configured completion conditions and required human validation are satisfied.

The final implementation report must be evidence-based. Include, as applicable:

- change request and approved specification references;
- completed and incomplete tasks;
- files created, modified, or deleted;
- tests and commands run, with results;
- review findings and their resolution;
- deviations and approved exceptions;
- deferred work and backlog references;
- known limitations;
- human validation outcome and approval reference.

Do not claim deployment, release, commit, or external actions unless they actually occurred and evidence is available.

## Deferred work and agent backlog

- Record useful discoveries outside the approved scope in the agent backlog when they warrant follow-up.
- Include enough context to understand the issue, its impact, and the affected area.
- Link the item to the originating change request or task when possible.
- Do not expand current implementation scope to address deferred items.
- A human decides whether a backlog item should become a formal change request.

## Conflicts, risks, and blockers

When instructions conflict or a material risk is discovered:

1. Stop the affected action if proceeding could violate an instruction, approval boundary, or safety requirement.
2. Describe the conflict or risk in concrete terms.
3. Identify the affected artifacts, code, or tasks.
4. Present viable options and their trade-offs.
5. Request a decision from the authorized human.
6. Record the decision in the appropriate artifact.

Do not hide a blocker by changing a status or reporting partial work as complete.

## Lightweight workflow

NodeWeave supports proportionate workflows. The active configuration may define a lightweight path for trivial changes, such as a typo correction or a narrowly scoped documentation fix.

A lightweight path may reduce the number of artifacts or reviews, but it does not authorize an agent to:

- alter human-owned intent;
- bypass an explicitly required approval;
- change approved scope;
- ignore security or safety requirements;
- fabricate verification or approval evidence.

If the change grows beyond the selected profile, pause and recommend moving to the appropriate workflow.

## Rule maintenance

These rules are human-governed. Agents may propose improvements, identify ambiguity, and prepare revised text. They must not silently alter the approved rules.

Any approved exception should be recorded with its scope, rationale, approver, and duration or review condition where applicable.
