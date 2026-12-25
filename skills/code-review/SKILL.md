---
name: code-review
description: Independently review implementation changes against the approved specification, plan, project rules, and test evidence. Use after implementation and before human validation.
---

# Code Review

## Purpose

Assess whether a change is correct, maintainable, secure, testable, and consistent with the approved work. Review is an independent assessment, not an approval gate.

## When to use

Use after implementation and before human validation, when the change has an approved scope and reviewable code and verification evidence.

## When not to use

Do not use this skill to review a request or draft specification, grant human approval, or validate behavior with end users. Use the corresponding lifecycle activity instead.

## Independence

Review the actual changes and evidence. Do not rely only on the implementation author's summary.

When practical, use a separate agent or session from the implementation author. If the same agent performs both activities, disclose that limitation. Never describe a self-review as independent.

## Review inputs

Read the current versions of:

- Approved specification and acceptance criteria.
- Approved implementation plan and relevant tasks.
- Approved test plan.
- Project rules, agent rules, and applicable accepted PDRs.
- Implementation report or handoff notes.
- Actual source diff and relevant surrounding code.
- Test output and other verification evidence.

Confirm that the reviewed changes correspond to the approved artifact versions. Raise any mismatch.

## Review procedure

1. Establish the exact diff, including added, changed, deleted, and renamed files.
2. Trace changed behavior to specification requirements and task acceptance criteria.
3. Inspect relevant surrounding code, callers, interfaces, data contracts, and failure paths.
4. Evaluate correctness, edge cases, error handling, security, authorization, performance, accessibility, and maintainability as applicable.
5. Inspect tests for meaningful coverage, assertions, and alignment with the approved test plan.
6. Check documentation, configuration, migrations, and operational changes where relevant.
7. Run appropriate checks when authorized and practical. Distinguish checks run by the reviewer from evidence supplied by the author.
8. Record findings with enough detail for the author to reproduce and address them.

Do not broaden the review into unrelated redesign or stylistic preference.

## Finding format

For each finding, include:

- **ID:** stable within the review, such as `REV-001`.
- **Severity:** Critical, High, Medium, or Low.
- **Location:** file and line or the smallest useful code range.
- **Issue:** what is wrong or missing.
- **Impact:** the concrete consequence or risk.
- **Evidence:** the relevant code path, requirement, test, or observed behavior.
- **Suggested direction:** a concise way to address it, without prescribing unnecessary implementation detail.

Use severity consistently:

- **Critical:** likely severe security, data-integrity, or system-wide failure.
- **High:** major functional failure, serious security weakness, or a requirement that is materially unmet.
- **Medium:** meaningful defect or maintainability issue that should normally be fixed before completion.
- **Low:** limited impact, minor defect, or non-blocking improvement.

Do not report speculative concerns as confirmed defects. Label uncertainty and state what evidence would resolve it.

## Review outcomes

Choose one outcome:

- **Findings require changes:** one or more material findings need correction.
- **No material findings:** no material issue was identified within the review scope.
- **Unable to complete:** missing access, evidence, or environment prevents a reliable review.

A review outcome is not human approval. Do not approve the specification, authorize scope changes, waive a gate, or mark the change complete.

## Review record

Create or update a `REVIEW` artifact containing:

- Review ID and date.
- Change request, specification, plan, task, and test-plan references with versions.
- Scope and files reviewed.
- Reviewer identity or agent/session, including independence limitations.
- Checks performed and results.
- Findings and severity.
- Outcome.
- Outstanding questions or limitations.

After findings are addressed, review the corrective diff. Close findings only when supported by evidence. Preserve the review history rather than silently replacing prior findings.