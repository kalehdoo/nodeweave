# codesdlc

**An open, agent-agnostic framework for human-governed Agentic SDLC.**

codesdlc helps people and AI coding agents work together through a structured, traceable software development lifecycle. It provides a shared methodology, reusable skills, standard project artifacts, and lightweight tooling that can be adapted to different coding agents and technology stacks.

The goal is straightforward: help teams move from an idea or change request to a reviewed, tested, and validated implementation without losing the reasoning, decisions, or human oversight along the way.

> codesdlc is designed to make agent-assisted software development more deliberate, understandable, and accountable. It does not aim to remove people from the engineering process.

## Why codesdlc?

AI coding agents can produce code quickly, but speed alone does not guarantee that the right problem is being solved. Requirements may be incomplete, assumptions may go unchallenged, decisions may be lost in chat history, and implementation may begin before scope and tests are clear.

codesdlc addresses these problems by making the engineering process explicit:

- Understand the project and the problem before proposing a solution.
- Align with the human on intent, scope, assumptions, and constraints.
- Record requirements, decisions, plans, tests, and implementation outcomes as project artifacts.
- Use review and approval gates for work that needs human authorization.
- Keep implementation traceable to the request and approved specification.
- Support different AI agents without making the methodology dependent on one vendor.

## What codesdlc provides

codesdlc is being developed around four complementary parts:

| Part | Purpose |
|---|---|
| **Methodology** | Defines lifecycle phases, responsibilities, approval gates, and completion criteria. |
| **Artifacts** | Provides consistent formats for requests, specifications, plans, tickets, test plans, decisions, and reports. |
| **Skills** | Gives agents focused instructions for performing specific activities in the lifecycle. |
| **Adapters and tooling** | Helps install, configure, and validate the framework for supported agents and projects. |

These parts are deliberately separate. The methodology defines what should happen; artifacts record what happened and what was agreed; skills guide agent behavior; tooling helps apply and check the framework.

## Intended workflow

A typical change moves through the following stages. The exact workflow can be configured to suit the project and the risk of the change.

1. **Discover** the project, its existing documentation, architecture, and constraints.
2. **Align** with the human through questions and discussion. Clarify the problem, expected outcome, assumptions, and scope.
3. **Review the request** and identify missing information or conflicts with existing project decisions.
4. **Specify** the agreed change in a reviewable functional and technical specification.
5. **Review and approve** the specification before planning implementation.
6. **Plan** the work and break it into traceable tasks with acceptance criteria and dependencies.
7. **Plan and review tests** before implementation begins.
8. **Implement** the approved work, tracking progress against the plan and tickets.
9. **Review and verify** the implementation, run the required tests, and address findings.
10. **Validate and report** the result, including changes made, tests run, deviations, and deferred work.

Not every change needs the same level of ceremony. A typo correction should not require the same process as a database redesign. codesdlc will support configurable workflows and approval requirements based on change type and risk.

### Creating a change request

From the root of a codesdlc-enabled project, run:

```sh
codesdlc create-change-request
```

The interactive prompts populate the project's change-request template when it uses the supported placeholders, otherwise the bundled template. codesdlc assigns the next project-wide `CR-NNNN` ID, creates a slugged Markdown file under the current year's change-request directory, and updates both the yearly and root indexes. Existing IDs and files are checked before writing; if another creation is already in progress, retry after it finishes.

## Design goals

- **Agent-agnostic:** Keep the core methodology and artifact formats independent of any particular AI coding agent.
- **Human-governed:** Make human responsibilities and approval points explicit. An agent must not treat silence as approval.
- **Traceable:** Connect requests to specifications, decisions, plans, tasks, tests, and implementation reports.
- **Artifact-driven:** Keep important project knowledge in version-controlled files rather than relying on chat history.
- **Practical:** Use a process that helps teams deliver software rather than creating paperwork for its own sake.
- **Adaptable:** Support both greenfield and brownfield projects, different technology stacks, and different levels of process rigor.
- **Understandable:** Prefer clear, concise documentation that another developer can review and maintain.

## Repository status

codesdlc is in its initial design and development stage. The repository is establishing the methodology and standards before the full set of skills, templates, adapters, and command-line tooling is implemented.

Planned development areas include:

- Core SDLC methodology and lifecycle definition
- Artifact schemas and templates
- Reusable Agent Skills
- Agent adapters, initially targeting Codex and Claude Code
- Project initialization and validation CLI
- Greenfield and brownfield examples

Until these components are implemented and documented, treat the framework as work in progress rather than a production-ready tool.

## Working example

The [`examples/sample-project`](examples/sample-project) directory contains a small, complete customer CSV export change: a minimal CR, linked decision/specification/plan/task/test plan, review, approval, report, and project configuration. Use it as a reference for the on-disk artifact format or as a validation fixture:

```sh
codesdlc validate --directory examples/sample-project
```

## Repository structure

The repository will evolve, but the planned top-level organization is:

```text
codesdlc/
├── README.md
├── LICENSE
├── CONTRIBUTING.md
├── CHANGELOG.md
├── docs/                  # Framework documentation
├── templates/             # Project and SDLC artifact templates
├── skills/                # Canonical, agent-independent skills
├── adapters/              # Agent-specific integration
├── cli/                   # Installer and validation tooling
├── examples/              # Greenfield and brownfield examples
└── tests/                 # Framework and CLI tests
```

The canonical skills and methodology will remain in the codesdlc repository. Installation into a target project may copy or adapt the relevant files into the locations expected by the selected coding agents.

## Guiding documents

- [Vision](docs/vision.md): the problem codesdlc exists to solve and the future it aims to enable.
- [Principles](docs/principles.md): the rules that guide framework design and behavior.

## Contributing

The framework is being designed as an open project. Contributions should improve the methodology, make the artifacts easier to use, strengthen agent compatibility, or reduce unnecessary process overhead.

Before proposing a substantial change, please review the vision and principles. Changes to the framework's core methodology should explain the problem, the proposed approach, and the impact on existing workflows.

Contribution instructions will be added as the project structure and development process mature.

## License

codesdlc is distributed under the MIT License. See [LICENSE](LICENSE).
