# Agent Compatibility

## Purpose

codesdlc defines one SDLC methodology that can be used through different AI coding agents. Agent compatibility is handled through thin adapters that connect each agent to the same project rules, canonical skills, and artifact workflow.

The methodology and artifacts belong to the project. They must remain usable if the team changes its agent, model, or provider.

## Compatibility model

codesdlc separates agent-independent content from agent-specific integration.

| Layer | Responsibility | Agent-specific? |
|---|---|---|
| Methodology | Lifecycle, roles, gates, and process rules | No |
| Project artifacts | Requests, specifications, plans, tasks, tests, decisions, and reports | No |
| Canonical skills | Reusable activity instructions | No, where practical |
| Adapter | Entry-point instructions and skill installation layout | Yes |
| CLI | Installation, validation, updates, and diagnostics | Usually no; detects supported agents |

An adapter should explain how the agent discovers and applies codesdlc. It should not redefine the lifecycle or maintain a separate copy of the methodology.

## Canonical source and installed copies

Canonical skills live in codesdlc's `skills/` directory. The installer places copies in the directories expected by the selected agent.

For example:

```text
codesdlc/
└── skills/
    └── change-discovery/
        └── SKILL.md

target-project/
├── .agents/
│   └── skills/
│       └── change-discovery/
│           └── SKILL.md
└── .claude/
    └── skills/
        └── change-discovery/
            └── SKILL.md
```

Use copies as the default installation method. Copies are more portable than symlinks and work better across operating systems, development environments, and hosted workspaces.

The installer records an installed-file manifest and content hashes. Re-running `codesdlc init` can refresh unchanged managed adapter and skill files; user-modified and untracked files are preserved and reported as conflicts. No automatic merge or overwrite of user changes is performed.

## Project instruction entry points

Some agents discover project instructions through conventional files. codesdlc may install or integrate these entry points:

- `AGENTS.md` for agents that support this convention.
- `CLAUDE.md` for Claude Code.
- Other agent-specific files when supported and documented.

The entry point should be short. It should direct the agent to the project's authoritative rules, codesdlc configuration, lifecycle, and installed skills.

Do not assume that every agent reads `AGENTS.md`. Each adapter must document the actual discovery mechanism and supported behavior for that agent.

If an entry-point file already exists:

1. Read it before proposing changes.
2. Preserve existing instructions.
3. Offer a clearly marked codesdlc section or a separate integration file.
4. Show the proposed change.
5. Obtain permission before modifying the existing file.

Do not replace an existing instruction file automatically.

## Adapter responsibilities

Each adapter should define:

- how the agent discovers project instructions;
- where installed skills are located;
- how skills are invoked or selected;
- how the agent is instructed to respect project rules and approval gates;
- any known limitations;
- the agent versions or capabilities tested.

Adapters should remain small and avoid copying large sections of the methodology. If a rule changes, update the canonical source first, then update only the adapters that need corresponding integration changes.

## Initial agent targets

### Codex

The initial Codex integration can use:

- `AGENTS.md` as the project-level instruction entry point;
- `.agents/skills/<skill-name>/SKILL.md` for installed skills.

The installer should check the current Codex conventions before relying on additional behavior. Do not assume that every optional feature is available in every version.

### Claude Code

The initial Claude Code integration can use:

- `CLAUDE.md` as the project-level instruction entry point;
- `.claude/skills/<skill-name>/SKILL.md` for installed skills.

Where supported, `CLAUDE.md` may reference or import shared project instructions rather than duplicating them. Confirm the supported import syntax and behavior for the installed Claude Code version.

## Multiple agents in one project

A project may use one agent for implementation and another for review. codesdlc should support this without creating separate SDLC records or competing sources of truth.

The configuration may identify:

- a primary agent;
- a review agent;
- additional supported agents.

These are execution preferences, not permissions. The selected agent cannot approve its own work unless the project's human-approved policy explicitly permits that arrangement. Human approval gates remain unchanged.

If two agents produce conflicting recommendations, record the disagreement and present it for human resolution. Do not merge conflicting decisions silently.

## Installation and update behavior

The CLI should:

1. Detect known agents and existing instruction files.
2. Explain which integrations it can install.
3. Let the user select agents.
4. Install canonical skills into the selected agent locations.
5. Create or propose project instruction entry points.
6. Record the installed codesdlc version and managed-file manifest.
7. Report skipped files, conflicts, and unsupported features.

Updates should compare the installed files with the canonical versions. If a managed file has been modified locally, preserve the local copy and offer a diff or an explicit merge path.

Uninstalling codesdlc should remove only files that the installer can identify as codesdlc-managed and that the user has approved for removal. It must not delete project artifacts or user-authored instructions.

## Compatibility testing

For each supported adapter, maintain checks for:

- correct instruction-file location and discovery;
- skill installation path and frontmatter compatibility;
- references resolving correctly after installation;
- no accidental dependence on another agent's conventions;
- governance rules remaining visible to the agent;
- update behavior preserving local modifications;
- documented limitations matching observed behavior.

List the tested agent and version in release notes or compatibility documentation. Avoid claiming universal compatibility based only on file-format similarity.

## Design rule

codesdlc owns the process. Agents provide the execution environment. An adapter connects the two; it must not become a second implementation of the methodology.
