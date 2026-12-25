# Artifact Validation Rules

## 1. Purpose

Artifact validation checks the structural integrity, consistency, traceability, and governance of codesdlc project artifacts.

The validation engine must detect missing information and inconsistent references before they affect later lifecycle stages.

Validation is read-only. It must never silently repair or rewrite artifacts.

## 2. Validation levels

codesdlc supports three validation levels.

### Level 1: Structural validation

Checks whether artifacts follow their expected formats.

Examples:

- Valid Markdown frontmatter.
- Required metadata fields.
- Valid status values.
- Correct date formats.
- Valid artifact identifiers.
- Required sections.

### Level 2: Referential validation

Checks whether artifacts correctly reference one another.

Examples:

- Change request references.
- Specification references.
- Plan and task relationships.
- Requirement-to-test traceability.
- Review and approval references.

### Level 3: Governance validation

Checks whether the lifecycle controls have been satisfied.

Examples:

- Required approvals exist.
- Approval applies to the current artifact version.
- Required reviews are complete.
- Implementation does not exceed approved scope.
- Human validation is recorded before completion.

## 3. Common metadata rules

Every artifact must have:

- A unique ID.
- A title.
- A valid status.
- A creation date.
- An update date.

Versioned artifacts must also have a version number.

Dates must use ISO 8601 format.

Use timezone-aware timestamps when exact approval or audit time matters.

Artifact IDs must be stable and must never be reused.

## 4. Identifier validation

Default identifier formats:

| Artifact | Format |
|---|---|
| Change Request | CR-0001 |
| Agent Backlog | AB-0001 |
| Specification | SPEC-0001 |
| Implementation Plan | PLAN-0001 |
| Task | TASK-0001 |
| Test Plan | TEST-PLAN-0001 |
| Review | REVIEW-0001 |
| Approval | APPROVAL-0001 |
| Report | REPORT-0001 |
| Project Decision Record | PDR-0001 |

The configured numbering prefixes must be used.

Duplicate IDs are validation errors.

## 5. Status validation

Each artifact type has an allowed status set.

| Artifact | Allowed statuses |
|---|---|
| Change Request | open, in_progress, closed |
| Agent Backlog | open, accepted, closed, rejected |
| Specification | draft, in_review, changes_requested, approved, superseded, rejected |
| Plan | draft, in_review, approved, superseded |
| Task | todo, in_progress, blocked, in_review, completed, cancelled |
| Test Plan | draft, in_review, approved, superseded |
| Review | in_progress, completed |
| Approval | pending, approved, rejected, changes_requested |
| Report | draft, final |
| PDR | proposed, accepted, rejected, superseded |
| CDR | proposed, accepted, rejected, superseded |

A status transition must follow the applicable lifecycle rules.

Changing a status directly in metadata does not replace required approval evidence.

## 6. Reference validation

Check that:

- Every referenced artifact exists.
- The referenced artifact ID is valid.
- The reference points to the intended artifact type.
- Required parent-child relationships are present.
- Superseded artifacts retain their historical references.
- Approval records identify the exact artifact version.

Broken references are errors.

Optional references to external systems may be warnings if the referenced system is unavailable.

## 7. Approval validation

When an approval is required, verify:

- An approval artifact exists.
- Its status is approved.
- It identifies the correct artifact.
- It identifies the exact artifact version.
- It identifies an authorized human approver.
- It contains a decision date and time.
- It contains the approval decision.
- Any approval conditions are recorded.

An approved status without supporting approval evidence is invalid.

An approval for an older specification version does not approve a newer version.

## 8. Requirement traceability

For standard and high-impact changes, validate traceability across:

    Change Request
        |
        v
    Specification Requirements
        |
        v
    Implementation Tasks
        |
        v
    Test Cases
        |
        v
    Verification Results
        |
        v
    Implementation Report

Identify requirements without implementation tasks.

Identify requirements without appropriate test coverage.

Identify tasks without specification references.

Identify test cases without requirement references where traceability is required.

## 9. Lifecycle consistency

Examples of invalid conditions:

- Implementation started without required readiness approval.
- A task marked completed without required verification evidence.
- A review marked completed while its outcome is still pending.
- A change request closed while required lifecycle activities remain incomplete.
- An implementation report marked final while required human validation is pending.
- A superseded specification still being used as the active implementation baseline.

Some conditions may be warnings rather than errors when the workflow profile does not require the relevant activity.

## 10. Validation results

Each validation finding should contain:

- Rule ID.
- Severity.
- Artifact ID.
- File location.
- Description.
- Suggested correction.

Severity levels:

- Error: Invalid structure, broken reference, or violated mandatory governance rule.
- Warning: Inconsistency, missing recommended information, or potential lifecycle problem.
- Information: Advisory observation.

## 11. Validation behavior

The validator must:

- Never modify project artifacts.
- Produce human-readable output.
- Support machine-readable output in a future CLI version.
- Report all detectable findings in one execution where practical.
- Avoid reporting the same underlying problem repeatedly.
- Distinguish validation failures from missing optional information.

## 12. Future extensions

Potential future capabilities:

- Custom artifact types.
- Project-specific validation rules.
- CI/CD validation.
- Cross-repository artifact references.
- Signed approval records.
- Artifact history and integrity verification.