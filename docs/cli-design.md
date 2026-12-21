# NodeWeave CLI Design

## 1. Purpose

The NodeWeave CLI installs, configures, validates, and maintains the NodeWeave framework within software projects.

It should make NodeWeave easy to adopt without requiring users to understand its internal implementation.

The CLI is an installer and project-management utility. It does not own or execute the entire SDLC methodology.

## 2. Design principles

- Simple commands with predictable behavior.
- Interactive and non-interactive operation.
- Safe installation into existing projects.
- No destructive changes without explicit authorization.
- Support for multiple coding agents.
- Portable across supported operating systems.
- Clear validation and diagnostic messages.
- Idempotent operations wherever practical.

## 3. Commands

### `nodeweave init`

Initializes NodeWeave in a project.

Responsibilities:

- Detect whether the current directory is a project.
- Detect existing NodeWeave configuration.
- Identify supported coding agents.
- Ask whether the project is greenfield or brownfield.
- Configure workflow preferences.
- Create required directories.
- Install canonical skills into agent-specific directories.
- Generate project entrypoint instructions.
- Install or generate artifact templates.
- Create the initial configuration file.

Examples:

    npx nodeweave init

    npx nodeweave init --agents codex,claude

    npx nodeweave init --template greenfield

    npx nodeweave init --template brownfield

If an existing file would be modified, ask for permission. Never overwrite project documentation or agent instructions silently.

### `nodeweave doctor`

Checks the NodeWeave installation and project environment.

Responsibilities:

- Check NodeWeave configuration.
- Check required directories.
- Check installed skills.
- Check agent entrypoint files.
- Check template availability.
- Detect missing or outdated framework components.
- Report potential configuration problems.

The command should distinguish errors, warnings, and informational messages.

### `nodeweave validate`

Validates NodeWeave project artifacts and configuration.

Responsibilities:

- Validate YAML configuration against the schema.
- Validate artifact metadata and required fields.
- Check artifact ID uniqueness.
- Check references between artifacts.
- Check required approval records.
- Check whether approvals refer to the correct artifact versions.
- Detect invalid status transitions where applicable.
- Report missing or inconsistent artifacts.

Validation must not modify project files.

### `nodeweave update`

Updates the installed NodeWeave framework.

Responsibilities:

- Identify the installed framework version.
- Compare installed files with the target version.
- Identify files requiring updates.
- Preserve project-specific modifications.
- Show a summary before applying changes.
- Update framework-owned files only after authorization.

Never silently overwrite customized skills, rules, templates, or configuration.

### `nodeweave version`

Displays the installed CLI and framework versions.

### `nodeweave help`

Displays available commands and usage information.

## 4. Interactive behavior

The CLI should guide users through initialization with focused questions.

It should not require users to understand every NodeWeave configuration option.

For example:

- Project type: Greenfield or Brownfield?
- Which coding agents are used?
- Which agent is the primary implementation agent?
- Should an independent reviewer be configured?
- Which workflow profile should be used?
- Which approval requirements should be enabled?

Provide sensible defaults.

Allow users to review the proposed installation before applying changes.

## 5. Non-interactive behavior

All major initialization options should be configurable through command-line arguments.

Example:

    npx nodeweave init \
      --template brownfield \
      --agents codex,claude \
      --primary codex \
      --reviewer claude \
      --workflow standard \
      --yes

Non-interactive execution must not bypass safety checks.

If an operation would overwrite an existing file, require an explicit overwrite or integration option.

## 6. Agent installation

Canonical skills are maintained in the NodeWeave repository.

The CLI copies skills into the appropriate agent-specific directories.

Initial targets:

| Agent | Skills directory | Entrypoint |
|---|---|---|
| Codex | `.agents/skills/` | `AGENTS.md` |
| Claude Code | `.claude/skills/` | `CLAUDE.md` |

Additional agents can be supported through adapters.

The framework methodology must remain independent of agent-specific instructions.

## 7. File ownership

The CLI must distinguish:

- Framework-managed files.
- Project-managed files.
- User-customized files.

Framework-managed files can be updated through controlled update operations.

Project-managed files must not be overwritten.

For files that combine framework and project instructions, use clearly marked integration sections or separate reference files.

## 8. Exit codes

Suggested exit codes:

| Code | Meaning |
|---|---|
| 0 | Successful execution |
| 1 | General failure |
| 2 | Invalid arguments |
| 3 | Configuration error |
| 4 | Validation failure |
| 5 | Required user authorization not provided |
| 6 | Installation or update conflict |

## 9. Implementation phases

CLI development should be incremental.

### Phase 1: Foundation

- Package structure.
- Command parser.
- Version and help commands.
- Configuration loading.
- Schema validation.

### Phase 2: Initialization

- Project detection.
- Agent detection.
- Interactive setup.
- Directory creation.
- Template installation.

### Phase 3: Diagnostics

- Doctor command.
- Artifact validation.
- Reference validation.
- Approval validation.

### Phase 4: Maintenance

- Update command.
- Version compatibility.
- Customized-file detection.
- Migration support.

## 10. Future considerations

Potential future capabilities:

- Additional coding-agent adapters.
- Project migration between NodeWeave versions.
- Artifact generation utilities.
- Workflow status summaries.
- CI/CD integration.
- Machine-readable validation reports.