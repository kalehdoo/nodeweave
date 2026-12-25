# codesdlc Artifact Standards

## 1. Purpose

This document defines the common conventions for codesdlc artifacts: their purpose, identifiers, metadata, ownership, status, and relationships.

The initial format is Markdown for human-readable content, with YAML frontmatter for structured metadata where useful. Machine-readable indexes and configuration may use YAML or JSON.

The standards should remain simple enough to edit by hand and structured enough for future CLI validation.

## 2. Artifact principles

All artifacts should:

- Be stored in version control with the project.
- Have a clear purpose and a single primary responsibility.
- Use stable identifiers when other artifacts need to reference them.
- Identify their owner and current status where applicable.
- Link to related artifacts using identifiers or relative paths.
- Distinguish facts, assumptions, proposals, decisions, and unresolved questions.
- Preserve approval history and the history of consequential changes.
- Use clear, concise language.
- Avoid duplicating information that belongs in another artifact.

Not every artifact needs every metadata field. The required fields depend on its type.

## 3. Recommended project artifact layout

The default installed structure is:

```text
project-root/
├── AGENTS.md
├── CLAUDE.md
├── PROJECT_RULES.md
├── product.md
├── design.md
├── architecture.md
├── docs/
│   ├── product/
│   ├── design/
│   ├── architecture/
│   ├── decisions/
│   │   ├── index.md
│   │   └── PDR-0001.md
│   └── development/
│       ├── coding-standards.md
│       └── documentation-standards.md
├── sdlc/
│   ├── AGENT_RULES.md
│   ├── config/
│   │   └── codesdlc.yml
│   ├── registry/
│   │   ├── change-requests/
│   │   │   ├── index.yml
│   │   │   └── 2026/
│   │   │       ├── index.yml
│   │   │       └── CR-0001-add-customer-export.md
│   │   └── agent-backlog/
│   │       ├── index.yml
│   │       └── AB-0001.md
│   ├── specifications/
│   │   └── SPEC-0001.md
│   ├── plans/
│   │   └── PLAN-0001.md
│   ├── tasks/
│   │   └── TASK-0001.md
│   ├── test-plans/
│   │   └── TEST-PLAN-0001.md
│   └── reports/
│       └── REPORT-0001.md
└── src/
```

This is a recommended default, not a requirement to reorganize an existing project. The installer should detect existing documentation and conventions and allow paths to be configured.

The framework's own canonical skills and internal tooling belong in the codesdlc repository, not in the target project's `sdlc/` artifact directories.

## 4. Artifact types and identifiers

Use readable prefixes and zero-padded numeric identifiers.

| Artifact | Prefix | Example | Purpose |
|---|---|---|---|
| Change request | `CR` | `CR-0001` | Human-originated request for a change |
| Agent backlog | `AB` | `AB-0001` | Deferred work identified during agent activity |
| Specification | `SPEC` | `SPEC-0001` | Agreed functional and technical requirements |
| Implementation plan | `PLAN` | `PLAN-0001` | Technical approach and execution sequence |
| Task | `TASK` | `TASK-0001` | Trackable unit of implementation work |
| Test plan | `TEST-PLAN` | `TEST-PLAN-0001` | Planned verification and test coverage |
| Project decision record | `PDR` | `PDR-0001` | Project-wide decision and its rationale |
| Implementation report | `REPORT` | `REPORT-0001` | Evidence-based summary of delivered work |
| Review | `REVIEW` | `REVIEW-0001` | Findings from an independent review |
| Approval | `APPROVAL` | `APPROVAL-0001` | Formal decision at an approval gate |

The project may configure prefixes, but identifiers must remain unique within their artifact type.

IDs should be allocated by a CLI or another controlled mechanism when available. Until then, the person or agent creating an artifact must check the relevant index and existing files before assigning an ID. Do not reuse an identifier, even if its artifact is later rejected or withdrawn.

## 5. File naming

Use the identifier as the filename for artifacts whose names are ID-only.
Change requests include a short description slug and are grouped under their
creation year:

```text
2026/CR-0001-add-customer-export.md
SPEC-0001.md
PLAN-0001.md
TASK-0001.md
TEST-PLAN-0001.md
PDR-0001.md
REPORT-0001.md
```

The identifier should not change when the title changes.

Use lowercase, hyphen-separated directory names. Use Markdown for documents intended for human review. Use YAML or JSON for indexes and configuration that need reliable machine processing.

## 6. Common metadata

Where applicable, use YAML frontmatter at the start of Markdown artifacts.

Example:

```yaml
---
id: SPEC-0001
type: specification
title: Add customer export
status: draft
created_at: 2026-01-15
created_by: agent
change_request: CR-0001
version: 1
---
```

Common fields:

| Field | Meaning |
|---|---|
| `id` | Stable artifact identifier |
| `type` | Artifact type |
| `title` | Short descriptive title |
| `status` | Current lifecycle status |
| `created_at` | Creation date |
| `created_by` | Human or agent identifier |
| `updated_at` | Most recent meaningful update, when tracked |
| `version` | Artifact version where approval or revision history matters |
| `change_request` | Related change request, when applicable |
| `related_artifacts` | Related artifact IDs, when useful; shape may be a list or typed map |

Dates should use ISO 8601 format. Use a full timestamp with timezone when the exact time matters, especially for approval records.

Do not add metadata merely for appearance. Fields should have a defined meaning and a consistent interpretation.

## 7. Artifact ownership

Ownership rules protect the integrity of the workflow.

### Human-owned artifacts

The original content and intent of a human-originated change request are human-owned.

An agent may:
- Read and analyze the request.
- Suggest clarifying questions.
- Add a separate review or analysis artifact.
- Update fields that the project explicitly authorizes it to maintain.

An agent must not:
- Rewrite the original request description.
- Change the request's intent.
- Change human-assigned priority or ownership without authorization.
- Close the request without authorization.

### Agent-created artifacts

Agents may prepare drafts of specifications, plans, tasks, test plans, review records, and implementation reports.

An agent must:
- Mark drafts as drafts.
- Record assumptions and unresolved questions.
- Follow the project's approval rules.
- Preserve approved versions and approval history.
- Avoid representing a proposal as an accepted decision.

### Approved artifacts

An approved specification, plan, test plan, or accepted PDR is a controlled baseline.

An agent must not silently alter its approved content. A necessary change must be proposed, reviewed, and approved according to the project's rules. The previous approved version must remain traceable.

## 8. Status conventions

Status values should be kept small and defined consistently.

Suggested starting values:

| Artifact | Suggested statuses |
|---|---|
| Change request | `open`, `in_progress`, `closed` |
| Agent backlog | `open`, `accepted`, `closed`, `rejected` |
| Specification | `draft`, `in_review`, `changes_requested`, `approved`, `superseded`, `rejected` |
| Plan | `draft`, `in_review`, `approved`, `superseded` |
| Task | `todo`, `in_progress`, `blocked`, `in_review`, `completed`, `cancelled` |
| Test plan | `draft`, `in_review`, `approved`, `superseded` |
| PDR | `proposed`, `accepted`, `rejected`, `superseded` |
| CDR | `proposed`, `accepted`, `rejected`, `superseded` |
| Implementation report | `draft`, `final` |
| Review | `in_progress`, `completed` |
| Approval | `pending`, `approved`, `rejected`, `changes_requested` |

Status values are not interchangeable with approval evidence. For example, a specification marked `approved` must have a corresponding approval record.

Projects may extend statuses through configuration, but should avoid creating multiple labels for the same state.

## 9. Approval records

Record each formal approval as a durable artifact or a structured approval entry linked to the approved artifact.

Minimum fields:

```yaml
id: APPROVAL-0001
type: approval
artifact: SPEC-0001
artifact_version: 1
gate: specification
decision: approved
approver: human
date: 2026-01-16T14:30:00-05:00
comments: "Scope and acceptance criteria approved."
```

An approval applies to the exact artifact version recorded. If that version changes materially, the project must determine whether renewed approval is required. The agent must not infer approval from a status label, conversation silence, or an informal comment that does not clearly authorize the decision.

## 10. Relationships and traceability

Use explicit references between related artifacts.

A typical relationship chain is:

```text
CR-0001
  └── SPEC-0001
        ├── PDR-0001 (when relevant)
        ├── PLAN-0001
        │     ├── TASK-0001
        │     └── TASK-0002
        └── TEST-PLAN-0001
              └── references tests and acceptance criteria

REPORT-0001
  └── references CR, SPEC, PLAN, TASKs, TEST-PLAN,
      reviews, test results, and approval records
```

Use links that are useful to both people and tools. Prefer relative file links in Markdown when the target is within the repository. Keep IDs in metadata so a future validator can check references without parsing prose.

A task should reference its parent plan and specification. A test plan should reference the specification and relevant tasks. A report should reference the artifacts and evidence it summarizes.

## 11. Change request standard

A change request is intentionally a small intake record, not a full specification. Capture the human's request as written and keep discovery, requirements, scope analysis, risks, and open questions in the appropriate downstream artifacts.

The starter template is:

```markdown
---
id: CR-0001
title: Short request title
created_at: YYYY-MM-DD
version: 1
created_by: human
type: feature
status: open
---

> This section is human-owned. Agents must not rewrite or replace the CR request.

## Request Details

The requestor's original request, preserved in their words.
```

Keep the metadata and request body concise. `related_artifacts` may be added as an optional list of artifact IDs when links already exist; it is not required to create a CR. Do not require priority, background, impact, scope, constraints, or open questions at intake. Agents can identify and record those during discovery without editing the original request.

Suggested request types include:

- `feature`
- `enhancement`
- `bug`
- `refactoring`
- `technical_debt`
- `performance`
- `security`
- `documentation`
- `other`

Keep agent analysis and clarification separate from the original request content.

The CLI creates new requests in `<change_requests>/<year>/` using
`CR-NNNN-short-description.md`. The ID sequence is global across years. The
yearly `index.yml` lists each request by ID, filename, and status; the root
`index.yml` lists the yearly indexes. Update both indexes whenever a request is
created or moved.

## 12. Agent backlog standard

The agent backlog records work discovered during analysis or implementation that is not part of the approved scope.

Suggested sections:

```markdown
---
id: AB-0001
type: agent_backlog
title: Short deferred-work title
status: open
created: YYYY-MM-DD
created_by: agent
source: SPEC-0001
change_request: CR-0001
---

# AB-0001: Short deferred-work title

## Description

What should be considered later?

## Reason deferred

Why is this outside the current approved scope?

## Impact

Known risk, benefit, or consequence.

## References

Related artifacts or code locations.
```

An agent backlog entry is not authorization to implement the work. A human may accept it and create a formal change request.

## 13. Specification standard

A specification should normally include:

- Summary and problem statement.
- Goals and non-goals.
- Scope and exclusions.
- Users, actors, or affected systems.
- Functional requirements.
- Technical requirements and constraints.
- Expected behavior and important scenarios.
- Acceptance criteria.
- Dependencies and integrations.
- Assumptions and open questions.
- Risks and compatibility considerations.
- Relevant project decisions.
- Review and approval references.

The level of detail should match the change. Avoid inventing sections that add no value to a small change.

## 14. Implementation plan and task standards

An implementation plan should describe the approach, affected areas, sequence, dependencies, risks, migrations, and documentation changes.

A task should normally include:

- ID and title.
- Parent plan and specification references.
- Description and bounded scope.
- Dependencies.
- Acceptance criteria.
- Testing expectations.
- Status.
- Completion notes and evidence.

Tasks should be independently understandable. Avoid vague tasks such as "finish backend" without a defined result.

## 15. Test plan standard

A test plan should include:

- Scope and objectives.
- Requirements and acceptance criteria being verified.
- Test categories that apply.
- New tests to create.
- Existing tests to modify.
- Regression tests to run.
- Test data and environment requirements.
- Expected results.
- Known exclusions and limitations.
- Review and approval references.

The plan should make the relationship between a requirement and its verification clear.

## 16. Project Decision Record standard

A PDR records a decision that may affect more than one change.

Suggested sections:

- Title and status.
- Date and decision owner.
- Context and problem.
- Constraints.
- Options considered.
- Decision.
- Reasons for the decision.
- Consequences and trade-offs.
- Related decisions and artifacts.

Accepted PDRs should not be silently rewritten. A new PDR should supersede an earlier decision and link to it.

## 17. Implementation report standard

The final report should be based on evidence and include:

- Change summary.
- Related request, specification, plan, and task IDs.
- Tasks completed, incomplete, or blocked.
- Files created, modified, or deleted.
- Tests created or modified.
- Tests executed and actual results.
- Review findings and their disposition.
- Deviations from the approved plan or specification.
- Deferred work and backlog references.
- Known limitations.
- Human validation outcome.
- Final status and relevant approvals.

Do not claim tests passed unless the recorded execution confirms it. Clearly identify tests that were not run and why.

## 18. Index files

Indexes provide a quick listing of artifacts and support future validation.

Example `sdlc/registry/change-requests/index.yml`:

```yaml
version: 1
years:
  - year: 2026
    path: 2026/index.yml
```

Example `sdlc/registry/change-requests/2026/index.yml`:

```yaml
version: 1
year: 2026
items:
  - id: CR-0001
    file: CR-0001-add-customer-export.md
    status: open
```

An index should not become a second source of truth for detailed artifact content. Keep it to fields needed for discovery, listing, and validation. The artifact itself remains authoritative for its full content.

## 19. Validation expectations

Future codesdlc tooling should be able to check at least:

- Required metadata fields are present.
- IDs are unique and follow configured conventions.
- Referenced artifacts exist.
- Index entries point to valid files.
- Status values are recognized.
- Approval records reference the correct artifact and version.
- Approved artifacts have the required approval evidence.
- Required relationships are present for the selected workflow profile.
- Human-owned request content has not been changed by an unauthorized update, where Git history or another reliable baseline is available.

Validation should report actionable errors and warnings. A validator must not silently repair or rewrite human-owned or approved artifacts.
