---
name: implementation-report
description: Produce an evidence-based report of completed or attempted codesdlc implementation work for human validation and lifecycle tracking.
---

# Implementation Report

## Purpose

Create a concise, auditable account of what changed, what was verified, what remains open, and what requires human attention.

The report records evidence. It does not grant approval or declare human validation complete.

## When to use

Use after implementation work has been attempted, when the result and evidence need to be handed off for review or human validation.

## When not to use

Do not use this report to substitute for code review, human approval, or human validation, and do not claim those activities occurred without recorded evidence.

## Required evidence

Gather information from available project artifacts and the working environment:

- Change request and approved specification, including versions.
- Approved plan, tasks, and test plan.
- Current task statuses and approval records.
- Git diff and status, where available.
- Test, build, lint, type-check, security-scan, and other relevant command output.
- Completed code review and unresolved findings.
- Documented deviations, blockers, and deferred work.

Do not infer successful execution from a command being listed in a plan or from an agent's statement that it should have passed.

If Git or test evidence is unavailable, state that limitation explicitly.

## Report contents

Create a `REPORT` artifact with these sections:

1. **Summary**
   - Change request and approved scope.
   - Overall implementation result.
   - Whether the work is ready for human validation, still blocked, or incomplete.

2. **Artifact references**
   - IDs and versions of the change request, specification, plan, tasks, test plan, review, and relevant approvals.

3. **Implementation**
   - Brief description of behavior delivered.
   - Files created, modified, deleted, or renamed.
   - Important technical decisions and references to accepted PDRs.

4. **Acceptance criteria**
   - Each criterion and its status.
   - Evidence supporting completion.
   - Any criterion not met or not verified.

5. **Verification**
   - Commands or procedures actually run.
   - Environment and relevant version details when available.
   - Pass, fail, skipped, or not run for each check.
   - Link or reference to test output where available.

6. **Review**
   - Review artifact and outcome.
   - Open findings and their severity.
   - Corrections made after review.

7. **Deviations and limitations**
   - Differences from the approved plan.
   - Known defects, constraints, assumptions, and unverified behavior.

8. **Deferred work**
   - Related agent-backlog IDs.
   - Explain why each item was deferred.
   - Do not silently expand the current change request to include deferred items.

9. **Human validation**
   - Acceptance checks for the human to perform.
   - Any required environment, data, or access.
   - Human validation status, left pending until an authorized human records the result.

## Evidence and accuracy rules

- Distinguish implemented, tested, reviewed, and human-validated states.
- Report exact outcomes. Do not use vague claims such as "fully tested" without defining the checks.
- Do not claim all acceptance criteria are met if any are unverified.
- Do not hide failed, skipped, or unavailable checks.
- Do not claim a review passed when material findings remain open.
- Do not infer approval from artifact status, silence, or the report itself.
- Keep the report factual and concise. Link to detailed logs and artifacts instead of copying large outputs.

## Final handoff

Present the report location and a short handoff summary. Identify the specific human decisions or validation steps still required.

The lifecycle may proceed to completion only after the required review and human validation gates have been satisfied and recorded.