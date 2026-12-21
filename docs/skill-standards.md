# Skill Standards

## Purpose

NodeWeave skills define repeatable activities that an AI agent can perform as part of an engineering workflow. A skill is a focused set of instructions, not a replacement for the SDLC methodology, project rules, approval records, or executable tooling.

The methodology defines **when and why** an activity happens. A skill explains **how** an agent performs that activity. Artifacts record the inputs, outputs, decisions, and evidence.

Skills should be usable across supported agents wherever practical. Keep agent-specific instructions in adapters rather than embedding them in the canonical skill.

## Design principles

1. **One primary responsibility.** A skill should have a clear purpose and a manageable scope.
2. **Explicit activation.** State when the skill should and should not be used.
3. **Context before action.** Identify the project information and artifacts the agent must inspect.
4. **Defined outputs.** Specify the expected artifact, report, or user interaction.
5. **Human authority remains intact.** A skill cannot grant approval or bypass a required gate.
6. **Evidence over assertion.** Require references to files, commands, test results, or other verifiable evidence where relevant.
7. **Progressive disclosure.** Keep the main instructions concise. Put detailed standards, examples, and checklists in referenced files.
8. **No hidden dependencies.** State required tools, permissions, and assumptions. Do not assume a particular model, agent platform, or external service.
9. **Composable workflow.** A skill may recommend another skill, but should not duplicate its full responsibility.
10. **Maintainable instructions.** Prefer direct, testable language over broad advice.

## Canonical location and format

Canonical skills live in the NodeWeave repository under:

```text
skills/
└── skill-name/
    ├── SKILL.md
    ├── references/
    ├── scripts/
    └── assets/
```

`SKILL.md` is required. The other directories are optional and should be added only when needed.

Use the Agent Skills format as the baseline: a skill directory containing a `SKILL.md` file with YAML frontmatter and Markdown instructions. Keep the canonical skill independent of any one agent's installation directory.

## Naming

- Use lowercase kebab-case directory names.
- Choose a short name that describes the activity.
- Avoid names tied to a vendor, model, or temporary implementation.
- Do not create two skills with overlapping responsibilities without documenting the distinction.

Examples: `change-discovery`, `specification`, `code-review`, `test-planning`.

## Required skill structure

A canonical `SKILL.md` should contain:

1. YAML frontmatter with at least `name` and `description`.
2. Purpose and intended outcome.
3. Activation conditions.
4. Conditions where the skill should not be used.
5. Required context and inputs.
6. Procedure.
7. Output requirements.
8. Governance and approval constraints.
9. References, if any.

A recommended outline:

```markdown
---
name: skill-name
description: Short description of the activity and when to use it.
---

# Skill title

## Purpose

## When to use

## When not to use

## Required context

## Procedure

## Expected output

## Governance

## References
```

Keep frontmatter valid and minimal. The description should help an agent decide whether the skill applies. Do not put the entire skill procedure in the description.

## Writing procedures

Procedures should be specific enough to produce consistent results, but should allow judgment where the work requires it.

- Start by checking the current project state and relevant instructions.
- Identify required inputs and report missing information.
- Distinguish facts, assumptions, options, and recommendations.
- Ask focused questions when a material ambiguity cannot be resolved safely.
- Do not ask questions whose answers are already available in project artifacts.
- Explain material risks, trade-offs, and dependencies.
- Stop at approval boundaries and request the required human decision.
- Record outputs in the correct location and update indexes or links when required.
- Report incomplete work and blockers plainly.

Do not instruct an agent to claim that it has performed an action unless it has actually done so.

## Inputs and outputs

Each skill should identify:

- **Inputs:** required artifacts, project context, code, configuration, or user decisions.
- **Optional context:** useful information that is not mandatory.
- **Outputs:** files or other results the skill is expected to create or update.
- **Side effects:** code changes, artifact changes, commands, external actions, or other modifications.

If an output is an SDLC artifact, use the artifact standards and configured artifact locations. Do not invent a second format for the same artifact type.

## Governance requirements

Skills must follow the project rules and `sdlc/AGENT_RULES.md` where present.

In particular:

- Never treat a skill invocation as human approval.
- Never infer approval from silence, a positive comment, or an artifact status alone.
- Never modify human-owned request intent or an approved specification without the defined change process.
- Do not expand implementation beyond approved scope.
- Do not mark tasks complete or report tests as passed without evidence.
- If instructions conflict, surface the conflict and stop the affected action until it is resolved.
- Do not expose secrets or copy sensitive values into artifacts or reports.

## Skill composition

A skill may call attention to another skill when the next activity is appropriate. It should not silently perform work owned by another skill if that work has its own review or approval boundary.

For example:

- `change-discovery` gathers context and aligns on intent. It does not approve the resulting specification.
- `specification` creates a draft specification. It does not approve it.
- `spec-review` independently evaluates a specification. It does not approve it.
- `implementation` executes approved tasks. It does not redefine approved scope.
- `code-review` evaluates changes. It does not replace human validation.

A skill may describe the next recommended step, but the lifecycle and required gates determine whether that step may begin.

## References and supporting files

Use `references/` for substantial material that is useful only to a particular skill, such as detailed checklists, domain-specific examples, or output schemas.

Use shared documentation under `docs/` for standards that apply to multiple skills. Do not copy shared rules into every skill. Link to the canonical standard and summarize only the parts needed to perform the activity.

Use `scripts/` for deterministic operations that are better handled by code, such as validating frontmatter, checking references, or generating identifiers. A skill should explain when to run a script and how to interpret its result. It should not simulate deterministic validation through prose when a reliable script is available.

## Quality checklist

Before publishing or changing a skill, check that:

- [ ] The skill has one clear primary responsibility.
- [ ] Its name and description make its purpose discoverable.
- [ ] Activation and non-activation conditions are clear.
- [ ] Required context and outputs are identified.
- [ ] Steps are actionable and ordered.
- [ ] Approval boundaries and ownership rules are respected.
- [ ] Shared standards are referenced rather than duplicated.
- [ ] Vendor-specific behavior is kept out of the canonical skill.
- [ ] Any scripts or supporting files are necessary and documented.
- [ ] Examples do not imply capabilities or permissions the agent may not have.

## Versioning and compatibility

Skills are versioned as part of NodeWeave releases. Avoid embedding a separate version number in each skill unless independent skill versioning becomes necessary.

When a skill changes, review:

- whether its activation description still matches its behavior;
- whether existing artifacts remain compatible;
- whether agent adapters need changes;
- whether examples and tests need updates;
- whether the change affects a governance rule or approval gate.

A change to a skill must not silently change the project's approved workflow configuration.
