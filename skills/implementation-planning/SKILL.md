---
name: implementation-planning
description: Create an implementation plan from a human-approved software specification. Explore the existing codebase, identify the solution approach, affected components, dependencies, sequencing, risks, migrations, and verification needs without implementing the change.
---

# Implementation Planning

## Purpose

Translate an approved specification into a practical technical approach that can be divided into implementation tasks.

The plan explains how the project can meet the approved requirements within the existing architecture and constraints. It identifies work, dependencies, sequencing, risks, and verification considerations.

This skill plans the work. It does not implement code, change approved requirements, or authorize implementation.

## When to use

Use after the specification has passed its required review and the authorized human has approved the exact specification version.

If the configured workflow permits planning before formal approval, follow that configuration and clearly mark the plan as provisional. Do not begin implementation until all required readiness approvals are recorded.

## When not to use

Do not use this skill when:
- the specification is still materially disputed;
- the required human approval is missing;
- the specification version being planned differs from the approved version;
- implementation has already started and the task is to execute an approved ticket;
- the request is too trivial to require a separate plan under the configured workflow.

## Required context

Inspect:
- approved specification and its exact version;
- approval record for that version;
- original change request and discovery summary;
- specification review and resolved findings;
- `PROJECT_RULES.md` and `sdlc/AGENT_RULES.md`;
- architecture documentation and accepted PDRs;
- relevant source code, tests, build configuration, schemas, APIs, and deployment configuration;
- existing implementation patterns and related work.

Use repository evidence. Do not assume the documented architecture perfectly matches the implementation.

## Planning principles

- Treat the approved specification as the requirements baseline.
- Prefer the simplest approach that meets the requirements and project standards.
- Reuse established project patterns where appropriate.
- Identify architectural decisions rather than making unapproved ones.
- Separate required work from optional improvements.
- Plan for testing, documentation, migration, and operational impact.
- Make dependencies and sequencing explicit.
- Do not claim certainty where investigation is still required.

## Procedure

### 1. Confirm approval and baseline

Verify the approved specification ID, version, and approval record. Confirm that the approval applies to the exact version being planned.

If the approval is missing or mismatched, stop and request clarification.

### 2. Understand the existing implementation

Inspect relevant modules, services, components, data models, APIs, tests, configuration, and build/deployment processes.

Identify:
- current behavior and extension points;
- reusable components and patterns;
- technical constraints;
- likely files or modules affected;
- test infrastructure;
- areas where documentation and implementation differ.

Avoid broad exploration unrelated to the approved change.

### 3. Map requirements to solution areas

For each requirement and acceptance criterion, identify the part of the system expected to satisfy it.

Consider:
- UI and user workflow changes;
- backend or service logic;
- data model and schema changes;
- APIs and integration contracts;
- authorization and validation;
- configuration and infrastructure;
- observability and operational support;
- documentation and migration.

Record requirements that have no clear implementation path. Do not omit them to simplify the plan.

### 4. Evaluate solution options

Where meaningful alternatives exist:
- describe the viable options;
- compare trade-offs in complexity, maintainability, performance, security, compatibility, and operational cost;
- recommend an approach with evidence;
- identify choices that require a PDR or human decision.

Do not create a long options analysis when the project already has an accepted pattern and no material alternative.

### 5. Define the proposed approach

Describe:
- major components and responsibilities;
- expected code and data flow;
- relevant interfaces and contracts;
- data changes and migration approach;
- error handling and validation;
- security and permission considerations;
- compatibility and rollout considerations;
- testing and observability approach.

Use diagrams or examples only when they materially clarify the design.

### 6. Identify dependencies and sequencing

List prerequisites, external dependencies, ordering constraints, and work that can happen independently.

Identify critical-path items and integration points. Explain why the sequence is needed.

### 7. Identify risks and mitigations

Consider technical uncertainty, data integrity, security, performance, compatibility, migration, external services, deployment, rollback, and test-environment limitations.

For each material risk, describe impact and a practical mitigation or investigation.

### 8. Define implementation boundaries

State:
- work required by the specification;
- work explicitly excluded;
- optional improvements that must not be included without approval;
- assumptions requiring confirmation;
- potential PDRs or project-wide decisions.

If the proposed approach requires changing an approved requirement, stop and request a specification change rather than silently changing the baseline.

### 9. Define verification approach

Identify how each major requirement will be verified. Consider unit, component, integration, UI, regression, security, performance, accessibility, and operational tests as relevant.

This is not a substitute for the formal test plan. Identify testing needs and dependencies so that `test-planning` can create the detailed coverage.

### 10. Save the plan as a draft

Create the plan using the configured artifact ID mechanism and template. Link the exact approved specification version and approval record.

Set the correct draft or review status. Do not mark the plan approved.

### 11. Report the plan

Summarize the recommended approach, affected areas, dependencies, sequence, risks, open decisions, and next steps.

## Expected plan content

Follow the repository's plan template. If none exists, include relevant sections:
1. Plan metadata and status.
2. Approved specification reference and version.
3. Proposed technical approach.
4. Requirement-to-component mapping.
5. Affected components, interfaces, and data.
6. Implementation sequence and dependencies.
7. Migration, compatibility, rollout, and rollback considerations.
8. Risks and mitigations.
9. Verification approach.
10. Documentation and operational updates.
11. Assumptions, open questions, and decisions required.
12. Out-of-scope items.

The plan should be detailed enough to support task generation, but should not duplicate the full specification.

## Governance

Follow `PROJECT_RULES.md`, `sdlc/AGENT_RULES.md`, active configuration, and artifact standards.

- Plan against the exact approved specification version.
- Do not change requirements or approved scope.
- Do not implement code as part of planning.
- Do not make unapproved project-wide decisions.
- Propose PDRs for material architectural or technology decisions.
- Do not treat a plan as approval to begin implementation.
- Surface conflicts, uncertainty, and missing prerequisites.
- Preserve existing user changes and repository state.

## Completion criteria

The plan is ready for review when it is traceable to the approved specification, reflects the existing implementation, identifies a feasible approach, maps requirements to affected areas, explains dependencies and sequencing, addresses material risks and verification needs, and clearly identifies open decisions and exclusions.

Task generation and test planning follow. Implementation begins only after the configured readiness package has been reviewed and approved.
