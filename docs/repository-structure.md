
# NodeWeave Repository Structure

NodeWeave separates its methodology, reusable skills, project templates, agent adapters, and CLI implementation. Each area has a clear responsibility.

## Repository layout

```text
nodeweave/
├── README.md
├── LICENSE
├── CONTRIBUTING.md
├── CHANGELOG.md
├── package.json
├── tsconfig.json
├── docs/
│   ├── vision.md
│   ├── principles.md
│   ├── methodology.md
│   ├── lifecycle.md
│   ├── artifact-standards.md
│   ├── skills-catalog.md
│   ├── repository-structure.md
│   ├── cli-design.md
│   ├── configuration.md
│   ├── workflow-policies.md
│   └── development/
├── templates/
│   ├── AGENTS.md
│   ├── CLAUDE.md
│   ├── PROJECT_RULES.md
│   ├── sdlc-agent-rules.md
│   ├── nodeweave.yml
│   └── artifacts/
├── policies/
│   └── workflow-profiles.yml
├── schemas/
│   └── nodeweave.schema.json
├── skills/
│   ├── change-discovery/
│   ├── request-review/
│   ├── specification/
│   ├── spec-review/
│   ├── implementation-planning/
│   ├── ticket-generation/
│   ├── test-planning/
│   ├── implementation/
│   ├── code-review/
│   └── implementation-report/
├── adapters/
│   ├── codex/
│   └── claude/
├── src/
│   ├── cli.ts
│   ├── commands/
│   ├── config/
│   ├── installer/
│   ├── validation/
│   └── utils/
├── tests/
│   ├── unit/
│   └── integration/
└── .gitignore
```

## Directory responsibilities

| Directory | Responsibility |
|---|---|
| `docs/` | Methodology, design, standards, and technical documentation |
| `templates/` | Files copied or adapted into target projects |
| `policies/` | Default workflow profiles and governance policies |
| `schemas/` | Machine-readable configuration and artifact schemas |
| `skills/` | Canonical, agent-independent skills |
| `adapters/` | Agent-specific entry points and integration instructions |
| `src/` | CLI and framework implementation |
| `tests/` | Automated tests for the CLI and framework |

## Design boundaries

1. The methodology must not depend on a particular AI agent.
2. Skills contain reusable instructions, not CLI implementation logic.
3. Agent adapters should remain thin and refer to canonical framework instructions.
4. Templates are source files. The installer decides where and how to install them.
5. Validation logic belongs in the CLI, not in individual skills.
6. The CLI must not silently overwrite user-owned files.
7. Installed project artifacts must remain readable and usable without the NodeWeave CLI.

## Package distribution

The npm package will include the compiled CLI and all runtime resources required by it, including templates, policies, schemas, skills, and adapters.

Development-only files and tests will not be included in the published package.
```
