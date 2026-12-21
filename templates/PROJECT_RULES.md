# Project Rules

This document defines engineering conventions and constraints for this project.

Rules should be specific, actionable, and verifiable.

## 1. Rule classification

Rules may be classified as:

- **Mandatory:** Must always be followed.
- **Conditional:** Applies when the stated condition is met.
- **Advisory:** Recommended guidance.

## 2. Architecture

- Follow the documented architecture and accepted Project Decision Records.
- Do not introduce architectural patterns without understanding existing conventions.
- Preserve established module boundaries and responsibilities.
- Avoid unnecessary coupling between components.
- Do not introduce a new architectural dependency without justification and required approval.

## 3. Technology and dependencies

- Prefer existing project capabilities over introducing new libraries.
- Do not add a dependency without explaining its purpose, alternatives, maintenance status, and impact.
- Prefer open standards and permissive licenses where practical.
- Do not introduce proprietary dependencies without explicit justification.
- Keep dependency versions and configuration consistent with project conventions.

## 4. Code quality

- Follow the established language and framework conventions.
- Prefer simple, readable, maintainable implementations.
- Avoid unnecessary abstraction and duplication.
- Handle errors explicitly.
- Do not leave temporary debugging code or unused implementation artifacts.
- Do not silently suppress errors or warnings.

## 5. APIs and data contracts

- Preserve existing API contracts unless the approved specification authorizes a change.
- Document breaking changes.
- Validate external input.
- Handle null, missing, malformed, and unexpected data.
- Consider backward compatibility when changing data structures.

## 6. Security

- Never commit secrets, credentials, tokens, or private keys.
- Follow least-privilege access principles.
- Validate and authorize operations at appropriate boundaries.
- Do not weaken security controls to simplify implementation or testing.
- Consider sensitive data exposure in logs, error messages, and reports.

## 7. User interface

- Inspect and reuse existing UI components and design conventions.
- Do not introduce duplicate components or a new styling system without justification and approval.
- Preserve accessibility and responsive behavior.
- Keep interaction behavior consistent across the application.

## 8. Testing

- Add or update tests for changed behavior.
- Follow the approved test plan.
- Include regression coverage for affected functionality.
- Do not claim tests passed unless they were actually executed.

## 9. Documentation

- Update documentation when behavior, configuration, APIs, architecture, or operational procedures change.
- Follow `docs/development/documentation-standards.md`.
- Keep examples consistent with the implementation.
- Avoid duplicating information across documents.

## 10. Git and change management

- Preserve unrelated local changes.
- Keep changes focused and reviewable.
- Do not rewrite shared history or perform destructive Git operations without explicit authorization.
- Use meaningful commit messages when commits are part of the workflow.

## 11. Rule changes

Changes to mandatory project rules require human approval.

When a project-wide convention needs to change, propose a Project Decision Record and update this document after acceptance.