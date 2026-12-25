# Workflow Policies

## 1. Purpose

Workflow policies define the minimum process requirements for different categories of software changes.

codesdlc uses workflow profiles to balance governance with implementation overhead.

The profiles are:

- Trivial
- Standard
- High impact

The profile determines which lifecycle activities and approval gates are required.

## 2. Profile selection

The agent may recommend a workflow profile based on the nature and risk of a change.

The requester or authorized human determines the accepted profile.

An agent must not downgrade a workflow profile merely to avoid reviews, documentation, or approval requirements.

If new information reveals higher risk, the agent must recommend reassessment.

## 3. Trivial profile

The trivial profile is intended for narrowly scoped, low-risk changes.

Examples:

- Typographical corrections.
- Documentation formatting.
- Minor configuration corrections.
- Small changes with no meaningful impact on application behavior.

The process may omit full specifications, implementation plans, and formal task decomposition.

However:

- The original request must remain traceable.
- Existing project rules still apply.
- Relevant tests must be performed.
- The implementation must be reported.
- Security and data-integrity controls remain mandatory.
- Explicit human approval requirements cannot be bypassed.

A change that affects application behavior, public interfaces, data structures, or security should normally use the standard or high-impact profile.

## 4. Standard profile

The standard profile is the default for normal software development.

It requires:

1. Change discovery.
2. Request review.
3. Specification.
4. Agent review of the specification.
5. Human specification approval.
6. Implementation planning.
7. Task generation.
8. Test planning and review.
9. Human implementation-readiness approval.
10. Implementation.
11. Code review.
12. Human validation.
13. Implementation reporting.

This profile provides traceability between the requested change, approved requirements, implementation, and verification.

## 5. High-impact profile

The high-impact profile applies to changes with significant consequences.

Examples include:

- Authentication and authorization.
- Security controls.
- Sensitive data handling.
- Major schema migrations.
- Infrastructure and deployment changes.
- Breaking API changes.
- Significant architectural changes.

It includes all standard profile controls and additional analysis where applicable.

Additional activities may include:

- Security review.
- Threat or risk assessment.
- Data migration and rollback analysis.
- Performance and capacity analysis.
- Operational readiness review.
- Explicit release authorization.

The additional controls should be proportionate to the actual risk.

## 6. Mandatory controls

The following controls cannot be bypassed by selecting a lighter workflow profile:

- Platform and security restrictions.
- Protection of human-owned requests.
- Protection of approved specifications.
- Explicit authorization for destructive operations.
- Protection of secrets and sensitive information.
- Compliance with applicable human-approved project rules.
- Explicit human approval wherever a higher-priority rule requires it.

## 7. Workflow configuration

A project may configure stricter controls than the selected profile.

For example, a project may require human approval for all documentation changes.

A project may not use configuration to silently override a mandatory control.

Changes to workflow requirements must be documented and authorized.

When configured, artifact validation enforces human approvals for approved specifications, implementation plans, and test plans. Approval evidence must target the exact artifact ID and version and use the matching approval stage. If `workflow.implementation.require_approved_readiness` is enabled, active or completed tasks must reference approved specifications and plans, and an approved test plan must exist before task work proceeds.

## 8. Reassessment

Workflow classification is not permanent.

Reassess the profile when:

- The scope expands.
- New technical risks are discovered.
- A change affects additional components.
- Security or data-integrity implications emerge.
- A previously unknown dependency is identified.

If a change needs stronger controls, pause the affected work until the required controls are established.

## 9. Policy source

The authoritative default profile definitions are maintained in:

    policies/workflow-profiles.yml

The CLI and validation engine must interpret these policies consistently.

Do not duplicate profile definitions in CLI command implementations.