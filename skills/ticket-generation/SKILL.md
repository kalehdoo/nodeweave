---
name: ticket-generation
description: Break an approved implementation plan into clear, independently actionable tasks with dependencies, acceptance criteria, and traceability to the approved specification. Use before implementation readiness approval.
---

# Ticket Generation

## Purpose

Convert an approved-scope implementation plan into a set of manageable implementation tasks.

Tasks give implementers a clear unit of work, its dependencies, expected result, and completion criteria. The task set must cover the approved scope without introducing additional requirements.

This skill creates draft tasks. It does not approve the implementation package or authorize work to begin.

## When to use

Use after an implementation plan has been created and the workflow is ready to decompose the work into tasks.

The plan should be based on the correct approved specification version. Follow the configured workflow if planning and task generation are allowed before a formal approval gate, and clearly mark the artifacts as provisional.

## When not to use

Do not use this skill when:
- the scope or plan is materially unresolved;
- required approvals are missing;
- the plan conflicts with the approved specification;
- implementation tasks already exist and only need execution;
- the change is eligible for a configured lightweight path that does not require separate tasks.

## Required context

Inspect:
- approved specification and version;
- implementation plan and version;
- relevant approval records;
- request and discovery references;
- specification review findings and their resolution;
- project rules and SDLC agent rules;
- artifact standards and configured task templates;
- relevant repository structure and test conventions.

## Task design principles

- Each task should deliver a coherent, reviewable result.
- Tasks should be small enough to understand and verify.
- Each task must have a clear outcome and completion criteria.
- Dependencies must be explicit.
- Tasks must map to approved requirements or necessary implementation work.
- Avoid tasks that are too broad, vague, or dependent on hidden context.
- Do not create tasks for unrelated cleanup or optional improvements.
- Keep the task set proportionate to the change.

## Procedure

### 1. Confirm the baseline

Verify the plan and specification identifiers and versions. Confirm that the plan does not introduce changes to approved requirements.

If the plan and specification conflict, stop and raise the discrepancy. Do not use task generation to make an unapproved scope change appear authorized.

### 2. Identify work packages

Break the plan into logical work areas, such as:
- data model or schema changes;
- backend or service behavior;
- API and integration changes;
- user interface changes;
- authorization and validation;
- configuration and infrastructure;
- automated tests;
- documentation and operational updates.

Use only the categories relevant to the project.

### 3. Define individual tasks

For each task, record:
- a concise title;
- the intended outcome;
- the reason the task is needed;
- relevant specification requirements and acceptance criteria;
- affected components or likely files, when known;
- implementation notes and constraints;
- dependencies and prerequisites;
- task-specific acceptance criteria;
- verification expectations;
- risks or unresolved questions.

Do not prescribe exact files or code structure unless the plan or project conventions make them clear.

### 4. Establish dependencies and ordering

Identify tasks that must precede other tasks. Distinguish:
- hard dependencies;
- preferred sequencing;
- tasks that can proceed independently.

Avoid circular dependencies. If tasks can be performed in parallel, make that explicit.

### 5. Check task boundaries

Ensure each task:
- has one coherent purpose;
- can be assigned and reviewed;
- has a clear definition of done;
- does not duplicate another task;
- does not conceal unrelated work;
- does not require an unapproved decision.

Split tasks that combine unrelated outcomes. Combine tasks that would create unnecessary coordination overhead if separated.

### 6. Check coverage and traceability

Map every approved requirement and acceptance criterion to one or more tasks, where implementation work is required.

Identify:
- requirements with no implementation task;
- tasks with no traceable requirement or plan rationale;
- tasks that do not contribute to the approved outcome;
- dependencies that are not represented.

A requirement may need no code task if it is already satisfied or is verified through testing only. Explain such cases.

### 7. Identify implementation risks

Record risks such as:
- shared-component changes;
- data migrations;
- backward compatibility;
- external service dependencies;
- security-sensitive changes;
- deployment ordering;
- test-environment constraints.

Do not solve unresolved architectural decisions by embedding an arbitrary choice in a task.

### 8. Create task artifacts

Use the project's task template and identifier-generation mechanism. Create one artifact per task when required by the configured workflow.

Set initial status to the configured not-started value, normally `todo`. Do not mark tasks as approved or in progress merely because they have been generated.

Update the task index and artifact references when required.

### 9. Summarize the task set

Report:
- number and titles of tasks;
- dependency order and parallel work;
- requirement coverage;
- key risks and unresolved decisions;
- tasks intentionally excluded;
- readiness issues for review.

## Expected task content

Follow the project's task template. If none exists, include:
1. Task ID, title, status, and metadata.
2. Parent change request, specification, and plan references.
3. Purpose and expected outcome.
4. Scope and implementation notes.
5. Requirement and acceptance-criteria references.
6. Dependencies and sequencing.
7. Task acceptance criteria.
8. Verification expectations.
9. Risks, assumptions, and open questions.

## Governance

Follow `PROJECT_RULES.md`, `sdlc/AGENT_RULES.md`, active workflow configuration, and artifact standards.

- Tasks cannot expand approved scope.
- Task creation does not authorize implementation.
- Do not change the approved specification or plan.
- Do not infer approval from task status.
- Do not fabricate dependencies, estimates, or decisions.
- Preserve stable identifiers and artifact history.
- Raise plan/specification conflicts for human resolution.
- Record optional improvements separately as deferred work.

## Completion criteria

The task set is ready for review when the approved scope is covered, each task has a clear outcome and acceptance criteria, dependencies are explicit, traceability is complete, no unrelated work has been added, and task artifacts and indexes are consistent.

Implementation may begin only after the configured readiness package, including tasks and test plan, has passed its required reviews and human approval.
