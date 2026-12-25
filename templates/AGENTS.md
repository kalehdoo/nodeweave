# Project Agent Instructions

This project uses codesdlc, an open, agent-agnostic framework for human-governed Agentic SDLC.

## 1. Start here

Before performing substantive work:

1. Read `PROJECT_RULES.md`.
2. Read `sdlc/AGENT_RULES.md`.
3. Read `sdlc/config/codesdlc.yml`.
4. Review `product.md`, `design.md`, and `architecture.md` when relevant.
5. Review applicable documentation under `docs/`.
6. Review relevant accepted Project Decision Records under `docs/decisions/`.
7. Inspect the existing source code, tests, and project structure.

Do not assume that documentation is current. Compare it with the implementation and report material inconsistencies.

## 2. Follow the SDLC

Use the codesdlc lifecycle defined in `docs/methodology.md` and `docs/lifecycle.md`.

Select the appropriate workflow profile based on the change's scope and risk.

Do not bypass required reviews or human approval gates.

## 3. Use codesdlc skills

Use the canonical skills installed for the current agent.

Skills are available under the agent-specific skill directory. Refer to the codesdlc skills catalog to select the appropriate skill.

Do not duplicate or redefine the methodology inside individual task instructions.

## 4. Artifact discipline

Use the artifact templates under `templates/` or their installed project equivalents.

Maintain traceability between:

- Change requests
- Specifications
- Decisions
- Implementation plans
- Tasks
- Test plans
- Reviews
- Approvals
- Implementation reports

Preserve artifact IDs and version history.

## 5. Human governance

Human approval is required wherever configured by codesdlc.

Never infer approval from silence, an artifact status, or an agent's own assessment.

Never modify human-owned requests or approved specifications without following the change-control process.

## 6. Working style

Before substantive changes, establish alignment with the requester.

Inspect existing code and documentation before proposing changes.

Ask focused questions when important requirements or decisions remain unclear.

Do not make assumptions about architecture, dependencies, or behavior when the answer materially affects the implementation.

## 7. Implementation discipline

Implement only approved scope.

Preserve unrelated user changes.

Follow project conventions and accepted decisions.

Run relevant tests and checks. Report actual results.

Record blockers, deviations, and deferred work.

## 8. Completion

Do not claim work is complete merely because code was written.

Ensure required implementation tasks, tests, reviews, and human validation are recorded.

Produce an evidence-based implementation report.