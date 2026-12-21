---
name: specification
description: Create or revise a draft software change specification from an aligned and reviewed change request. Define the problem, scope, requirements, behavior, constraints, interfaces, data implications, and acceptance criteria.
---

# Specification

## Purpose

Translate an aligned change request into a clear, testable specification describing what the change must accomplish. The specification defines required outcomes and constraints. It should support implementation planning and test design without prescribing unnecessary implementation details.

This skill creates a draft. It does not independently review or approve the specification.

## When to use

Use when discovery is complete, the request is ready for specification under the configured workflow, required clarifications have been made, and relevant project context is available.

## When not to use

Do not proceed if the request's intent or scope is materially unresolved, a blocking request-review finding remains open, a required human decision is missing, or the task is already specified and approved. Return to discovery or request review when prerequisites are not met.

## Required context

Review the original request and version, discovery summary, request-review findings, project rules, SDLC rules, relevant product/design/architecture/development documentation, accepted PDRs, related artifacts, and relevant code, APIs, schemas, tests, and configuration.

Use existing templates and configured locations. Do not create a competing specification format.

## Specification principles

- Describe required outcomes, not merely a preferred implementation.
- Make requirements clear, specific, and testable.
- Separate functional and non-functional requirements.
- Distinguish mandatory requirements from recommendations.
- Record assumptions and unresolved issues.
- Reference accepted decisions.
- Preserve traceability to the originating request.
- Keep the specification proportionate to the change.
- Do not invent behavior to fill gaps.

## Procedure

### 1. Confirm prerequisites and baseline

Verify that the request is sufficiently aligned and reviewed. Identify the exact request artifact and version. Check for blocking findings, missing human decisions, and conflicts. Do not cross a required approval boundary.

### 2. Define problem and outcome

Describe the problem or opportunity, affected users or system context, motivation, intended outcome, and how success will be recognized. Do not turn a proposed solution into a requirement unless the human confirmed it as a constraint.

### 3. Define scope

State what is included and excluded, affected product areas and workflows, dependencies, compatibility expectations, and known limitations. Keep unrelated improvements out of scope.

### 4. Define functional requirements

Describe the behavior the system must provide. Use stable identifiers such as `FR-001` where the project standard calls for them. Each requirement should describe one coherent behavior, identify relevant actors or conditions, state the expected result, avoid ambiguity, and be testable. Include normal, boundary, and error cases where relevant.

### 5. Define non-functional requirements

Consider only relevant categories: security, authorization, privacy, performance, reliability, accessibility, observability, maintainability, operability, compatibility, and portability. Avoid unsupported adjectives such as "fast" or "secure". Provide measurable targets when known. Mark targets requiring confirmation as unresolved rather than inventing values.

### 6. Define interfaces and data implications

Where relevant, describe expected behavior for UI workflows, APIs, events, integrations, data inputs and outputs, schemas, validation, roles and permissions, configuration, migrations, backward compatibility, rollback, and external dependencies. Specify observable contracts. Leave low-level implementation choices to planning unless mandated by an accepted decision or human requirement.

### 7. Define acceptance criteria

Create observable criteria that can be evaluated during testing and human validation. Use identifiers such as `AC-001` where useful. Avoid criteria that merely repeat a task or say implementation is complete. Ensure important requirements map to one or more criteria, or explain why not.

### 8. Record assumptions, risks, and open questions

Separate confirmed facts, accepted assumptions, risks, unresolved questions, and decisions requiring human input. Identify which open questions block approval or implementation. Never quietly convert an unresolved question into a requirement.

### 9. Check consistency and traceability

Verify that requirements support the intended outcome, scope is consistent, requirements do not contradict one another, no conflict exists with accepted PDRs or project rules, acceptance criteria cover requirements, dependencies and assumptions are visible, and references point to correct artifacts and versions.

Formal independent review belongs to `spec-review`, not this skill.

### 10. Save as a draft

Create the specification using the configured ID mechanism and template. Set the appropriate draft or review status. Do not mark it approved.

If an approved specification already exists, do not overwrite it. Follow the project's version/change-control convention and preserve the previous version and approval evidence.

### 11. Report the result

Summarize the artifact ID and version, originating request, major requirements and criteria, assumptions, open questions, risks, dependencies, and next review/approval steps.

## Expected specification content

Follow the repository's template. If none exists, include the relevant sections from:
1. Metadata and status.
2. Related request and artifact references.
3. Problem statement and motivation.
4. Goals and success measures.
5. Scope and exclusions.
6. Users, actors, and workflows.
7. Functional requirements.
8. Non-functional requirements.
9. Interface and data requirements.
10. Dependencies and constraints.
11. Assumptions, risks, and open questions.
12. Acceptance criteria.
13. Traceability references.

Omit irrelevant sections rather than filling them with generic text.

## Governance

Follow `PROJECT_RULES.md`, `sdlc/AGENT_RULES.md`, active configuration, and artifact standards.

- The original change request remains human-owned.
- This skill may create a draft but cannot approve it.
- Do not infer approval from comments, silence, or status labels.
- Do not modify an approved specification in place.
- Do not add requirements beyond the aligned request.
- Do not make unapproved project-wide decisions.
- Reference accepted PDRs for project-wide decisions.
- Stop and seek clarification when a material requirement is ambiguous or conflicts with higher-authority instructions.
- Do not claim requirements are testable unless they can be evaluated.

## Completion criteria

The draft is ready for independent review when the problem and outcome are clear, scope and exclusions are explicit, relevant requirements are specific and testable, applicable non-functional and interface requirements are addressed, acceptance criteria are observable, assumptions and risks are recorded, traceability is present, blocking issues are identified, and the artifact has the correct draft status.

The next step is independent specification review. Human approval is a separate lifecycle gate.
