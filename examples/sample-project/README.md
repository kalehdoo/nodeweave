# Sample project: Customer CSV export

This deliberately small brownfield example shows a complete change from intake through implementation reporting. It is reference material and a regression fixture; the content is illustrative, not production guidance for every project.

## What's included

- `sdlc/config/codesdlc.yml` — project settings.
- `sdlc/registry/change-requests/` — the minimal, human-owned CR and its year indexes.
- `sdlc/decisions/` and `docs/decisions/` — change and project decision records.
- `sdlc/specifications/`, `plans/`, `tasks/`, and `test-plans/` — the approved implementation baseline and work breakdown.
- `sdlc/reviews/`, `approvals/`, and `reports/` — review, human approval evidence, and delivery report.

From the repository root, validate the fixture with:

```sh
codesdlc validate --directory examples/sample-project
```

The automated test suite validates this same project fixture. Its CR remains intentionally short; details live in the SPEC and related artifacts.
