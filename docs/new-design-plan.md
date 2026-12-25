# codesdlc Redesign Implementation Plan

This plan tracks the work to evolve NodeWeave into **codesdlc**, based on [`new-design.md`](new-design.md).

## Status key

- `[x]` Complete and verified in the repository.
- `[ ]` Not complete.
- **In progress** means some work exists, but the task or its exit criteria are not complete.

## Current summary

- **Phase 0 — Baseline and product decisions:** Complete. Decisions are recorded in [`phase-0-decisions.md`](phase-0-decisions.md); implementation of those decisions continues in Phase 1.
- **Phase 1 — Framework foundation:** In progress. Naming/config alignment, artifact relationships, decision records, sample files, and substantial validation are implemented; broader allocator, validation, and compatibility tasks remain.
- **Phase 2 — Initialization:** Core greenfield/brownfield flows and agent selection are implemented; web-interface integration remains reserved.
- **Phase 3 — Agent integration:** Adapters and managed skill installation are implemented; cross-agent consistency testing remains intentionally deferred.
- **Phase 4 — CLI workflow and artifact management:** In progress. Shared in-memory and persisted/rebuildable catalogs, `list`, `show`, `search`, `status`, and template-backed artifact creation are implemented; lifecycle readiness diagnostics and remaining migration/recovery tasks remain.
- **Phases 5–7:** Not started.

---

## Phase 0 — Baseline and product decisions

### Inventory the current application

- [x] Map the package layout, CLI commands, artifact formats, templates, tests, and current agent integrations.
- [x] Compare existing behavior with the product plan and identify reusable functionality.
- [x] Identify package, CLI, config, schema, documentation, and repository references that need renaming.

### Resolve design ambiguities before implementation

- [x] Confirm the canonical artifact directory layout and how the registry relates to artifact directories (see [`phase-0-decisions.md`](phase-0-decisions.md)).
- [x] Define the configuration contract, including the proposed Git branching policy and its validation requirements.
- [x] Specify initial artifact statuses, ID/version rules, required approval evidence, and protected-artifact behavior.
- [x] Decide which workflow-profile requirements are configurable and which are non-bypassable governance rules.

### Define migration and compatibility policy

- [x] Decide how existing NodeWeave configuration and artifacts transition to codesdlc without implicit moves or overwrites.
- [x] Preserve existing project data by default; the current config fallback reads the old config path without moving or rewriting it.
- [x] Define the compatibility window for old config paths and the policy for old package/executable names.
- [x] Record that a GitHub repository rename is an owner-operated external step, with URL/documentation updates afterward.

**Exit criteria — met:** The application inventory, migration/compatibility policy, artifact layout, configuration direction, artifact rules, and workflow governance decisions are recorded in [`phase-0-decisions.md`](phase-0-decisions.md).

---

## Phase 1 — Framework foundation

### Standardize codesdlc naming

- [x] Standardize the package identity and executable name as `codesdlc` (the package metadata was already named `codesdlc`; the CLI program name and related references are now aligned).
- [x] Rename the config and schema files used for new projects to `codesdlc.yml` and `codesdlc.schema.json`.
- [x] Update in-repository documentation, templates, tests, and internal references to use codesdlc naming.
- [ ] Complete the GitHub repository rename and update hosted URLs/badges after the repository is renamed.
- [ ] Decide whether any old executable/package aliases are needed during a compatibility period.

### Establish the shared core boundary

- **In progress** — config, artifact IDs/definitions, registry persistence, relationships, and workflow-gate checks now have shared core implementations; additional CLI operations still need to be moved onto them.
- [x] Centralize artifact types, prefixes, statuses, and ID parsing/sequencing in core.
- [x] Extract metadata relationship-reference collection into core and validate those references alongside body references.
- [x] Centralize root/year registry models, structural validation, empty-index creation, and year registration in `src/core/registry.ts`; use these helpers from creation, initialization, and validation.
- [x] Move atomic registry file writes into core and reuse them for CR creation and initialization.
- [x] Validate known relationship fields against target artifact types; missing references continue to be rejected.
- [x] Add workflow-gate validation using project workflow configuration and exact-version approval evidence, including readiness requirements before active task work.
- [ ] Ensure all CLI commands call shared core services rather than duplicating business logic.

### Finalize and implement configuration

- [x] Set `sdlc/config/codesdlc.yml` as the new-project default.
- [x] Align the schema with the template’s project-file mappings, catalog settings, decision locations, and proposed Git branching fields.
- [x] Keep legacy v1 configuration shapes accepted where needed for compatibility.
- [x] Treat project paths as project-root-relative by default in the config template.
- [x] Keep existing `sdlc/config/nodeweave.yml` readable as a fallback without silently moving or rewriting it.
- [ ] Complete validation for every config field and all configured paths before artifact operations.
  - [x] Reject absolute paths, traversal outside the project/artifact roots, and symlink-resolved escapes for supported configured paths; guard selected config paths before reading them.
  - [x] Apply validated custom artifact-directory mappings to artifact scanning and registry-index validation, including configured project/change decision locations.
  - [x] Apply custom artifact-directory mappings consistently across existing CLI operations.
    - [x] Change-request creation resolves its configured registry directory; regression-tested with a non-default location.
    - [x] Initialization reads an existing project config and creates artifact directories and CR/AB indexes at its configured locations; default initialization remains unchanged.
    - [x] PDR/CDR creation honors configured decision locations, covered by non-default path tests.
    - [ ] Any future artifact-creation commands must use the shared configured-path resolvers.
- [x] Finalize schema/version migration behavior and document it: version 1 only, reject unsupported versions, canonical config precedence, and read-only legacy fallback with no implicit migration.

### Define artifact schemas and relationships

- [x] Establish metadata and status conventions for CR, AB, SPEC, PLAN, TASK, TEST-PLAN, PDR, CDR, REVIEW, APPROVAL, and REPORT. Common required fields and initial versions are checked across all templates; status tables match centralized definitions.
- [ ] Add and validate explicit parent and related-artifact references.
  - [x] Centralize required TASK `specification` and `plan` metadata references and reject missing or malformed IDs; existing typed-reference checks verify target types and existence.
  - [x] Require CR parents for SPEC and PLAN, a SPEC parent for TEST-PLAN, and existing PLAN/SPEC parents for TASK; verify target types and existence.
  - [x] Require REVIEW links to CR and SPEC and require REPORT to include at least one `related_artifacts` ID; AB references remain optional because source/change context varies.
- [ ] Define sequential ID allocation and prevent reuse within each artifact type/prefix.
  - [x] CR allocation checks indexed/filed IDs across years; PDR/CDR allocation scans project Markdown before exclusive creation. Regression coverage includes an archived ID outside the configured decision folder.
  - [ ] Add controlled allocators for the remaining artifact types and define deleted-artifact tombstone behavior.
- [x] Tie approval records to the exact artifact version approved and validate the evidence (target type, ID, current version, human approver, decision, date/time, and timezone).

### Complete templates and decision records

- [x] Keep the CR intake template minimal and align the CLI prompts/rendering with its fields (`title`, `created_at`, `created_by`, `type`, `status`, and original request text).
- [x] Add or revise templates for every planned artifact type and install the complete template set into initialized projects.
  - [x] Add a CDR template and align PDR metadata with shared conventions; install both under the project artifact-template directory.
  - [x] Add the validator-required initial version to all 11 artifact templates and guard against omissions in tests.
- [ ] Implement PDR and CDR creation and relationship rules.
  - [x] Require CDR-to-CR links, validate decision supersession links against the same decision type, and retain optional cross-artifact references.
  - [x] Add a PDR/CDR creation command using configured decision locations, templates, CDR-to-CR existence checks, sequential project-wide IDs, and exclusive file creation.
- [x] Update CR templates to support optional plural `related_artifacts` references without adding an intake prompt; new CRs default to an empty list.

### Harden validation and tests

- [x] Add a regression test that initializes a new project and validates its generated config.
- [x] Add `examples/sample-project/` as user-facing reference data, include it in the npm package, and validate it in the automated test suite.
- [x] Centralize artifact type/prefix/status definitions in core and add CDR recognition; the sample covers CR, CDR, SPEC, PLAN, TASK, TEST-PLAN, REVIEW, APPROVAL, REPORT, and PDR.
- [x] Align artifact-template date keys with validator conventions (`created_at` / `updated_at`; approval records retain their approval-specific fields).
- [ ] Validate all artifact metadata, paths, IDs, statuses, and relationships.
- [ ] Detect missing files, broken references, duplicate IDs, and inconsistent workflow state across artifact types.
- [ ] Add comprehensive automated coverage for valid and invalid configurations, artifacts, and relationships.

**Exit criteria:** A brownfield project can initialize; users can create CRs and related artifacts; configuration supports alternate layouts; and artifact relationships validate through agent-independent core services.

---

## Phase 2 — Greenfield and brownfield initialization

### Greenfield initialization

- [x] Create the configured directory structure, starter docs, templates, indexes, and default configuration.
- [x] Install selected agent instructions and skills.
- [x] Validate the initialized project.

### Brownfield discovery

- [x] Detect existing documentation paths, common project files, engineering instructions, supported agent instruction files, and project markers; report findings during `init` without modifying them.
- [x] Present detected project and selected-agent files for mapping during interactive `init`; `--yes` uses detected paths as defaults, and mappings are constrained to the project root.
- [x] Preserve existing project files and never overwrite documentation without explicit permission; regression tests cover README, project rules, agent instructions, and legacy config.
- [x] Write confirmed mappings into a newly created config and validate the generated config; existing config and detected business/source files remain untouched.

### Interface selection

- [x] Support `codesdlc init --interface cli`; reserve `--interface web` and reject it clearly until local UI setup exists.
- [ ] Ensure selecting the web interface includes CLI functionality rather than replacing it.

**Exit criteria:** Both initialization paths are safe and covered by tests, including projects with existing files and non-default layouts.

---

## Phase 3 — Agent integration

- [ ] Maintain canonical methodology and focused skills in the codesdlc repository.
- [x] Define each skill’s purpose, use conditions, inputs, outputs, constraints, and applicable references; a structural regression test checks all canonical skills.
- [x] Add Codex and Claude Code adapter definitions for their instruction entry points and skill install paths; test each adapter’s installation layout.
- [x] Install and reinitialize managed adapter/skill files using content hashes; preserve user-modified or untracked files and report conflicts.
- [ ] Test that supported agents produce consistent artifact structures and preserve approval gates.

**Exit criteria:** One project works with both initial agents, and agents cannot bypass required human approvals.

---

## Phase 4 — CLI workflow and artifact management

- [ ] Preserve and improve `init`, `create-change-request`, `validate`, and `validate-artifacts` under the `codesdlc` executable.
- [ ] Implement `create-artifact`, `list`, `show`, `search`, and `status` using shared core services.
  - [x] Add shared artifact-catalog reading and `list` with type/status filters; tested against the 12-artifact reference project.
  - [x] Add `show <id>` to display the original artifact from the shared configured catalog; duplicate and missing IDs are reported.
  - [x] Add `create-artifact` for template-backed non-CR/non-decision artifact types. It uses configured paths and templates, safely allocates IDs, checks required parent references and supplied references, handles REPORT `related_artifacts`, and ties pending APPROVAL drafts to the current exact artifact version. Stale frontmatter references are removed and body example IDs become placeholders so they cannot be mistaken for live links.
  - [x] Add `search` across artifact metadata and full Markdown contents, with optional type and status filters.
  - [x] Add `status` summary by artifact status, with optional type/prefix filtering.
- **In progress** — Add safe ID allocation, registry/index maintenance, relationship navigation, and filtering.
  - [x] Add `show <id> --related` for outgoing and incoming catalog relationships.
  - **In progress** — `create-artifact` now reserves IDs in `.codesdlc/internal/id-ledger.yml` before writing, with an allocation lock; ledger reservations survive artifact deletion. Existing CR and decision creation still use their own allocation paths, so common-ledger coverage and registry/index reconciliation remain.
- [ ] Build a rebuildable catalog for IDs, types, titles, statuses, versions, paths, relationships, and cross-references.
  - [x] Build an in-memory catalog from configured directories with IDs, types, titles, statuses, versions, paths, and metadata relationships.
  - [x] Add `codesdlc catalog rebuild` to atomically persist a YAML catalog at the configured path (or safe default), and include artifact IDs referenced in Markdown bodies.
- [x] Apply shared workflow readiness and exact-version approval checks in validation and `status`; status reports blockers using the full catalog even when artifact counts are type-filtered. Keep deferred work separate from approved scope.
- [ ] Improve migration/recovery diagnostics and support rebuilding generated indexes without modifying source artifacts.

**Exit criteria:** Users can manage and trace the lifecycle from the CLI, rebuild the catalog, and detect structural and governance issues.

---

## Phase 5 — Brownfield end-to-end validation and release

- [ ] Run the complete workflow in the Nodeberries brownfield project, including initialization, related artifacts, validation, approvals, and reporting.
- [ ] Fix pilot gaps, prioritize safe preservation and traceability, and record remaining limitations.
- [ ] Verify package metadata, executable naming, install instructions, and release documentation.
- [ ] Publish only after the Phase 1 exit criteria are met.

---

## Phase 6 — Read-only local web application

### Server and frontend

- [ ] Add Fastify and React/Vite/TypeScript around shared core services.
- [ ] Bind to `127.0.0.1`, default port `4317`.
- [ ] Restrict filesystem operations to the selected project and validate paths, including symlinks.

### Initial read-only screens

- [ ] Project dashboard: open, active, blocked, and approval-pending work.
- [ ] Change requests: list, filter, detail, status, and associated artifacts.
- [ ] Artifact explorer: browse, search, inspect metadata/relationships, and open original files.
- [ ] Change detail: artifact hierarchy and missing/pending items.
- [ ] Project decisions: PDRs and related CDRs.
- [ ] Configuration: settings, path validation, and detected project-file mappings.

### Synchronization and safety

- [ ] Scan artifacts at startup and build an in-memory catalog.
- [ ] Watch for external file changes and refresh the catalog.
- [ ] Read project content from files and reuse CLI validation logic.
- [ ] Protect future write endpoints from cross-origin requests.
- [ ] Keep the initial UI read-only; do not add editing or approval actions in this phase.

**Exit criteria:** Users can browse and search without the CLI, external changes appear in the UI, and project files remain authoritative.

---

## Phase 7 — Editing and collaborative governance (later)

- [ ] Add draft artifact creation and editing with validation before save.
- [ ] Detect concurrent file changes before overwriting.
- [ ] Add version comparison and change history.
- [ ] Add approval recording with authorization checks and exact-version evidence.
- [ ] Extend review policies, multiple reviewers, impact analysis, audit exports, and additional adapters based on user demand.

---

## Cross-cutting acceptance criteria

- [ ] Existing project files are preserved unless the user explicitly authorizes changes.
- [ ] CLI and UI use the same core rules and validation.
- [ ] Required human approval gates cannot be bypassed by agents or interfaces.
- [ ] Generated indexes and catalogs are rebuildable from authoritative artifacts.
- [ ] Tests and reports distinguish executed checks from checks that were not run.
- [ ] Security-sensitive filesystem and local-server behavior is covered by tests.
