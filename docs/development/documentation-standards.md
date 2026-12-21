# Documentation Standards

## Purpose

NodeWeave documentation should help a developer understand, use, review, and maintain the framework without needing access to the conversation or context that produced it.

Write for a technically capable reader who may be new to NodeWeave.

## Writing style

- Use clear, natural, professional English.
- Prefer common words over jargon. Explain technical terms when they are necessary.
- Be concise, specific, and precise.
- Use active voice where it makes responsibility clear.
- Use direct instructions for requirements and procedures.
- Avoid marketing language, filler, repeated conclusions, and generic introductions.
- Avoid claims such as "seamless", "revolutionary", "robust", or "enterprise-grade" unless they are defined and supported.
- Do not use a confident tone to hide uncertainty.
- Do not use em dashes.

Write as an experienced developer explaining the subject to another developer.

## Accuracy

- Do not invent behavior, capabilities, test results, compatibility, or implementation details.
- Distinguish confirmed behavior from proposals, assumptions, and future plans.
- Use terms consistently across the repository.
- If a detail is unknown, say so or leave it out.
- Keep examples valid and consistent with the current configuration and artifact standards.
- Do not describe planned functionality as implemented.

Use words such as **must**, **should**, and **may** deliberately:

- **Must** indicates a mandatory requirement.
- **Should** indicates a strong recommendation that may have justified exceptions.
- **May** indicates an allowed option.

Avoid vague requirements such as "handle errors properly". State the expected behavior or evidence.

## Structure

Organize documents around the reader's task or question.

A useful document usually includes:

1. A short purpose statement.
2. Scope and relevant concepts.
3. Requirements or procedure.
4. Examples where they clarify expected behavior.
5. Related documents or references.

Use headings to make long documents navigable. Keep root-level overview documents short and link to detailed documentation under `docs/`.

Do not duplicate the same authoritative rule in several documents. Put the rule in one canonical location and link to it from other documents. If a short summary is needed elsewhere, make clear which document is authoritative.

## Requirements and procedures

Requirements should be observable and testable wherever practical.

Prefer:

> The installer must not overwrite an existing `AGENTS.md` without showing the proposed changes and receiving permission.

Avoid:

> The installer should be careful with existing files.

Procedures should identify the responsible actor, required inputs, expected actions, and resulting outputs. State where a process must stop for human review or approval.

## Examples and code

- Keep examples small and relevant.
- Use realistic names and values.
- Mark illustrative or incomplete examples clearly.
- Ensure code blocks use the correct language identifier where known.
- Do not include real credentials, tokens, private keys, or personal data.
- Keep examples aligned with the current directory structure and naming conventions.

When showing paths, use paths relative to the repository or project root unless an absolute path is necessary.

## Tables and lists

Use tables for compact comparisons or structured reference information. Do not use a table when a short paragraph or list is easier to read.

Use numbered lists for ordered procedures. Use bullets for unordered information. Keep list items grammatically consistent.

## Links and references

- Use relative links for documents within the repository.
- Link to the canonical source of a rule or standard.
- Check links when moving or renaming files.
- Do not leave references to files that do not exist.
- Cite external sources when a document depends on external specifications or changing product behavior. Prefer official documentation for agent-specific conventions.

## Document maintenance

When changing behavior, update the documentation that explains that behavior in the same change where practical.

Review documentation when:

- a lifecycle phase or approval gate changes;
- an artifact format or status changes;
- a CLI command or configuration option changes;
- an agent adapter changes;
- a supported integration or compatibility claim changes.

Remove obsolete guidance rather than leaving contradictory instructions in place.

## Final review checklist

- [ ] The purpose and intended reader are clear.
- [ ] The content is accurate for the current state of the project.
- [ ] Requirements use must, should, and may consistently.
- [ ] Instructions identify actions and expected outcomes.
- [ ] Terminology matches the rest of the repository.
- [ ] Examples and paths are valid.
- [ ] Links point to existing, relevant documents.
- [ ] No sensitive values or unsupported claims are included.
- [ ] The document does not duplicate another document's authoritative content.
