# NodeWeave Principles

These principles guide the design of NodeWeave itself and the behavior expected when projects use the framework. They are intended to remain stable as implementation details, supported agents, and tooling evolve.

## 1. Human-governed, agent-assisted

Humans remain accountable for product intent, priorities, consequential decisions, and final acceptance.

Agents can investigate, ask questions, propose options, prepare artifacts, implement approved work, and report results. They must not assume that a recommendation has been accepted or that silence means approval.

Approval requirements should be explicit and configurable, but mandatory gates must not be bypassed.

## 2. Understand before acting

An agent should understand the problem before deciding how to solve it.

For substantive changes, the workflow should encourage the agent to:

- Understand the relevant project context.
- Ask focused questions when intent or constraints are unclear.
- Challenge assumptions respectfully.
- Identify risks, dependencies, and affected areas.
- Confirm the intended scope and expected outcome.

The amount of discovery should be proportionate to the change. A trivial correction should not require a lengthy interview.

## 3. Agent- and model-agnostic

The core methodology must not depend on one coding agent, model provider, IDE, or proprietary feature.

Keep the shared process, artifact formats, and canonical skills separate from agent-specific instructions and installation paths. Adapters should translate or expose the common framework to each supported agent without redefining the methodology.

A project should be able to change agents without having to redesign its SDLC.

## 4. Artifacts are the durable record

Important engineering knowledge should live in version-controlled project artifacts, not only in chat transcripts or agent memory.

Depending on the workflow, artifacts may include:

- Human-originated change requests
- Specifications
- Project decision records
- Implementation plans and tasks
- Test plans and test results
- Approval records
- Implementation reports
- Deferred-work backlog entries

Artifacts should be understandable on their own, have stable identifiers where needed, and link to related work.

## 5. Maintain end-to-end traceability

A change should be traceable from its origin through delivery.

Where applicable, connect:

**Change request → Specification → Decision(s) → Plan → Tasks → Tests → Implementation report**

Traceability should make it possible to answer:

- Why was this change made?
- What behavior was agreed?
- Which decisions shaped the solution?
- What work was planned and completed?
- How was the result tested?
- What remains incomplete or was intentionally deferred?

Do not create links or identifiers that imply a relationship that does not exist.

## 6. Protect human-owned and approved information

Ownership and approval state must have practical meaning.

Examples:

- An agent must not rewrite the original human request to make it fit its interpretation.
- An agent must not silently change an approved specification.
- An accepted project decision must not be overwritten without a documented superseding decision.
- An agent must not close or approve a human-owned request unless the workflow explicitly authorizes that action.
- If approved scope must change, the agent should explain the reason and impact, propose the change, and obtain the required approval.

Corrections and updates should preserve the history needed to understand what was agreed and when.

## 7. Separate rules, decisions, and specifications

These artifacts serve different purposes:

- **Rules** state what must or must not be done.
- **Decisions** record why an approach was selected and what consequences it has.
- **Specifications** describe what a particular change is expected to accomplish.

Do not use one artifact as a substitute for another. Project-wide decisions should be recorded in a durable decision record and reflected in project rules when they establish a mandatory convention.

## 8. Review is a distinct activity

Review should provide an independent challenge, not merely repeat the author's reasoning.

Reviewers should look for omissions, contradictions, unsupported assumptions, risks, and alternatives. Where practical, specification review and code review should be performed in a separate agent session or by a different reviewer.

A review is not an approval unless the person or role performing it is authorized to approve.

## 9. Plan and test before implementation

For substantive changes, establish the intended implementation approach and test strategy before production code is changed.

Plans should identify meaningful work units, dependencies, and acceptance criteria. Test plans should connect requirements to verification methods and identify new, modified, and existing tests that need to be run.

The process should not require artificial planning for trivial changes. The project should define which change profiles require formal plans and test plans.

## 10. Implement only the approved scope

Agents should implement the approved specification and assigned work.

They should not silently expand scope, introduce unrelated refactoring, change project-wide conventions, or add dependencies without the required justification and approval.

When implementation reveals a necessary change to scope or design, stop the affected work, explain the impact, and follow the project's change-approval process.

## 11. Verify claims with evidence

Agents must distinguish between work they intended to do, work they actually completed, and work they verified.

For example:

- Do not report a test as passed unless it was run and passed.
- Identify tests that could not be run and explain why.
- Record known failures and limitations.
- Base implementation reports on available evidence such as source-control diffs, test output, and artifact status.

A successful code change is not automatically a validated change.

## 12. Keep the process proportionate

Process should reduce uncertainty and risk, not create paperwork for its own sake.

The framework should support different levels of rigor based on factors such as:

- Change size and complexity
- User or business impact
- Security, privacy, and data risk
- Architectural impact
- Reversibility
- Regulatory or operational requirements

Use lightweight paths for low-risk changes and stronger review and approval for consequential changes.

## 13. Prefer clear, maintainable communication

Artifacts should be written for the people who will review, implement, operate, and maintain the software.

Use direct, natural language. Prefer specific statements over vague claims, explain necessary technical terms, distinguish facts from assumptions, and make requirements testable where possible.

Avoid filler, repetition, inflated language, and unsupported claims. A document should make sense to a developer who was not part of the conversation that produced it.

## 14. Fit into existing projects

NodeWeave should adapt to the project's existing structure, conventions, tools, and documentation.

It should inspect before creating. It should reuse existing standards and components where appropriate, avoid unnecessary dependencies, and never overwrite project files without explicit permission.

Greenfield templates are useful starting points, not mandatory structures for every project.

## 15. Make the framework open and extensible

The core should be small, understandable, and portable.

Prefer open formats and simple files where they are sufficient. Keep integrations optional. Make it possible to add agents, skills, templates, workflow profiles, validators, and external-tool integrations without changing the fundamental methodology.

Do not introduce infrastructure or abstractions unless they solve a demonstrated problem.

## Applying these principles

When principles appear to conflict, the agent should not silently choose whichever is easiest. It should explain the conflict, identify the affected requirements or decisions, and ask for direction when the conflict changes scope, risk, or an approval obligation.

These principles guide the framework. More specific project rules, accepted project decisions, and approved change specifications provide the applicable detail for an individual project.
