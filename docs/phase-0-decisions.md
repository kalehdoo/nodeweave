# Phase 0 — Baseline and product decisions

**Status:** Decisions recorded for implementation following the user's instruction to proceed.

This note resolves the Phase 0 questions in [`new-design-plan.md`](new-design-plan.md). The product vision and proposed structure in [`new-design.md`](new-design.md) remain the source of product scope; this document makes their implementation consequences explicit.

## 1. Artifact layout and source of truth

- Markdown/YAML artifact files are authoritative. Indexes and the artifact catalog are derived navigation data and must be rebuildable.
- `sdlc/config/codesdlc.yml` is the canonical project configuration file for new installations.
- `sdlc/registry/change-requests/` and `sdlc/registry/agent-backlog/` hold CR and AB artifacts plus their indexes. CRs remain year-grouped; their ID sequence is project-wide, not reset each year.
- Other change artifacts are organized by type under `sdlc/`: `decisions/` (CDR), `specifications/`, `plans/`, `tasks/`, `test-plans/`, `reviews/`, `approvals/`, and `reports/`.
- Project-wide PDRs live under `docs/decisions/`; they are not children of an individual CR.
- The generated catalog defaults to `.codesdlc/internal/artifact-catalog.yml` and is not a source of truth.
- `artifacts.root` is project-root-relative. `artifacts.directories.*` are relative to that root. Project decision locations and project documentation paths are project-root-relative. Catalog paths and other configured paths are project-root-relative unless a field explicitly says it is relative to `artifacts.root`.
- Relationship direction is explicit in metadata: CR → SPEC; SPEC → PLAN / TEST-PLAN / REVIEW / REPORT; PLAN → TASK; CR → CDR. A PDR is project-wide and can be referenced by any relevant artifact. Cross-references are IDs, not inferred from filenames or prose.
- A CR is intentionally minimal: title, original request text, creator, type, and lifecycle metadata. It is not a specification; discovery captures context, outcomes, risks, scope, and questions in downstream artifacts. `related_artifacts` is optional, never required at intake.

## 2. IDs, versions, statuses, and approvals

- IDs use the configured artifact-type prefix and a zero-padded sequential number. Each artifact type has its own monotonically increasing sequence; the prefix makes IDs unambiguous across types. CR numbering is one sequence across all years.
- IDs are never reused, including after rejection, cancellation, or deletion. Allocators must check both artifact files and indexes and handle concurrent creation safely.
- Artifacts that participate in review/approval carry a positive integer `version`, beginning at `1`. A material content change increments the version. Approval evidence references the exact approved version; a later material change does not inherit approval automatically.
- Use ISO 8601 dates/timestamps. Approval timestamps include a timezone.
- Initial status vocabulary follows `docs/artifact-standards.md`: CR `open | in_progress | closed`; AB `open | accepted | closed | rejected`; SPEC `draft | in_review | changes_requested | approved | superseded | rejected`; PLAN and TEST-PLAN `draft | in_review | approved | superseded`; TASK `todo | in_progress | blocked | in_review | completed | cancelled`; PDR `proposed | accepted | rejected | superseded`; REVIEW `in_progress | completed`; APPROVAL `pending | approved | rejected | changes_requested`; REPORT `draft | final`.
- Status is not approval evidence. An artifact whose status says `approved` must have an approval record when the configured workflow requires one. Approval records identify the artifact, exact version, gate, decision, human approver, timestamp, and comments/evidence as available.
- Human-originated CR request text and accepted/approved artifact versions are protected. Changes require explicit authorization and preserved history; agents cannot create approval evidence on behalf of a human.

## 3. Workflow profile governance

- The configured workflow profile is the project default. For an individual change, a human determines/approves any profile override; an agent cannot select a weaker profile to avoid controls.
- `trivial` may omit documentation/review stages only where project configuration explicitly allows it. It cannot weaken security restrictions or any explicitly required human approval.
- `standard` follows the configured specification, planning, test readiness, review, and human validation requirements.
- `high_impact` adds risk assessment, independent review, and stronger validation/approval requirements; agents cannot downgrade it.
- Project/security restrictions and human-approved project rules outrank the framework defaults and change-specific artifacts. Conflicts are surfaced for human resolution rather than silently resolved by an agent.

## 4. Migration and compatibility

- New installations use the `codesdlc` package/binary, `codesdlc` config/schema filenames, and `.codesdlc/` internal state paths.
- Existing project artifacts are not moved, renamed, normalized, or overwritten by initialization or validation. Configured paths allow brownfield projects to retain their existing layout.
- Existing `sdlc/config/nodeweave.yml` remains readable as a fallback only when the canonical `sdlc/config/codesdlc.yml` is absent. The fallback is read-only; codesdlc does not write to it or silently create a second config beside it. A future explicit migration command should show a diff, validate the migrated config, and require user confirmation before writing.
- The fallback is transitional through the pre-1.0 period. Before 1.0, provide a deprecation warning and a documented migration path; do not remove fallback support until a later breaking release has been announced.
- The package identity is already `codesdlc`. The local CLI command name and in-repository references have been updated. No `nodeweave` executable alias is added unless user demand justifies one.
- Renaming the hosted Git repository is an external operation. It must be performed by a repository owner; afterward, update canonical URLs, badges, and clone/install documentation. The local checkout directory name is not treated as application configuration.

## 5. Implementation implications

These decisions do not mean all behavior is already implemented. Phase 1 still needs to:

1. Implement the complete configuration contract and path checks, including the relative-to-project vs relative-to-artifact-root rules above.
2. Add artifact schemas/templates and PDR/CDR handling.
3. Enforce the relationship, status, ID, version, and approval rules in core validation and CLI services.
4. Add tests for legacy config fallback, traversal/symlink handling, relationship failures, approval version mismatches, and concurrent ID allocation.
