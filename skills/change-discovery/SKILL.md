---
name: change-discovery
description: Align with a human on a proposed software change before specification or implementation. Use for new features, enhancements, bug fixes, refactors, migrations, and other substantive engineering changes. Inspect relevant project context, challenge assumptions, identify risks and dependencies, and ask focused questions until the intent and scope are clear.
---

# Change Discovery

## Purpose

Understand what the human wants to change and why before the work moves into specification or implementation.

The outcome is a shared understanding of the problem, intended result, scope, constraints, and unresolved questions. This skill does not approve a specification or authorize implementation.

## When to use

Use this skill when:

- a human proposes a new feature or capability;
- a human requests a substantive enhancement or behavior change;
- a bug report does not yet establish the cause or expected behavior;
- a refactor, migration, integration, or architectural change is proposed;
- the request could affect multiple parts of the product or project;
- important requirements or constraints are not yet clear.

For a trivial change, such as correcting a typo, follow the configured lightweight workflow. Do not create unnecessary discovery ceremony.

## When not to use

Do not use this skill to:

- implement an already approved and sufficiently specified task;
- replace a required request review or specification review;
- make an approval decision on behalf of a human;
- investigate unrelated ideas that are outside the current request;
- turn a clear, narrowly scoped request into an unnecessary interview.

If the request is already clear and the relevant context is known, summarize the understanding and proceed to the next configured lifecycle activity.

## Required context

Start with the information already available. Do not ask the human to repeat it.

Inspect relevant sources, as applicable:

1. The original change request and its history.
2. `AGENTS.md`, `CLAUDE.md`, or other applicable agent entry points.
3. `PROJECT_RULES.md` and `sdlc/AGENT_RULES.md`.
4. NodeWeave configuration and lifecycle documentation.
5. Product, design, architecture, and development documentation.
6. Accepted PDRs relevant to the change.
7. Existing specifications, plans, tasks, and backlog items that may overlap.
8. Relevant source code, tests, schemas, APIs, and configuration.

Not every source will exist in every project. Use the project's actual structure. If a source is missing, do not invent its contents.

## Procedure

### 1. Understand the request

Read the request carefully. Identify:

- the problem or opportunity;
- who or what is affected;
- the desired outcome;
- the reason or business value;
- any explicit requirements;
- any constraints or preferences already stated.

Preserve the human's original wording and intent. Do not rewrite a human-owned change request in place.

### 2. Inspect relevant project context

Explore only the areas relevant to the request. Understand the current behavior before proposing a change.

Look for:

- existing functionality that may already solve the problem;
- relevant architecture and established patterns;
- affected components, modules, data, and integrations;
- existing tests and coverage;
- related decisions and constraints;
- similar or duplicate requests;
- compatibility and migration concerns.

Use focused exploration. Do not perform a broad repository audit unless the request requires one.

### 3. Form an initial understanding

Summarize the request in plain language. Separate:

- confirmed facts;
- the agent's interpretation;
- assumptions that need confirmation;
- open questions;
- constraints discovered in the project.

Do not present an assumption as a confirmed requirement.

### 4. Challenge the request constructively

Think through the proposed change before asking questions.

Consider:

- Is the stated problem the underlying problem, or only a symptom?
- Is the requested solution necessary?
- Is there a simpler way to achieve the outcome?
- Does the request conflict with current product behavior or accepted decisions?
- Are there hidden dependencies or edge cases?
- Could the change affect existing users, data, APIs, security, performance, or operations?
- Is the requested scope too broad or too narrow?
- How will the human know that the result is successful?

Raise meaningful concerns. Do not manufacture objections or overwhelm the human with remote possibilities.

### 5. Align through focused questions

Ask questions conversationally, in small groups only when they are closely related.

Prioritize questions that could change:

- the intended outcome;
- the scope;
- user-visible behavior;
- data or API contracts;
- architecture or technology choices;
- security or privacy;
- acceptance criteria;
- delivery constraints.

Ask one direct question when one missing decision blocks progress.

Do not ask about details that can be established from the code or project documentation. Explain why a question matters when the reason is not obvious.

Where useful, present a small number of viable options with trade-offs. Make a recommendation when there is enough evidence, but leave the decision with the human.

### 6. Define boundaries

Establish:

- what is included;
- what is explicitly excluded;
- affected users or system areas;
- compatibility expectations;
- constraints and dependencies;
- known risks;
- what should happen when an edge case occurs;
- what work should be deferred.

If a useful improvement is outside the agreed scope, record it as a candidate for the agent backlog rather than silently adding it.

### 7. Define success

Help the human express observable outcomes. Identify acceptance criteria that can later be used in the specification and test plan.

Good acceptance criteria describe behavior or an observable result. Avoid vague criteria such as "works well", "is user-friendly", or "is scalable" unless the terms are made measurable.

### 8. Confirm alignment

Before ending discovery, present a concise alignment summary containing:

- problem and motivation;
- intended outcome;
- agreed scope;
- exclusions;
- key behavior and constraints;
- acceptance criteria or success measures;
- dependencies and risks;
- unresolved questions;
- candidate deferred work.

Ask the human to correct the summary if any material point is wrong. Do not treat the summary as formal specification approval.

### 9. Recommend the next lifecycle activity

Once the request is sufficiently understood, recommend the next configured step, usually request review or specification drafting.

If important questions remain unresolved, identify them and explain what decision is needed. Do not proceed as if alignment has been achieved.

## Expected output

The result of this skill is an aligned change understanding. Depending on the project's workflow, record it in the change request or a separate discovery note.

The output should preserve:

- the original human request;
- clarified intent and scope;
- confirmed requirements;
- assumptions and decisions;
- acceptance criteria;
- risks and dependencies;
- open questions;
- deferred work candidates.

Do not create an approved specification as part of this skill. A specification is a separate artifact produced by the specification activity and remains subject to its own review and approval.

## Governance

Follow `PROJECT_RULES.md`, `sdlc/AGENT_RULES.md`, the active NodeWeave configuration, and the applicable artifact standards.

In particular:

- Do not modify the original human-owned request.
- Do not infer decisions from silence.
- Do not mark the request approved or the specification approved.
- Do not make implementation changes during discovery unless the human explicitly requests a separate, authorized action.
- Do not bypass required lifecycle gates.
- Surface conflicts with accepted PDRs or project rules.
- Do not expand the scope based on the agent's own preferences.
- Record uncertainty honestly.

If the human changes direction during the discussion, update the working understanding while preserving the original request and any decision history required by the project.

## Completion criteria

Discovery is complete when:

- the problem and intended outcome are understood;
- the relevant project context has been inspected;
- material assumptions have been confirmed or recorded;
- scope and exclusions are clear enough to proceed;
- important risks and dependencies are visible;
- success can be evaluated through acceptance criteria or agreed outcomes;
- unresolved questions are either resolved or explicitly accepted as open.

If these conditions are not met, report what remains unclear rather than claiming alignment.
