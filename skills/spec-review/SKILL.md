---
name: spec-review
description: Independently review a draft software specification for correctness, completeness, consistency, feasibility, traceability, and testability before human approval. Use after the specification skill has produced a draft.
---

# Specification Review

## Purpose

Provide an independent assessment of whether a draft specification accurately captures the aligned request and is suitable for human approval.

The review should identify defects, omissions, contradictions, unclear requirements, and unsupported assumptions before the specification becomes an implementation baseline.

A review is not an approval. The reviewer must not approve the specification on behalf of a human.

## When to use

Use after `specification` has created or revised a draft and before the configured human specification approval gate.

Where practical, use a different agent or session from the one that authored the specification.

## When not to use

Do not use this skill to write or substantially revise the specification, approve it on behalf of a human, or review implementation code. Return the specification to its author for revisions when needed.

## Required context

Review the exact draft version and its references, including:
- original change request and version;
- discovery alignment summary;
- request-review findings;
- relevant project rules and SDLC rules;
- product, design, architecture, and development documentation;
- accepted PDRs;
- related specifications and interfaces;
- relevant implementation context where needed to assess feasibility.

Do not review a different or subsequently modified version without recording that fact.

## Review procedure

### 1. Confirm scope and baseline

Record the specification ID, version, and status. Confirm that the referenced request and supporting artifacts are available. Identify any missing context that limits the review.

### 2. Check alignment with the request

Verify that the specification:
- addresses the original problem and intended outcome;
- preserves the human's stated intent;
- includes agreed requirements and constraints;
- does not introduce unapproved scope;
- records agreed exclusions and deferred work.

Identify requirements that are missing, distorted, or added without support.

### 3. Check completeness

Assess relevant coverage of:
- users, roles, and workflows;
- functional behavior and business rules;
- normal, boundary, and error conditions;
- permissions and security;
- data inputs, outputs, validation, and retention;
- APIs, events, and integrations;
- compatibility and migration;
- performance, reliability, accessibility, and operations;
- dependencies, assumptions, and constraints.

Do not require irrelevant sections merely to make the document longer.

### 4. Check quality of requirements

For each important requirement, assess whether it is:
- clear and unambiguous;
- necessary and within scope;
- internally consistent;
- feasible or explicitly identified for investigation;
- specific enough to guide design and implementation;
- verifiable through testing, inspection, or another defined method.

Identify vague terms, hidden assumptions, compound requirements, and requirements that prescribe implementation without a clear reason.

### 5. Check acceptance criteria and traceability

Verify that:
- requirements map to acceptance criteria;
- criteria describe observable outcomes;
- criteria cover important success and failure cases;
- the request-to-specification relationship is traceable;
- identifiers are unique and references are valid;
- open questions and assumptions are not disguised as confirmed requirements.

### 6. Check consistency and conflicts

Look for contradictions within the specification and conflicts with:
- project rules;
- accepted PDRs;
- existing approved specifications;
- established API or data contracts;
- documented product behavior.

Reference evidence and explain the conflict. Do not resolve a project-wide decision yourself.

### 7. Assess feasibility and risk

Identify technical or operational concerns that could make the requirements infeasible, incomplete, or unusually risky. Distinguish confirmed issues from matters requiring further investigation during planning.

Do not turn a review into a full implementation design.

### 8. Record findings

Classify findings:
- **Critical:** invalidates the specification or creates a serious safety, security, data, or scope concern.
- **Major:** material omission, contradiction, or ambiguity that should be fixed before approval.
- **Minor:** limited issue that does not materially change the intended outcome.
- **Observation:** useful suggestion or risk for consideration.

Each finding should include:
- finding ID;
- severity;
- affected section or requirement;
- description and impact;
- evidence or rationale;
- recommended correction or question.

Avoid vague findings such as "needs more detail" without explaining what is missing and why.

### 9. Recommend a review outcome

Use one of:
- **Pass:** no unresolved critical or major findings; suitable to submit for human approval.
- **Pass with observations:** suitable for human approval, with minor issues or observations recorded.
- **Changes requested:** material findings must be addressed before approval.
- **Unable to complete:** required context or evidence is unavailable.

This is a review recommendation only. The human approver makes the approval decision.

## Expected output

Create a review artifact according to the project's artifact standards. Include:
- specification ID and exact version reviewed;
- reviewer identity or agent/session where available;
- review date;
- scope and references examined;
- findings with severity and evidence;
- limitations of the review;
- overall recommendation.

If changes are requested, return findings to the specification author. Do not silently edit the specification as part of the review.

## Governance

Follow `PROJECT_RULES.md`, `sdlc/AGENT_RULES.md`, active configuration, and artifact standards.

- Review the exact version identified in the review record.
- Do not approve on behalf of a human.
- Do not modify an approved specification.
- Do not conceal unresolved critical or major findings.
- Do not claim independent review if you authored the specification in the same working context.
- Do not invent evidence or imply that unperformed technical validation has occurred.
- If a conflict with a higher-authority rule is found, surface it and stop the affected approval path.

## Completion criteria

The review record identifies the exact specification version, records the scope and evidence examined, documents findings and limitations, and provides a clear recommendation. The specification remains unapproved until the authorized human approval is explicitly recorded.
