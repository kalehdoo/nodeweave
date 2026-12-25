---
name: implementation
description: Implement approved codesdlc work in controlled, traceable increments. Use after the specification, implementation plan, task set, and required readiness approvals are in place.
---

# Implementation

## Purpose

Implement approved work while preserving scope, project conventions, traceability, and human control.

## When to use

Use only when the required approvals are recorded and one or more implementation tasks are ready to execute.

## When not to use

Do not use this skill for discovery, specification authoring, plan creation, or work whose scope has not been approved. Return to the appropriate lifecycle step when a prerequisite is missing.

## Required inputs

Before changing code, locate and review:

- The originating change request.
- The approved specification and its version.
- The approved implementation plan.
- The relevant task or tasks and their acceptance criteria.
- The approved test plan.
- Applicable project rules, agent rules, and accepted Project Decision Records.
- Relevant source code, tests, and existing documentation.

Confirm that the required implementation-readiness approvals exist and refer to the current artifact versions. A status label alone is not approval evidence.

If an input or required approval is missing, inconsistent, or obsolete, stop before implementation and explain what is needed.

## Working procedure

1. Confirm the authorized scope and the task's dependencies.
2. Inspect the relevant code and tests before proposing or making changes.
3. Identify existing local modifications. Do not overwrite, discard, or reformat unrelated user work.
4. Implement one task at a time, in dependency order.
5. Keep changes limited to the approved specification and task acceptance criteria.
6. Follow project rules, architecture, coding standards, and accepted PDRs.
7. Add or update tests as required by the approved test plan.
8. Run the relevant checks and record the exact commands and outcomes.
9. Update task status and implementation notes with evidence.
10. Move completed work to review. Do not mark a task complete unless its acceptance criteria are met and required tests have passed.

## Scope control

Do not add features, refactors, dependencies, migrations, or unrelated cleanup merely because they seem useful.

If implementation reveals a necessary change to approved scope:

- Stop the affected work.
- Explain why the current specification or plan is insufficient.
- Describe the impact on behavior, design, tasks, tests, risk, and schedule where known.
- Propose the required artifact updates.
- Obtain the required human approval before proceeding.

Do not treat a conversation suggestion, silence, or an agent's own assessment as approval.

## Safety and project integrity

- Never expose, copy into logs, or commit secrets.
- Do not weaken authentication, authorization, validation, or security controls to make tests pass.
- Do not modify generated or vendor-managed files unless the approved work requires it.
- Do not make destructive data or infrastructure changes without explicit authorization.
- Preserve public interfaces and data contracts unless the approved specification authorizes a change.
- Do not claim a command or test passed unless it was actually run and its result observed.

## Blockers and deviations

When blocked, record:

- The task and affected requirement.
- What was attempted.
- The observed error or missing dependency.
- The impact.
- The decision or input needed to continue.

Record deviations from the plan, even when they appear harmless. Do not silently substitute a different design or implementation approach when the difference affects an accepted decision or approved artifact.

## Completion handoff

For each task, provide:

- Summary of the implementation.
- Files created, modified, or deleted.
- Acceptance criteria addressed.
- Tests and checks run, with outcomes.
- Known limitations, deviations, and blockers.
- References to relevant commits or diffs when available.

Then request the designated review. Implementation authors must not mark their own work as independently reviewed or approved.