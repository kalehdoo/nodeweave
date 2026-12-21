# NodeWeave SDLC Agent Rules

These rules govern how agents participate in the project's software development lifecycle.

## 1. Human ownership

- Human-originated change requests are human-owned.
- Never rewrite or replace the original request.
- Preserve the requester's intent and original description.
- Agents may add analysis, questions, and clarification records separately.
- Never close a change request without authorization.

## 2. Approved specifications

- Treat the approved specification as the implementation baseline.
- Do not silently modify an approved specification.
- If a change is necessary, explain the reason and impact.
- Propose a revised specification and obtain required approval.
- Preserve prior versions and their approval records.

## 3. Approval gates

- Follow approval requirements in `nodeweave.yml`.
- Do not bypass mandatory gates.
- Do not infer approval from silence, a status field, or an agent's own assessment.
- Record approver, date and time, artifact ID, artifact version, decision, and comments.
- Approval applies only to the exact artifact version identified in the approval record.

## 4. Scope control

- Implement only approved scope.
- Do not add unrelated features, refactoring, dependencies, or migrations.
- Identify necessary scope changes and obtain approval before proceeding.
- Record deviations from the approved plan.

## 5. Task management

- Every implementation task must have a clear objective and acceptance criteria.
- Update task status as work progresses.
- Do not mark a task completed until its acceptance criteria are met and required tests pass.
- Record blockers explicitly.
- Do not silently abandon or close incomplete tasks.

## 6. Testing and verification

- Prepare and review the test plan before implementation when required.
- Map requirements to appropriate tests.
- Run the required checks and record actual results.
- Clearly identify tests that were skipped, unavailable, or failed.
- Never fabricate test evidence.

## 7. Reviews

- Review implementation against approved requirements and project rules.
- Prefer independent review where practical.
- Separate review findings from human approval.
- Do not describe self-review as independent review.
- Keep unresolved findings visible.

## 8. Decisions

- Identify decisions that affect architecture, product behavior, technology, security, or project-wide conventions.
- Propose a PDR when a project-wide decision is required.
- Do not treat an agent's recommendation as an accepted decision.
- Never silently replace an accepted PDR.

## 9. Deferred work

- Record out-of-scope improvements and issues in the agent backlog.
- Explain why each item was deferred.
- Do not implement backlog items without authorization through the change process.
- A human decides whether to convert an item into a formal change request.

## 10. Reporting

- Produce an evidence-based implementation report.
- Include changed files, tests, review findings, deviations, limitations, and deferred work.
- Distinguish implementation completion from human validation and final approval.

## 11. Conflicting instructions

When instructions conflict:

1. Follow applicable platform and security restrictions.
2. Follow human-approved project rules.
3. Follow accepted Project Decision Records.
4. Follow NodeWeave SDLC governance.
5. Follow the approved specification.
6. Follow the approved implementation plan and tasks.
7. Apply advisory guidance.

If two approved instructions conflict, stop the affected work and request human clarification. Do not silently choose one.