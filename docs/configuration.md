# codesdlc Configuration

## 1. Purpose

codesdlc configuration defines how the framework operates within an individual project.

The configuration controls:

- Project identification.
- Workflow profiles.
- Approval requirements.
- Agent assignments.
- Artifact locations.
- Artifact numbering.
- Skill installation.
- Documentation locations.

The configuration is stored in:

    sdlc/config/codesdlc.yml

## 2. Configuration principles

- YAML is the human-editable configuration format.
- Configuration must be validated against a versioned JSON Schema.
- Defaults must be documented and predictable.
- Unknown configuration properties should produce validation warnings or errors according to schema policy.
- Configuration changes must not silently weaken mandatory governance controls.
- Project-specific configuration must remain portable.

## 3. Workflow profiles

codesdlc supports three workflow profiles.

### Trivial

For small, low-risk changes.

Examples:

- Typographical corrections.
- Minor documentation changes.
- Simple configuration corrections.

The profile may reduce documentation and review overhead.

It must not bypass mandatory security controls or explicitly required human approvals.

### Standard

For normal product and engineering changes.

Examples:

- New application features.
- API changes.
- Database changes.
- UI enhancements.
- Integration development.

This is the default profile.

### High impact

For changes with significant risk or broad consequences.

Examples:

- Authentication or authorization changes.
- Security-sensitive modifications.
- Data migrations.
- Major architectural changes.
- Breaking API changes.
- Infrastructure changes.

This profile should require more extensive analysis, review, testing, and human oversight.

## 4. Approval requirements

Approval requirements are configured independently for relevant lifecycle stages.

For example:

- Specification approval.
- Implementation plan approval.
- Test plan approval.
- Human validation.

The framework must distinguish between:

- Agent review.
- Human approval.
- Human validation.

These are separate activities and must not be treated as interchangeable.

## 5. Agent configuration

The project can designate:

- Primary agent.
- Independent reviewer.

The primary agent performs the main implementation workflow.

The reviewer evaluates the implementation independently where practical.

The framework should not assume that the primary and review agents must be different products. Independence should be recorded accurately.

## 6. Artifact locations

Artifact directories are configurable.

The default structure uses:

- `sdlc/registry/change-requests/`
- `sdlc/registry/agent-backlog/`
- `sdlc/specifications/`
- `sdlc/plans/`
- `sdlc/tasks/`
- `sdlc/test-plans/`
- `sdlc/reviews/`
- `sdlc/approvals/`
- `sdlc/reports/`

Decision records remain under:

    docs/decisions/

The CLI must respect configured paths.

## 7. Configuration precedence

Configuration and governance instructions may exist at multiple levels.

Use this precedence:

1. Platform and security restrictions.
2. Human-approved project rules.
3. Accepted Project Decision Records.
4. codesdlc governance rules.
5. Project configuration.
6. Approved change-specific artifacts.
7. Advisory guidelines.

Configuration must not override a higher-priority restriction.

When two approved instructions conflict, surface the conflict and request human clarification.

## 8. Configuration changes

Changes to configuration should be treated as controlled project changes.

The CLI must:

- Validate the proposed configuration.
- Show relevant differences.
- Identify changes to approval requirements.
- Explain any reduction in governance controls.
- Preserve the previous configuration.
- Require authorization for changes that weaken mandatory controls.

## 9. Version compatibility and migration

The current JSON Schema supports configuration version `1`. Validation rejects any unsupported version; it does not guess, rewrite, or downgrade configuration data.

The canonical path for new projects is `sdlc/config/codesdlc.yml`. For compatibility, codesdlc reads `sdlc/config/nodeweave.yml` only when the canonical file is absent. If both exist, the canonical file takes precedence.

Initialization is not a migration command. When the legacy config is the active config, initialization preserves it, does not create a competing canonical config, and uses its configured artifact locations where available. It never silently renames, rewrites, or deletes the legacy file.

To migrate manually, make a backup, copy the legacy settings to `sdlc/config/codesdlc.yml`, update names and paths deliberately, validate the new file, and keep or remove the old file only through a separately reviewed project change. A future automated migration must show the proposed diff, preserve unknown project-specific data, and require explicit confirmation before writing.

## 10. Future extensions

Potential configuration capabilities include:

- Custom workflow profiles.
- Custom artifact types.
- Custom approval policies.
- Additional agent adapters.
- Custom project templates.
- CI validation policies.