---
name: request-review
description: Review an aligned software change request before specification. Assess clarity, completeness, scope, feasibility, dependencies, risks, duplication, and conflicts with project rules or accepted decisions.
---

# Request Review

## Purpose

Evaluate whether an aligned change request is sufficiently clear, coherent, and feasible to move into specification. This skill assesses request readiness. It does not design the complete solution, approve the request, or authorize implementation.

## When to use

Use after `change-discovery` when the request is substantive and the configured workflow requires a formal request review. Follow the configured lightweight workflow for trivial changes.

## When not to use

Do not use request review to resolve major ambiguity through a long interview; use change discovery first. Do not treat a review recommendation as approval or implementation authorization.

## Required context

Inspect the original human change request, discovery summary, applicable project instructions and configuration, relevant product/design/architecture documentation, accepted PDRs, related requests and specifications, backlog items, and relevant implementation. Use the actual project structure; do not assume every artifact exists.

## Procedure

### 1. Confirm identity and ownership

Identify the request ID and version where available. Preserve the human-authored description and intent. Do not invent identifiers if the project provides a generation mechanism.

### 2. Assess clarity and completeness

Check whether the request establishes:
- the problem or opportunity and why it matters;
- affected users, systems, or workflows;
- the desired outcome;
- expected behavior at a level sufficient for specification;
- relevant constraints and acceptance expectations.

Identify ambiguities that could lead to materially different implementations. Consider missing roles, permissions, business rules, data, integrations, compatibility, migration, security, privacy, performance, accessibility, and operational requirements where relevant. Do not demand technical details that properly belong in the specification.

### 3. Assess scope

Identify included behavior, explicit exclusions, affected areas, dependencies, and likely deferred work. Flag scope that is too broad, inconsistent, or disconnected from the intended outcome.

### 4. Assess feasibility and impact

Use project evidence to identify affected components, data, APIs, integrations, external dependencies, migration concerns, compatibility risks, and security or operational impact. Separate known constraints from questions requiring technical investigation. Do not present an early estimate as a commitment.

### 5. Check duplication and conflicts

Look for existing functionality, duplicate or overlapping requests, related backlog work, conflicts with accepted PDRs, approved specifications, or project rules. Reference evidence. Do not silently modify or close related records.

### 6. Record findings

Classify findings:
- **Blocking:** must be resolved before responsible specification can proceed.
- **Important:** should be addressed before or during specification.
- **Advisory:** useful observation that does not prevent progress.

For each finding, explain the issue, why it matters, and the resolution needed.

### 7. Recommend a disposition

Choose one recommendation:
- **Ready for specification:** enough information exists to draft a specification.
- **Ready with recorded assumptions:** specification can proceed if assumptions are explicit and acceptable.
- **Return to discovery:** material questions about intent or scope remain.
- **Hold:** a material conflict, dependency, feasibility issue, or approval is unresolved.

This is an agent recommendation, not human approval.

## Expected output

Create a review artifact if required by the workflow. Include the request ID and version, review date, reviewer identity where available, scope reviewed, findings and evidence, assumptions, open questions, dependencies, risks, related artifacts, and recommended disposition.

Do not rewrite the original request. Record proposed clarifications separately and ask the human to confirm them.

## Governance

Follow `PROJECT_RULES.md`, `sdlc/AGENT_RULES.md`, active configuration, and artifact standards.

- Review is not approval.
- Do not mark a request approved without an explicit authorized human decision.
- Do not treat silence as acceptance.
- Do not modify approved scope.
- Do not fabricate evidence, estimates, or stakeholder decisions.
- Surface conflicts and stop if proceeding would cross an approval boundary.

## Completion criteria

The request has been assessed, findings are recorded, and a clear disposition is recommended. If blocking information is missing, state exactly what is needed and return the work to discovery or the human requestor.
