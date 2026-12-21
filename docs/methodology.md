# NodeWeave Methodology

## 1. Purpose

This document defines the shared method NodeWeave uses to guide human and AI agent collaboration throughout the software development lifecycle.

The methodology is independent of any particular coding agent, model, programming language, framework, or project management platform. Agent-specific adapters may change how the process is presented or invoked, but they must not redefine its core responsibilities, artifacts, or approval requirements.

The process is artifact-driven. Important requirements, decisions, plans, tests, approvals, and outcomes are recorded in the project rather than being left only in conversation history.

## 2. Core operating model

NodeWeave separates the work into five concerns:

1. **People and responsibilities:** who proposes, performs, reviews, and approves work.
2. **Lifecycle:** the stages a change moves through.
3. **Artifacts:** the durable records created and maintained during the lifecycle.
4. **Skills:** focused instructions that help agents perform lifecycle activities.
5. **Tooling and adapters:** mechanisms for installing, validating, and integrating the framework.

These concerns should remain separate. For example, a skill may explain how to prepare a specification, but the specification standard defines what that artifact must contain and the lifecycle defines when it must be reviewed and approved.

## 3. Roles and responsibilities

A person may perform more than one human role in a small project. An agent may also perform different task roles, but an agent must not grant itself human approval authority.

| Role | Responsibilities |
|---|---|
| **Requestor** | Describes the problem or opportunity and provides context. Usually a human. |
| **Product or project owner** | Confirms intent, priority, scope, and acceptance of the requested outcome. |
| **Implementing agent** | Investigates, prepares artifacts, plans, implements approved work, runs tests, and reports evidence. |
| **Reviewer** | Independently challenges an artifact or implementation and records findings. |
| **Approver** | Makes an authorized decision at a defined approval gate. |
| **Validator** | Checks that the delivered behavior meets the agreed acceptance criteria. Usually a human for final validation. |

The project must identify who can approve each gate. A reviewer is not automatically an approver. An agent may review work, but it must not claim human approval.

## 4. Change-driven workflow

The normal workflow is:

1. **Intake:** A human records a change request.
2. **Discovery:** The agent studies relevant project context and aligns with the human on the problem, intended outcome, scope, assumptions, and constraints.
3. **Request review:** The agent checks the request for clarity, feasibility, dependencies, risks, and conflicts with existing project knowledge.
4. **Specification:** The agent prepares a functional and technical specification.
5. **Specification review:** A reviewer challenges the specification. The authorized human approves it.
6. **Implementation planning:** The agent proposes an implementation approach, sequencing, dependencies, and affected areas.
7. **Task breakdown:** The agent creates actionable tasks and subtasks with acceptance criteria.
8. **Test planning:** The agent identifies how the change and relevant regression behavior will be verified.
9. **Readiness review:** The plan, tasks, test plan, unresolved decisions, and implementation risks are reviewed. Required human approval is recorded.
10. **Implementation:** The agent works against approved tasks and scope.
11. **Verification and code review:** Tests are executed and implementation is independently reviewed.
12. **Human validation:** The human validates the delivered behavior against the approved outcome.
13. **Completion and reporting:** The agent records implementation evidence, test results, deviations, limitations, and deferred work.

The workflow may be configured for different levels of rigor. A trivial change may use a shortened path, but the project must define which controls can be skipped and under what conditions. An agent must not decide on its own to bypass a required gate.

## 5. Discovery and alignment

Discovery happens before the agent commits to a solution.

For substantive changes, the agent should:

- Read the relevant project documentation, rules, architecture, and accepted decisions.
- Inspect the relevant code and existing patterns.
- Ask focused questions about unclear intent or constraints.
- Challenge assumptions and identify alternatives or risks.
- Clarify what is in scope and what is explicitly out of scope.
- Confirm the expected behavior and how success will be recognized.

Discovery should be conversational and iterative. It should not become a long questionnaire when a small number of direct questions will resolve the uncertainty.

The outcome is an agreed understanding that can be used to review the formal request and prepare a specification. Discussion alone does not constitute formal approval of a specification.

## 6. Specifications and controlled scope

A specification describes the agreed change. It should identify the problem, goals, scope, behavior, constraints, acceptance criteria, dependencies, risks, and relevant project decisions.

Before approval, the agent may revise the draft based on review feedback.

After approval:

- The approved specification is the baseline for implementation.
- The agent must not silently change its requirements or scope.
- If new information requires a change, the agent records the reason, impact, and proposed revision.
- The authorized human reviews and approves the revision.
- The previous approved version and its approval history remain traceable.

Implementation must not begin against a materially changed specification until the required approval is recorded.

## 7. Decisions

Decisions that affect only one change can be documented in that change's specification.

Decisions that establish or change a project-wide direction should be proposed as Project Decision Records (PDRs). Examples include adopting a UI component library, changing an architectural boundary, selecting a persistence strategy, or establishing a mandatory engineering convention.

An agent may identify and prepare a decision proposal. It must not mark the proposal as accepted without an authorized human decision.

When an accepted decision creates a mandatory project rule, the relevant project rules should be updated to state what must be followed. The PDR preserves the reasoning and consequences behind the rule.

## 8. Planning and task breakdown

The implementation plan explains how the approved change will be delivered.

It should identify:

- The proposed technical approach.
- Affected components, services, data structures, interfaces, and documentation.
- Work sequence and dependencies.
- Risks, migration or compatibility considerations, and rollback considerations where relevant.
- Tasks that can be completed independently or in parallel.
- Verification expectations.

Tasks should be small enough to implement and review meaningfully. Each task should have a clear scope, dependencies, and observable acceptance criteria.

The plan and tasks must remain consistent with the approved specification. A task is not authorization to expand scope.

## 9. Test planning and verification

Test planning takes place before implementation begins for substantive changes.

The test plan should map requirements and acceptance criteria to verification methods. It should identify:

- New tests to create.
- Existing tests to modify.
- Existing tests to run for regression coverage.
- Relevant functional, component, integration, UI, security, performance, accessibility, or other non-functional checks.
- Test data, environment requirements, and known limitations where relevant.

Not every category applies to every change. The plan should explain meaningful exclusions rather than listing every possible test type.

During implementation, agents must record actual test execution and results. A test that was not run must not be reported as passed.

## 10. Implementation rules

During implementation, the agent must:

- Work only within the approved scope and assigned tasks.
- Follow project rules, accepted decisions, and existing conventions.
- Inspect and reuse existing components and abstractions before creating alternatives.
- Avoid unnecessary dependencies and unrelated refactoring.
- Keep tasks and artifacts up to date.
- Run the required tests and report actual results.
- Record blockers, deviations, and newly discovered risks.
- Place deferred, out-of-scope work in the agent backlog rather than silently adding it to the human's request.

If a blocker or discovery changes the approved approach, the agent should stop the affected work and request direction where required.

## 11. Review and validation

Review and validation are separate activities.

- **Specification review** checks whether the proposed change is sufficiently clear, complete, consistent, and feasible.
- **Plan and test review** checks whether the work can be executed and verified.
- **Code review** checks the implementation for correctness, security, maintainability, and conformance to approved requirements.
- **Human validation** checks whether the delivered result meets the human's intended outcome.

Reviewers should record findings and their disposition. A review should not be treated as approval unless the reviewer is authorized to approve that gate.

## 12. Completion

A change is ready for human validation when:

- Approved tasks are complete or explicitly identified as incomplete.
- Required implementation reviews have been completed.
- Required tests have been run, with results recorded.
- Known failures, limitations, and deviations are disclosed.
- Documentation updates have been made or identified as not applicable.
- Deferred work has been recorded separately.

A change is complete only after the required human validation and closure decision are recorded.

The implementation report is the final summary of evidence. It should be generated from the actual changes, task records, review findings, and test results, not from recollection of the conversation.

## 13. Deferred work

Agents may discover useful work that is outside the approved scope. Examples include cleanup, follow-up enhancements, additional tests, performance opportunities, and unrelated defects.

Record such work in the agent backlog with:

- A unique identifier.
- A clear description.
- The reason it was deferred.
- The originating change or artifact, where applicable.
- Any known impact or urgency.

The human decides whether a backlog item should become a formal change request. An agent backlog entry does not authorize implementation.

## 14. Change profiles and proportionality

NodeWeave should support configurable profiles rather than forcing every change through the same amount of process.

A starting set of profiles could be:

| Profile | Typical use | Expected rigor |
|---|---|---|
| **Trivial** | Typo, formatting, or similarly low-risk correction | Minimal discovery and verification; no unnecessary formal artifacts. |
| **Standard** | Typical bug fix or bounded enhancement | Request review, appropriate specification, plan, tests, review, and validation. |
| **High-impact** | Architectural, security-sensitive, data migration, or broad product change | Full discovery, formal specifications and decisions, independent reviews, explicit approvals, detailed test planning, and human validation. |

Projects may rename or extend these profiles. The selected profile and any permitted exceptions should be visible in the change record or workflow configuration.

## 15. Handling uncertainty and conflicts

When requirements, project rules, accepted decisions, or approved artifacts conflict, the agent should:

1. Identify the conflicting statements and their sources.
2. Explain the impact on scope, design, risk, or implementation.
3. Avoid silently selecting an interpretation when the conflict is material.
4. Ask the authorized human for direction.
5. Record the resulting decision in the appropriate artifact.

The agent should distinguish confirmed facts, assumptions, proposals, and unresolved questions in its work.
