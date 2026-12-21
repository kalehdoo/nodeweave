# NodeWeave Skills Catalog

## Purpose

This document defines the planned skill set for NodeWeave. Skills provide focused instructions for activities in the NodeWeave lifecycle.

The catalog is a roadmap, not a claim that every listed skill is already implemented. A skill becomes available when its canonical directory and `SKILL.md` have been added under `skills/` and tested.

## Skill design

NodeWeave skills follow `docs/skill-standards.md`.

- Each skill has one primary responsibility.
- Skills use the shared methodology, artifact standards, and governance rules.
- Skills do not grant approval or bypass lifecycle gates.
- Canonical skill definitions remain agent-independent where practical.
- Deterministic operations belong in CLI commands or scripts, not in prompt instructions.
- Skills should be composed where useful instead of duplicating one another.

## Planned skills

### 1. Discovery and project understanding

| Skill | Responsibility |
|---|---|
| `change-discovery` | Understand a proposed change, inspect relevant project context, challenge assumptions, ask focused questions, and align with the human before specification. |
| `project-discovery` | Inspect the repository, technology stack, structure, dependencies, code paths, and existing implementation. |
| `knowledge-review` | Review product, design, architecture, development, and other project documentation relevant to a change. |
| `decision-review` | Find and interpret accepted PDRs that apply to the proposed change. |

`change-discovery` is the normal entry skill for substantive changes. It may perform focused project and knowledge discovery itself or request the supporting discovery skills when those are available. Avoid making users invoke several skills just to begin a change.

### 2. Request and specification

| Skill | Responsibility |
|---|---|
| `request-review` | Evaluate a change request for clarity, completeness, feasibility, scope, dependencies, risks, and conflicts. |
| `specification` | Create or revise a draft functional and technical specification from an aligned request. |
| `spec-review` | Independently review a specification for correctness, completeness, consistency, feasibility, and testability. |
| `decision-proposal` | Identify project-wide decisions and prepare PDR proposals for human review. |

### 3. Planning and test preparation

| Skill | Responsibility |
|---|---|
| `implementation-planning` | Convert an approved specification into an implementation approach, sequence, dependencies, and risk plan. |
| `ticket-generation` | Break an approved plan into actionable tasks with dependencies and acceptance criteria. |
| `test-planning` | Create a test plan mapped to requirements and acceptance criteria. |
| `test-review` | Review test coverage, traceability, feasibility, and gaps before implementation. |

### 4. Implementation and quality assurance

| Skill | Responsibility |
|---|---|
| `implementation` | Implement approved tasks within the approved scope and project rules. |
| `code-review` | Independently review code changes for correctness, security, maintainability, and specification compliance. |
| `test-execution` | Execute the approved tests, investigate failures, and record evidence. |
| `documentation-update` | Identify and update project documentation affected by an approved implementation. |
| `implementation-report` | Produce an evidence-based completion report covering changes, tests, reviews, deviations, and validation. |

### 5. SDLC management and governance

| Skill | Responsibility |
|---|---|
| `artifact-management` | Create, update, link, and check SDLC artifacts while respecting ownership and lifecycle rules. |
| `approval-management` | Prepare approval requests and record explicit human decisions against exact artifact versions. |
| `backlog-management` | Record and maintain deferred work discovered during an implementation. |
| `sdlc-status` | Summarize the state of requests, specifications, plans, tasks, reviews, approvals, and reports. |

## Initial implementation order

Implement the skills in small groups. The first group should establish the main path from an idea to an approved implementation package:

1. `change-discovery`
2. `request-review`
3. `specification`
4. `spec-review`
5. `implementation-planning`
6. `ticket-generation`
7. `test-planning`
8. `implementation`
9. `code-review`
10. `implementation-report`

The remaining skills can be added as the workflow and CLI mature. Some functions should be implemented as deterministic tooling rather than skills.

## Skill versus tooling

Use a skill when the activity requires interpretation, reasoning, communication, or judgment.

Use CLI commands or scripts for deterministic operations such as:

- generating the next artifact identifier;
- validating frontmatter and required metadata;
- checking artifact references and index consistency;
- checking required directories and files;
- comparing installed skills with canonical versions;
- detecting local modifications before updates.

A skill may invoke or recommend a tool, but it must not pretend that a deterministic check has passed without running it.

## General-purpose alignment

NodeWeave's core focus is engineering change. The `change-discovery` skill can be reused for many engineering requests, but NodeWeave does not need to include a generic `grill-me` skill in its initial core.

A general-purpose alignment skill may be added later if it has a clear use outside the SDLC. Documentation-aware alignment is already part of the `change-discovery` workflow: the agent inspects relevant project knowledge before asking the human to resolve important uncertainties.

## Catalog maintenance

When adding or changing a skill:

1. Confirm that its responsibility is not already covered.
2. Define its activation conditions and expected outputs.
3. Follow `docs/skill-standards.md`.
4. Update this catalog.
5. Add examples or tests where practical.
6. Check affected adapters and references.
7. Describe the change in the release notes when NodeWeave is released.
