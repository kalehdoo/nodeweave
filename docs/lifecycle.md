# codesdlc Lifecycle

## 1. Purpose

This document defines the stages, transitions, and approval gates for a change managed with codesdlc.

The lifecycle is a reference workflow. Projects may configure lighter or more rigorous paths, but must make their rules explicit. Required approval gates cannot be skipped by an agent.

## 2. Lifecycle overview

```text
Human change request
        |
        v
1. Intake
        |
        v
2. Discovery and alignment
        |
        v
3. Request review
        |
        v
4. Specification
        |
        v
5. Specification review
        |
        v
   GATE 1: Human approves specification
        |
        v
6. Implementation planning
        |
        v
7. Task generation
        |
        v
8. Test planning and review
        |
        v
   GATE 2: Human approves implementation readiness
        |
        v
9. Implementation
        |
        v
10. Test execution and code review
        |
        v
11. Human validation
        |
        v
   GATE 3: Human accepts the result
        |
        v
12. Completion and reporting
```

Decision proposals and project documentation updates may occur at any stage when needed. A material decision that affects the approved specification must be resolved through the appropriate approval process before affected implementation continues.

## 3. Lifecycle states

A change request may use a simple human-facing status such as:

- **Open:** Recorded and awaiting review or prioritization.
- **In Progress:** Work has been authorized and is underway.
- **Closed:** The authorized human has decided that the request is complete or otherwise closed.

More detailed progress belongs in the linked lifecycle artifacts. Do not overload the change request status with every internal workflow state.

Each artifact has its own status where needed. Status values should be defined in the artifact standard or project configuration.

## 4. Phase definitions

### Phase 1: Intake

**Purpose:** Capture the human's request without changing its intent.

**Primary owner:** Requestor or authorized human.

**Input:**
- A problem, defect, enhancement, feature idea, refactoring need, or other change.

**Activities:**
- Create a change request with a unique ID.
- Record the original description in the requestor's words.
- Record only the minimal intake metadata and original request text.
- Identify the requestor in the CR metadata.
- Gather context, priority, scope, and expected outcomes during discovery rather than expanding the intake form.

**Output:**
- A recorded change request.

**Exit criteria:**
- The request has a unique identifier.
- Its original intent is recorded.
- It is available for review.

**Controls:**
- The original human-authored description is human-owned.
- An agent may suggest clarification, but must not rewrite the original request.
- The agent must not close the request without authorization.

### Phase 2: Discovery and alignment

**Purpose:** Establish a shared understanding before committing to a solution.

**Primary owner:** Implementing agent, with the human.

**Input:**
- Change request.
- Relevant project documentation, rules, decisions, and code.

**Activities:**
- Explore relevant project context and implementation patterns.
- Ask questions about intent, expected behavior, constraints, and priorities.
- Challenge assumptions and identify alternatives.
- Identify in-scope and out-of-scope behavior.
- Identify risks, dependencies, and unknowns.
- For engineering changes, investigate affected components and technical constraints.
- Identify candidate project-wide decisions or glossary updates.

**Output:**
- An agreed understanding of the problem and intended outcome.
- Open questions and assumptions clearly identified.
- Candidate decisions or follow-up work, where applicable.

**Exit criteria:**
- The human and agent have a sufficiently clear shared understanding to review the request and prepare a specification.
- Material unknowns are resolved or explicitly recorded for later resolution.

**Controls:**
- Discussion is not formal approval of a specification.
- Discovery depth should match the change profile.
- The agent must not invent answers to unresolved questions.

### Phase 3: Request review

**Purpose:** Determine whether the request is clear enough to proceed and identify relevant project constraints.

**Primary owner:** Implementing agent.

**Input:**
- Change request.
- Discovery outcome.
- Project knowledge and codebase.

**Activities:**
- Check clarity, scope, priority, feasibility, and expected outcome.
- Identify affected areas and dependencies.
- Check for duplicates or related requests.
- Identify conflicts with project rules or accepted decisions.
- Recommend a change profile.
- Ask for clarification or propose that the request be split if necessary.

**Output:**
- Request review findings and a recommendation to proceed, clarify, split, defer, or reject.

**Exit criteria:**
- The request is sufficiently understood to prepare a specification, or a clear blocker and required human action are recorded.

**Controls:**
- The agent may recommend a disposition but does not make an unauthorized priority or closure decision.
- The original request remains unchanged.

### Phase 4: Specification

**Purpose:** Describe the agreed change in a form that can be reviewed and implemented.

**Primary owner:** Implementing agent.

**Input:**
- Reviewed change request.
- Discovery findings.
- Relevant project knowledge and decisions.

**Activities:**
- Define the problem and goals.
- Describe expected behavior and functional requirements.
- Document technical requirements and constraints.
- Define scope and exclusions.
- Identify dependencies, risks, assumptions, and unresolved questions.
- Define observable acceptance criteria.
- Reference relevant PDRs and project rules.

**Output:**
- A draft specification with a unique ID.

**Exit criteria:**
- The specification is complete enough for independent review.
- Requirements and acceptance criteria are understandable and testable where practical.
- Material assumptions and unresolved questions are visible.

**Controls:**
- The specification must not claim approval before the approval decision is recorded.
- The draft must distinguish confirmed requirements from proposals and assumptions.

### Phase 5: Specification review

**Purpose:** Independently challenge the specification before implementation is planned.

**Primary owner:** Reviewer.

**Input:**
- Draft specification.
- Change request.
- Relevant project documentation and decisions.

**Activities:**
- Check completeness, clarity, consistency, feasibility, and scope.
- Look for missing scenarios, edge cases, dependencies, and risks.
- Check acceptance criteria for observability and testability.
- Check consistency with project rules and accepted PDRs.
- Record findings and required changes.

**Output:**
- Review findings and a recommendation: approve for human decision, revise, or block.

**Exit criteria:**
- Blocking review findings are resolved or explicitly accepted by an authorized human.
- The specification is ready for the human approval decision.

**Gate 1: Human specification approval**

The authorized human records approval of a specific specification version. The approval record must identify the approver, date, artifact version, and decision.

Implementation planning may be prepared earlier if useful, but implementation must not begin before the required specification and readiness approvals.

### Phase 6: Implementation planning

**Purpose:** Explain how the approved specification will be implemented.

**Primary owner:** Implementing agent.

**Input:**
- Approved specification.
- Project architecture, rules, decisions, and codebase.

**Activities:**
- Identify affected components, interfaces, data structures, and integrations.
- Describe the technical approach.
- Identify sequencing, dependencies, risks, compatibility concerns, and migrations.
- Identify documentation and operational changes.
- Identify work that can be parallelized safely.

**Output:**
- Draft implementation plan with a unique ID.

**Exit criteria:**
- The plan covers the approved scope.
- Dependencies, risks, and major technical decisions are identified.
- The approach is feasible within project constraints.

### Phase 7: Task generation

**Purpose:** Break the implementation plan into manageable units of work.

**Primary owner:** Implementing agent.

**Input:**
- Approved specification.
- Draft or reviewed implementation plan.

**Activities:**
- Create tasks and subtasks.
- Define each task's scope and acceptance criteria.
- Identify dependencies and sequencing.
- Identify likely affected files or components where known.
- Link tasks to relevant requirements and tests.

**Output:**
- Task records linked to the plan and specification.

**Exit criteria:**
- Work is sufficiently decomposed to track, implement, and review.
- Dependencies are explicit.
- Each task has observable completion criteria.

### Phase 8: Test planning and review

**Purpose:** Define how the change will be verified before implementation begins.

**Primary owner:** Implementing agent; reviewer checks coverage.

**Input:**
- Approved specification.
- Implementation plan and tasks.
- Existing test structure and test conventions.

**Activities:**
- Map requirements and acceptance criteria to tests.
- Identify new, modified, and existing tests.
- Identify regression coverage.
- Select applicable test categories.
- Identify test data, environment, and execution requirements.
- Record meaningful exclusions and limitations.
- Review the plan for gaps and testability.

**Output:**
- Reviewed test plan with a unique ID.

**Exit criteria:**
- Requirements have appropriate verification coverage.
- Important regression risks are addressed.
- Required test environments and dependencies are known.
- Review findings are resolved or accepted.

**Gate 2: Human implementation-readiness approval**

The authorized human approves the implementation plan, task breakdown, and test plan as a coherent readiness package. The approval record identifies the versions reviewed.

The project may configure which artifacts require separate approvals. The default should be one explicit readiness decision after all required artifacts are ready.

### Phase 9: Implementation

**Purpose:** Deliver the approved work.

**Primary owner:** Implementing agent.

**Input:**
- Approved specification.
- Approved implementation plan and tasks.
- Approved test plan.
- Applicable project rules and PDRs.

**Activities:**
- Execute tasks in dependency order.
- Update task status as work progresses.
- Follow existing architecture and conventions.
- Reuse existing components and abstractions where appropriate.
- Add or modify tests according to the test plan.
- Update relevant documentation.
- Record blockers, deviations, and newly discovered work.

**Output:**
- Code and documentation changes.
- Updated task records.
- Test execution evidence as work proceeds.

**Exit criteria:**
- Tasks are complete or explicitly marked incomplete or blocked.
- The implementation is ready for review and verification.
- Deviations and known limitations are documented.

**Controls:**
- Do not expand approved scope silently.
- Do not change an approved specification without authorization.
- Deferred work goes into the agent backlog.
- Do not mark a task complete when its acceptance criteria are not met.

### Phase 10: Test execution and code review

**Purpose:** Verify the implementation and independently assess its quality.

**Primary owners:** Implementing agent for test execution; reviewer for code review.

**Input:**
- Implementation changes.
- Approved specification, plan, tasks, and test plan.

**Activities:**
- Run required tests and record actual results.
- Run relevant regression checks.
- Review code for correctness, security, maintainability, and project consistency.
- Check implementation against requirements and acceptance criteria.
- Record findings and their disposition.
- Re-run affected tests after fixes.

**Output:**
- Test results.
- Code review findings and disposition.
- A build ready for human validation, or a list of blocking issues.

**Exit criteria:**
- Required checks have been run or exceptions are explicitly approved.
- Blocking review findings are resolved.
- Known failures and limitations are disclosed.
- Evidence is available for human validation.

### Phase 11: Human validation

**Purpose:** Confirm that the delivered change meets the agreed human intent.

**Primary owner:** Authorized human validator.

**Input:**
- Implementation.
- Approved specification and acceptance criteria.
- Test results and code review summary.
- Known limitations and deviations.

**Activities:**
- Validate behavior against acceptance criteria.
- Perform user-facing or operational checks where appropriate.
- Accept the result, reject it with findings, or request changes.

**Output:**
- Recorded human validation decision and findings.

**Gate 3: Human acceptance**

The authorized human records acceptance or rejection. Acceptance must identify the artifact or implementation version being validated.

If rejected, the work returns to the appropriate phase. A defect within approved scope may return to implementation. A change in expected behavior or scope may require a specification revision and renewed approval.

### Phase 12: Completion and reporting

**Purpose:** Close the lifecycle with an accurate record of what happened.

**Primary owner:** Implementing agent prepares the report; authorized human closes the request.

**Input:**
- Completed tasks.
- Source-control changes.
- Test output.
- Review findings.
- Human validation decision.
- Deferred backlog entries.

**Activities:**
- Generate the implementation report.
- List files created, modified, or deleted.
- Summarize tasks and their final status.
- Record tests created, modified, executed, passed, failed, or not run.
- Record deviations, limitations, and deferred work.
- Link all related artifacts.
- Update the request status only as authorized.

**Output:**
- Implementation report.
- Updated artifact references and statuses.
- Human-authorized closure of the change request.

**Exit criteria:**
- Required report and evidence are present.
- Human validation is recorded.
- The request is closed by an authorized person or remains open with a clear reason.

## 5. Rework and change control

Work may return to an earlier phase when review, implementation, or validation reveals a problem.

| Finding | Return to |
|---|---|
| Intent or expected behavior is unclear | Discovery |
| Original request needs clarification or splitting | Request review / human requestor |
| Requirements are incomplete or contradictory | Specification |
| Approved scope or behavior must change | Specification revision and Gate 1 |
| Technical approach or dependencies are inadequate | Implementation planning |
| Tasks are incomplete or incorrectly decomposed | Task generation |
| Verification coverage is insufficient | Test planning and Gate 2 if readiness changes materially |
| Code defect within approved scope | Implementation |
| Review identifies a blocking code issue | Implementation, then review and tests again |
| Human validation fails against agreed criteria | Implementation or earlier phase, depending on cause |

A revision to an approved artifact must preserve the previous version and approval history. The project configuration should define when a change requires renewed approval.

## 6. Approval record

Every formal approval should record at least:

- Artifact identifier and version.
- Decision: approved, rejected, or changes requested.
- Approver identity or role.
- Date and time.
- Comments, conditions, or findings.
- Related review record, if applicable.

A status label by itself is not sufficient evidence of approval.

## 7. Exceptions and lightweight changes

Projects may define a lightweight path for trivial changes. The path should state:

- Which change types qualify.
- Which phases or artifacts may be omitted.
- Which tests or checks remain required.
- Who can authorize use of the exception.
- How the exception is recorded.

An agent may recommend a lightweight path but must not use it to avoid a required approval or control. When risk or uncertainty increases, the change should move to a more rigorous profile.

## 8. Lifecycle completion rule

A change is not complete merely because code has been written or tests have passed.

Completion requires the evidence and human decisions required by the selected workflow profile, including human validation where configured as mandatory.
