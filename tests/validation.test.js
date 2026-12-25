import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { initializeProject } from "../dist/installer/init.js";
import { validateArtifacts } from "../dist/validation/artifacts.js";
import { createDecisionRecord } from "../dist/decisions/create.js";
import { detectProject } from "../dist/project/detect.js";
import { buildArtifactCatalog } from "../dist/core/catalog.js";
import { createArtifact } from "../dist/artifacts/create.js";
import { readProjectConfig } from "../dist/core/config.js";
import {
  artifactSequence,
  assertArtifactId,
  nextArtifactId
} from "../dist/core/artifact-ids.js";
import {
  createRootRegistry,
  createYearRegistry,
  isRootRegistry,
  isYearRegistry,
  registerYear
} from "../dist/core/registry.js";

const currentDir = fileURLToPath(new URL(".", import.meta.url));
const cliPath = resolve(currentDir, "../dist/cli.js");

function createProject() {
  const projectRoot = mkdtempSync(join(tmpdir(), "codesdlc-test-"));

  const directories = [
    "sdlc/registry/change-requests",
    "sdlc/registry/agent-backlog",
    "sdlc/specifications",
    "sdlc/plans",
    "sdlc/tasks",
    "sdlc/test-plans",
    "sdlc/reviews",
    "sdlc/approvals",
    "sdlc/reports",
    "docs/decisions",
  ];

  for (const directory of directories) {
    mkdirSync(join(projectRoot, directory), { recursive: true });
  }

  // Change-request root index
  const changeRequestDirectory = join(
    projectRoot,
    "sdlc/registry/change-requests"
  );

  mkdirSync(join(changeRequestDirectory, "2026"), {
    recursive: true,
  });

  writeFileSync(
    join(changeRequestDirectory, "index.yml"),
    `version: 1
years:
  - year: 2026
    path: 2026/index.yml
`
  );

  // Change-request yearly index
  writeFileSync(
    join(changeRequestDirectory, "2026/index.yml"),
    `version: 1
year: 2026
items: []
`
  );

  // Agent-backlog index
  writeFileSync(
    join(projectRoot, "sdlc/registry/agent-backlog/index.yml"),
    `version: 1
items: []
`
  );

  return projectRoot;
}


function writeArtifact(projectRoot, directory, filename, content) {
  writeFileSync(join(projectRoot, directory, filename), content);
}

function runValidator(projectRoot) {
  const result = spawnSync(
    process.execPath,
    [cliPath, "validate-artifacts"],
    {
      cwd: projectRoot,
      encoding: "utf8",
    }
  );

  return {
    ...result,
    output: `${result.stdout ?? ""}\n${result.stderr ?? ""}`,
  };
}


function writeValidConfig(projectRoot) {
  const configDirectory = join(projectRoot, "sdlc/config");
  mkdirSync(configDirectory, { recursive: true });

  writeFileSync(
    join(configDirectory, "codesdlc.yml"),
    `version: 1

project:
  name: Test Project
  type: brownfield

workflow:
  profile: standard

agents:
  primary: codex
  reviewer: codex

artifacts:
  root: sdlc
  directories:
    change_requests: sdlc/registry/change-requests
    agent_backlog: sdlc/registry/agent-backlog
    specifications: sdlc/specifications
    plans: sdlc/plans
    tasks: sdlc/tasks
    test_plans: sdlc/test-plans
    reviews: sdlc/reviews
    approvals: sdlc/approvals
    reports: sdlc/reports
  decisions:
    root: docs/decisions
    prefix: PDR

numbering:
  change_request: CR
  agent_backlog: AB
  specification: SPEC
  plan: PLAN
  task: TASK
  test_plan: TEST-PLAN
  review: REVIEW
  approval: APPROVAL
  report: REPORT
  decision: PDR

skills:
  source: codesdlc
  installation: copy

documentation:
  project_rules: PROJECT_RULES.md
  agent_rules: sdlc/AGENT_RULES.md
  product: product.md
  design: design.md
  architecture: architecture.md
`
  );
}

function runCli(projectRoot, args) {
  const result = spawnSync(
    process.execPath,
    [cliPath, ...args, "--directory", projectRoot],
    {
      cwd: projectRoot,
      encoding: "utf8",
    }
  );

  return {
    ...result,
    output: `${result.stdout ?? ""}\n${result.stderr ?? ""}`,
  };
}


function writeChangeRequest(projectRoot, options = {}) {
  const {
    id = "CR-0001",
    status = "open",
    version = 1,
    filename = `${id}-add-customer-export-capability.md`,
  } = options;

  const content = `---
id: ${id}
title: Add customer export capability
status: ${status}
created_at: 2026-12-21
updated_at: 2026-12-21
version: ${version}
---

## Description

Add the ability to export customer data.
`;

  writeArtifact(
    projectRoot,
    "sdlc/registry/change-requests/2026",
    filename,
    content
  );

  return content;
}

function writeSpecification(projectRoot, options = {}) {
  const {
    id = "SPEC-0001",
    status = "approved",
    version = 1,
    filename = `${id}.md`,
  } = options;

  writeChangeRequest(projectRoot);
  writeChangeRequestIndex(projectRoot);
  const content = `---
id: ${id}
title: Customer export specification
status: ${status}
created_at: 2026-12-21
updated_at: 2026-12-21
version: ${version}
change_request: CR-0001
---

## Requirements

The system must export customer data.
`;

  writeArtifact(
    projectRoot,
    "sdlc/specifications",
    filename,
    content
  );

  return content;
}

function writeApproval(projectRoot, options = {}) {
  const {
    id = "APPROVAL-0001",
    status = "pending",
    version = 1,
    artifactType = "specification",
    artifactId = "SPEC-0001",
    artifactVersion = 1,
    approver = "",
    body = "",
  } = options;

  const content = `---
id: ${id}
title: Specification approval
status: ${status}
artifact_type: ${artifactType}
artifact_id: ${artifactId}
artifact_version: ${artifactVersion}
approval_stage: specification
requested_by: Agent
approver: "${approver}"
created: 2026-12-21
updated: 2026-12-21
version: ${version}
---

## Approval Record

${body}
`;

  writeArtifact(
    projectRoot,
    "sdlc/approvals",
    `${id}.md`,
    content
  );

  return content;
}

function writeChangeRequestIndex(projectRoot, options = {}) {
  const {
    id = "CR-0001",
    file = `${id}-add-customer-export-capability.md`,
    status = "open",
  } = options;

  const content = `version: 1
year: 2026
items:
  - id: ${id}
    file: ${file}
    status: ${status}
`;

  writeFileSync(
    join(
      projectRoot,
      "sdlc/registry/change-requests/2026/index.yml"
    ),
    content
  );
}

function cleanup(projectRoot) {
  rmSync(projectRoot, { recursive: true, force: true });
}

test("core artifact ID helpers validate prefixes and allocate the next sequence", () => {
  assert.equal(artifactSequence("CR-0007", "CR"), 7);
  assert.equal(artifactSequence("SPEC-0007", "CR"), null);
  assert.equal(artifactSequence("CR-7", "CR"), null);
  assert.equal(nextArtifactId("CR", ["CR-0002", "CR-0012", "SPEC-0009"]), "CR-0013");
  assert.equal(assertArtifactId("SPEC-0009", "SPEC", "Sample index"), "SPEC-0009");
  assert.throws(() => assertArtifactId("CR-0001", "SPEC", "Sample index"), /wrong prefix/i);
});

test("core registry helpers validate and register yearly indexes consistently", () => {
  const root = createRootRegistry();
  registerYear(root, 2026);
  registerYear(root, 2025);
  registerYear(root, 2026);

  assert.deepEqual(root.years, [
    { year: 2025, path: "2025/index.yml" },
    { year: 2026, path: "2026/index.yml" }
  ]);
  assert.equal(isRootRegistry(root), true);
  assert.equal(isRootRegistry({ version: 1, years: [{ year: 2026, path: "../outside.yml" }] }), false);
  assert.equal(isYearRegistry(createYearRegistry(2026), 2026), true);
  assert.equal(isYearRegistry(createYearRegistry(2026), 2025), false);
});

test("accepts an initialized project with empty registries", () => {
  const projectRoot = createProject();

  try {
    const result = runValidator(projectRoot);

    assert.equal(result.status, 0, result.output);
    assert.match(result.stdout, /passed|valid|no issues/i);
  } finally {
    cleanup(projectRoot);
  }
});

test("accepts a valid change request and matching registry entry", () => {
  const projectRoot = createProject();

  try {
    writeChangeRequest(projectRoot);
    writeChangeRequestIndex(projectRoot);

    const result = runValidator(projectRoot);

    assert.equal(result.status, 0, result.output);
  } finally {
    cleanup(projectRoot);
  }
});

test("rejects a change request with an invalid status", () => {
  const projectRoot = createProject();

  try {
    writeChangeRequest(projectRoot, { status: "invalid" });
    writeChangeRequestIndex(projectRoot, { status: "invalid" });

    const result = runValidator(projectRoot);

    assert.notEqual(result.status, 0);
    assert.match(result.output, /invalid.*status|status.*invalid/i);
  } finally {
    cleanup(projectRoot);
  }
});

test("rejects a broken artifact reference", () => {
  const projectRoot = createProject();

  try {
    writeChangeRequest(projectRoot);

    writeArtifact(
      projectRoot,
      "sdlc/specifications",
      "SPEC-0001.md",
      `---
id: SPEC-0001
title: Customer export specification
status: draft
created_at: 2026-12-21
updated_at: 2026-12-21
version: 1
---

Related request: CR-9999
`
    );

    writeChangeRequestIndex(projectRoot);

    const result = runValidator(projectRoot);

    assert.notEqual(result.status, 0);
    assert.match(result.output, /CR-9999|reference/i);
  } finally {
    cleanup(projectRoot);
  }
});

test("rejects broken references in artifact metadata", () => {
  const projectRoot = createProject();

  try {
    writeArtifact(
      projectRoot,
      "sdlc/specifications",
      "SPEC-0001.md",
      `---
id: SPEC-0001
title: Sample specification
status: draft
created_at: 2026-12-21
updated_at: 2026-12-21
version: 1
related_artifacts:
  plan: PLAN-9999
---

No artifact IDs appear in this body.
`
    );

    const result = runValidator(projectRoot);
    assert.notEqual(result.status, 0);
    assert.match(result.output, /Reference PLAN-9999 does not match an existing artifact/);
  } finally {
    cleanup(projectRoot);
  }
});

test("decision creation honors configured PDR and CDR directories", () => {
  const projectRoot = createProject();
  try {
    const configPath = join(projectRoot, "sdlc/config/codesdlc.yml");
    mkdirSync(join(projectRoot, "sdlc/config"), { recursive: true });
    writeFileSync(configPath, `version: 1\nartifacts:\n  root: sdlc\n  directories:\n    change_requests: registry/change-requests\n    change_decisions: change-decisions\n  decisions:\n    project:\n      root: governance/decisions\n      prefix: PDR\n    change:\n      root: change-decisions\n      prefix: CDR\n`);
    writeChangeRequest(projectRoot);
    writeChangeRequestIndex(projectRoot);
    const input = {
      title: "Export decision",
      createdBy: "Project owner",
      context: "A change needs a format.",
      decision: "Use CSV.",
      consequences: "A stable download format is available."
    };
    const pdr = createDecisionRecord(projectRoot, "pdr", input);
    const cdr = createDecisionRecord(projectRoot, "cdr", { ...input, changeRequest: "CR-0001" });
    assert.equal(pdr.filePath, "governance/decisions/PDR-0001.md");
    assert.equal(cdr.filePath, "sdlc/change-decisions/CDR-0001.md");
  } finally {
    cleanup(projectRoot);
  }
});

test("creates PDRs and CDRs from configured templates with sequential IDs", () => {
  const projectRoot = createProject();
  try {
    writeValidConfig(projectRoot);
    writeChangeRequest(projectRoot);
    writeChangeRequestIndex(projectRoot);
    writeFileSync(join(projectRoot, "archived-decision.md"), `---\nid: PDR-0003\ntitle: Archived PDR\n---\n`);
    const input = {
      title: "Export behavior",
      createdBy: "Project owner",
      context: "The export needs a stable format.",
      decision: "Use CSV.",
      consequences: "The client can consume a simple file."
    };
    const pdr = createDecisionRecord(projectRoot, "pdr", input, new Date("2026-12-24T12:00:00Z"));
    const cdr = createDecisionRecord(projectRoot, "cdr", { ...input, changeRequest: "CR-0001" }, new Date("2026-12-24T12:00:00Z"));
    assert.equal(pdr.id, "PDR-0004");
    assert.equal(cdr.id, "CDR-0001");
    assert.match(readFileSync(join(projectRoot, pdr.filePath), "utf8"), /The export needs a stable format/);
    assert.match(readFileSync(join(projectRoot, cdr.filePath), "utf8"), /change_request: CR-0001/);
    const validation = validateArtifacts(projectRoot, { artifacts: { root: "sdlc", directories: { change_requests: "registry/change-requests", agent_backlog: "registry/agent-backlog", specifications: "specifications", plans: "plans", tasks: "tasks", test_plans: "test-plans", reviews: "reviews", approvals: "approvals", reports: "reports", change_decisions: "decisions" }, decisions: { project: { root: "docs/decisions" }, change: { root: "decisions" } } } });
    assert.equal(validation.valid, true, JSON.stringify(validation.issues));
  } finally {
    cleanup(projectRoot);
  }
});

test("superseded decision records must link to their predecessor", () => {
  const projectRoot = createProject();
  try {
    writeArtifact(
      projectRoot,
      "docs/decisions",
      "PDR-0001.md",
      `---\nid: PDR-0001\ntitle: Superseded decision\nstatus: superseded\ncreated_at: 2026-12-21\nupdated_at: 2026-12-21\nversion: 1\n---\n\nThis historical decision needs an explicit predecessor link.\n`
    );
    const result = runValidator(projectRoot);
    assert.notEqual(result.status, 0);
    assert.match(result.output, /must reference the decision it supersedes/);
  } finally {
    cleanup(projectRoot);
  }
});

test("change decision records require a valid change-request relationship", () => {
  const projectRoot = createProject();
  try {
    writeChangeRequest(projectRoot);
    writeChangeRequestIndex(projectRoot);
    mkdirSync(join(projectRoot, "sdlc/decisions"), { recursive: true });
    writeArtifact(
      projectRoot,
      "sdlc/decisions",
      "CDR-0001.md",
      `---\nid: CDR-0001\ntitle: Decide export format\nstatus: proposed\ncreated_at: 2026-12-21\nupdated_at: 2026-12-21\nversion: 1\nchange_request: CR-0001\n---\n\nChoose CSV for this change.\n`
    );
    const valid = runValidator(projectRoot);
    assert.equal(valid.status, 0, valid.output);

    writeArtifact(
      projectRoot,
      "sdlc/decisions",
      "CDR-0002.md",
      `---\nid: CDR-0002\ntitle: Missing request link\nstatus: proposed\ncreated_at: 2026-12-21\nupdated_at: 2026-12-21\nversion: 1\n---\n\nDecision without its originating CR.\n`
    );
    const invalid = runValidator(projectRoot);
    assert.notEqual(invalid.status, 0);
    assert.match(invalid.output, /must reference a change_request/);

    writeArtifact(
      projectRoot,
      "sdlc/decisions",
      "CDR-0003.md",
      `---\nid: CDR-0003\ntitle: Invalid CDR status\nstatus: approved\ncreated_at: 2026-12-21\nupdated_at: 2026-12-21\nversion: 1\nchange_request: CR-0001\n---\n\nInvalid lifecycle state.\n`
    );
    const invalidStatus = runValidator(projectRoot);
    assert.notEqual(invalidStatus.status, 0);
    assert.match(invalidStatus.output, /Invalid status.*proposed, accepted, rejected, superseded/);
  } finally {
    cleanup(projectRoot);
  }
});

test("rejects a relationship that targets the wrong artifact type", () => {
  const projectRoot = createProject();

  try {
    writeArtifact(
      projectRoot,
      "sdlc/specifications",
      "SPEC-0001.md",
      `---
id: SPEC-0001
title: First specification
status: draft
created_at: 2026-12-21
updated_at: 2026-12-21
version: 1
change_request: SPEC-0002
---

References another artifact with the wrong relationship type.
`
    );
    writeArtifact(
      projectRoot,
      "sdlc/specifications",
      "SPEC-0002.md",
      `---
id: SPEC-0002
title: Second specification
status: draft
created_at: 2026-12-21
updated_at: 2026-12-21
version: 1
---

A valid target artifact.
`
    );

    const result = runValidator(projectRoot);
    assert.notEqual(result.status, 0);
    assert.match(result.output, /Reference SPEC-0002 in change_request must target CR artifact/);
  } finally {
    cleanup(projectRoot);
  }
});

test("rejects a registry entry that does not match its artifact", () => {
  const projectRoot = createProject();

  try {
    writeChangeRequest(projectRoot);
    writeChangeRequestIndex(projectRoot, { status: "closed" });

    const result = runValidator(projectRoot);

    assert.notEqual(result.status, 0);
    assert.match(result.output, /registry|status/i);
  } finally {
    cleanup(projectRoot);
  }
});

test("accepts a pending approval referencing an existing artifact version", () => {
  const projectRoot = createProject();

  try {
    writeSpecification(projectRoot);
    writeApproval(projectRoot);

    const result = runValidator(projectRoot);

    assert.equal(result.status, 0, result.output);
  } finally {
    cleanup(projectRoot);
  }
});

test("rejects an approval referencing a missing artifact", () => {
  const projectRoot = createProject();

  try {
    writeApproval(projectRoot, {
      artifactId: "SPEC-9999",
    });

    const result = runValidator(projectRoot);

    assert.notEqual(result.status, 0);
    assert.match(result.output, /SPEC-9999|missing artifact|not found/i);
  } finally {
    cleanup(projectRoot);
  }
});

test("rejects an approval referencing an outdated artifact version", () => {
  const projectRoot = createProject();

  try {
    writeSpecification(projectRoot, { version: 2 });

    writeApproval(projectRoot, {
      artifactVersion: 1,
    });

    const result = runValidator(projectRoot);

    assert.notEqual(result.status, 0);
    assert.match(result.output, /version/i);
  } finally {
    cleanup(projectRoot);
  }
});


test("accepts an approved record with complete approval details", () => {
  const projectRoot = createProject();

  try {
    writeSpecification(projectRoot);

    writeApproval(projectRoot, {
      status: "approved",
      approver: "Project Owner",
      body: `## 8. Approval record

**Approver:** Project Owner
**Date and time:** 2026-12-21T10:00:00-05:00
**Timezone:** America/New_York
**Decision:** Approved
**Comments:** Specification reviewed and accepted.
`,
    });

    const result = runValidator(projectRoot);

    assert.equal(result.status, 0, result.output);
  } finally {
    cleanup(projectRoot);
  }
});


test("rejects an approved record without human approval details", () => {
  const projectRoot = createProject();

  try {
    writeSpecification(projectRoot);

    writeApproval(projectRoot, {
      status: "approved",
      approver: "",
      body: "",
    });

    const result = runValidator(projectRoot);

    assert.notEqual(result.status, 0);
    assert.match(
      result.output,
      /approver|approval details|human approval/i
    );
  } finally {
    cleanup(projectRoot);
  }
});


test("rejects duplicate artifact IDs, including nested directories", () => {
  const projectRoot = createProject();

  try {
    writeSpecification(projectRoot);

    const nestedDirectory = join(
      projectRoot,
      "sdlc/specifications/archive"
    );

    mkdirSync(nestedDirectory, { recursive: true });

    writeFileSync(
      join(nestedDirectory, "SPEC-0001.md"),
      `---
id: SPEC-0001
title: Archived specification
status: draft
created_at: 2026-12-21
updated_at: 2026-12-21
version: 1
---

Archived copy.
`
    );

    const result = runValidator(projectRoot);

    assert.notEqual(result.status, 0);
    assert.match(result.output, /duplicate artifact ID SPEC-0001/i);
  } finally {
    cleanup(projectRoot);
  }
});

test("rejects artifacts with missing required metadata", () => {
  const projectRoot = createProject();

  try {
    writeArtifact(
      projectRoot,
      "sdlc/specifications",
      "SPEC-0001.md",
      `---
id: SPEC-0001
status: draft
created_at: 2026-12-21
updated_at: 2026-12-21
version: 1
---

Specification content.
`
    );

    const result = runValidator(projectRoot);

    assert.notEqual(result.status, 0);
    assert.match(result.output, /missing required metadata field: title/i);
  } finally {
    cleanup(projectRoot);
  }
});

test("rejects invalid calendar dates", () => {
  const projectRoot = createProject();

  try {
    writeArtifact(
      projectRoot,
      "sdlc/specifications",
      "SPEC-0001.md",
      `---
id: SPEC-0001
title: Customer export specification
status: draft
created_at: 2026-02-31
updated_at: 2026-02-31
version: 1
---

Specification content.
`
    );

    const result = runValidator(projectRoot);

    assert.notEqual(result.status, 0);
    assert.match(result.output, /created_at must be a valid/i);
    assert.match(result.output, /updated_at must be a valid/i);
  } finally {
    cleanup(projectRoot);
  }
});

test("rejects an updated date earlier than the created date", () => {
  const projectRoot = createProject();

  try {
    writeArtifact(
      projectRoot,
      "sdlc/specifications",
      "SPEC-0001.md",
      `---
id: SPEC-0001
title: Customer export specification
status: draft
created_at: 2026-12-21
updated_at: 2026-12-20
version: 1
---

Specification content.
`
    );

    const result = runValidator(projectRoot);

    assert.notEqual(result.status, 0);
    assert.match(
      result.output,
      /updated date cannot be earlier than created date/i
    );
  } finally {
    cleanup(projectRoot);
  }
});

test("rejects duplicate registry entries", () => {
  const projectRoot = createProject();

  try {
    writeChangeRequest(projectRoot);

    writeFileSync(
      join(
        projectRoot,
        "sdlc/registry/change-requests/2026/index.yml"
      ),
      `version: 1
year: 2026
items:
  - id: CR-0001
    file: CR-0001-add-customer-export-capability.md
    status: open
  - id: CR-0001
    file: CR-0001-add-customer-export-capability.md
    status: open
`
    );

    const result = runValidator(projectRoot);

    assert.notEqual(result.status, 0);
    assert.match(result.output, /duplicate index entry: CR-0001/i);
  } finally {
    cleanup(projectRoot);
  }
});

test("rejects artifacts missing from their registry index", () => {
  const projectRoot = createProject();

  try {
    writeChangeRequest(projectRoot);

    const result = runValidator(projectRoot);

    assert.notEqual(result.status, 0);
    
    assert.match(
  result.stderr,
  /artifact CR-0001 is missing from its yearly registry index/i
);
  } finally {
    cleanup(projectRoot);
  }
});


test("rejects an approval with an invalid artifact type", () => {
  const projectRoot = createProject();

  try {
    writeApproval(projectRoot, {
      artifactType: "unknown_type",
    });

    const result = runValidator(projectRoot);

    assert.notEqual(result.status, 0);
    assert.match(result.output, /invalid or missing artifact_type/i);
  } finally {
    cleanup(projectRoot);
  }
});

test("rejects an artifact ID prefix inconsistent with its artifact type", () => {
  const projectRoot = createProject();

  try {
    writeApproval(projectRoot, {
      artifactType: "specification",
      artifactId: "PLAN-0001",
    });

    const result = runValidator(projectRoot);

    assert.notEqual(result.status, 0);
    assert.match(result.output, /artifact_id must use the SPEC-NNNN format/i);
  } finally {
    cleanup(projectRoot);
  }
});

test("rejects an approval with an invalid artifact version", () => {
  const projectRoot = createProject();

  try {
    writeSpecification(projectRoot);

    writeApproval(projectRoot, {
      artifactVersion: 0,
    });

    const result = runValidator(projectRoot);

    assert.notEqual(result.status, 0);
    assert.match(result.output, /artifact_version must be a positive integer/i);
  } finally {
    cleanup(projectRoot);
  }
});

test("rejects an approval when metadata and approval record approvers differ", () => {
  const projectRoot = createProject();

  try {
    writeSpecification(projectRoot);

    writeApproval(projectRoot, {
      status: "approved",
      approver: "Project Owner",
      body: `## 8. Approval record

**Approver:** Technical Lead
**Date and time:** 2026-12-21T10:00:00-05:00
**Timezone:** America/New_York
**Decision:** Approved
**Comments:** Specification reviewed and accepted.
`,
    });

    const result = runValidator(projectRoot);

    assert.notEqual(result.status, 0);
    assert.match(
      result.output,
      /metadata approver does not match/i
    );
  } finally {
    cleanup(projectRoot);
  }
});

test("rejects an approved record without a timezone", () => {
  const projectRoot = createProject();

  try {
    writeSpecification(projectRoot);

    writeApproval(projectRoot, {
      status: "approved",
      approver: "Project Owner",
      body: `## 8. Approval record

**Approver:** Project Owner
**Date and time:** 2026-12-21T10:00:00-05:00
**Decision:** Approved
**Comments:** Specification reviewed and accepted.
`,
    });

    const result = runValidator(projectRoot);

    assert.notEqual(result.status, 0);
    assert.match(
      result.output,
      /require approver, date and time, and timezone/i
    );
  } finally {
    cleanup(projectRoot);
  }
});

test("rejects an approved record with an incorrect decision", () => {
  const projectRoot = createProject();

  try {
    writeSpecification(projectRoot);

    writeApproval(projectRoot, {
      status: "approved",
      approver: "Project Owner",
      body: `## 8. Approval record

**Approver:** Project Owner
**Date and time:** 2026-12-21T10:00:00-05:00
**Timezone:** America/New_York
**Decision:** Rejected
**Comments:** Specification was not accepted.
`,
    });

    const result = runValidator(projectRoot);

    assert.notEqual(result.status, 0);
    assert.match(
      result.output,
      /approval record decision must be Approved/i
    );
  } finally {
    cleanup(projectRoot);
  }
});


test("workflow gates require approval for the exact approved artifact version", () => {
  const projectRoot = createProject();

  try {
    writeSpecification(projectRoot, { version: 2 });
    writeApproval(projectRoot, {
      status: "approved",
      artifactVersion: 1,
      approver: "Alex Rivera",
      body: `## 8. Approval record\n\n- **Approver:** Alex Rivera\n- **Date and time:** 2026-12-21T15:30:00-05:00\n- **Timezone:** America/New_York\n- **Decision:** Approved\n`
    });

    const result = validateArtifacts(projectRoot, {
      workflow: { specification: { require_human_approval: true } }
    });
    assert.equal(result.valid, false);
    assert.match(
      result.issues.map((issue) => issue.message).join("\n"),
      /requires an approved specification approval for SPEC-0001 version 2/
    );
  } finally {
    cleanup(projectRoot);
  }
});

test("reviews and reports require traceability references", () => {
  const projectRoot = createProject();
  try {
    writeArtifact(projectRoot, "sdlc/reviews", "REVIEW-0001.md", `---\nid: REVIEW-0001\ntitle: Review without scope\nstatus: completed\ncreated_at: 2026-12-21\nupdated_at: 2026-12-21\nversion: 1\n---\n\nReview results.\n`);
    writeArtifact(projectRoot, "sdlc/reports", "REPORT-0001.md", `---\nid: REPORT-0001\ntitle: Report without evidence links\nstatus: final\ncreated_at: 2026-12-21\nupdated_at: 2026-12-21\nversion: 1\n---\n\nImplementation results.\n`);
    const result = runValidator(projectRoot);
    assert.notEqual(result.status, 0);
    assert.match(result.output, /review artifacts must include a valid change_request reference/);
    assert.match(result.output, /review artifacts must include a valid specification reference/);
    assert.match(result.output, /implementation_report artifacts must include at least one artifact ID in related_artifacts/);
  } finally {
    cleanup(projectRoot);
  }
});

test("specifications, plans, and test plans require their declared parent links", () => {
  const projectRoot = createProject();
  try {
    writeArtifact(projectRoot, "sdlc/specifications", "SPEC-0001.md", `---\nid: SPEC-0001\ntitle: Specification without request\nstatus: draft\ncreated_at: 2026-12-21\nupdated_at: 2026-12-21\nversion: 1\n---\n\nSpecify behavior.\n`);
    writeArtifact(projectRoot, "sdlc/plans", "PLAN-0001.md", `---\nid: PLAN-0001\ntitle: Plan without parents\nstatus: draft\ncreated_at: 2026-12-21\nupdated_at: 2026-12-21\nversion: 1\n---\n\nPlan work.\n`);
    writeArtifact(projectRoot, "sdlc/test-plans", "TEST-PLAN-0001.md", `---\nid: TEST-PLAN-0001\ntitle: Test plan without specification\nstatus: draft\ncreated_at: 2026-12-21\nupdated_at: 2026-12-21\nversion: 1\n---\n\nTest work.\n`);
    const result = runValidator(projectRoot);
    assert.notEqual(result.status, 0);
    assert.match(result.output, /specification artifacts must include a valid change_request reference/);
    assert.match(result.output, /implementation_plan artifacts must include a valid change_request reference/);
    assert.match(result.output, /implementation_plan artifacts must include a valid specification reference/);
    assert.match(result.output, /test_plan artifacts must include a valid specification reference/);
  } finally {
    cleanup(projectRoot);
  }
});

test("tasks require typed specification and plan relationships", () => {
  const projectRoot = createProject();
  try {
    writeArtifact(
      projectRoot,
      "sdlc/tasks",
      "TASK-0001.md",
      `---\nid: TASK-0001\ntitle: Implement export\nstatus: todo\ncreated_at: 2026-12-21\nupdated_at: 2026-12-21\nversion: 1\n---\n\nTask details.\n`
    );
    const result = runValidator(projectRoot);
    assert.notEqual(result.status, 0);
    assert.match(result.output, /task artifacts must include a valid specification reference/);
    assert.match(result.output, /task artifacts must include a valid plan reference/);
  } finally {
    cleanup(projectRoot);
  }
});

test("workflow readiness blocks active tasks without approved prerequisites", () => {
  const projectRoot = createProject();

  try {
    writeArtifact(
      projectRoot,
      "sdlc/tasks",
      "TASK-0001.md",
      `---
id: TASK-0001
title: Implement export
status: in_progress
created_at: 2026-12-21
updated_at: 2026-12-21
version: 1
specification: SPEC-0001
plan: PLAN-0001
---

Implementation started before readiness approval.
`
    );

    const result = validateArtifacts(projectRoot, {
      workflow: { implementation: { require_approved_readiness: true } }
    });
    assert.equal(result.valid, false);
    const messages = result.issues.map((issue) => issue.message).join("\n");
    assert.match(messages, /requires TASK TASK-0001 to reference an approved specification/);
    assert.match(messages, /requires an approved test plan before implementation starts/);
  } finally {
    cleanup(projectRoot);
  }
});

test("all artifact templates declare the validator-required version", () => {
  const templates = [
    "change-request.md",
    "agent-backlog-item.md",
    "change-decision-record.md",
    "specification.md",
    "implementation-plan.md",
    "task.md",
    "test-plan.md",
    "review.md",
    "approval.md",
    "implementation-report.md",
    "project-decision-record.md"
  ];
  for (const template of templates) {
    const content = readFileSync(join(currentDir, `../templates/${template}`), "utf8");
    const frontmatter = content.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/);
    assert.ok(frontmatter, `${template} has frontmatter`);
    for (const field of ["id", "title", "status", "version"]) {
      assert.match(frontmatter[1], new RegExp(`^${field}:`, "m"), `${template} declares ${field}`);
    }
    assert.match(frontmatter[1], /^version:\s*1\s*$/m, `${template} declares initial version 1`);
    assert.match(frontmatter[1], /^(?:created_at|created):/m, `${template} declares its creation date`);
  }
});

test("decision templates use the shared decision metadata conventions", () => {
  const pdr = readFileSync(join(currentDir, "../templates/project-decision-record.md"), "utf8");
  const cdr = readFileSync(join(currentDir, "../templates/change-decision-record.md"), "utf8");
  assert.match(pdr, /^version: 1$/m);
  assert.match(pdr, /^created_by:/m);
  assert.match(pdr, /^related_artifacts: \[\]$/m);
  assert.doesNotMatch(pdr, /^proposed_by:/m);
  assert.match(cdr, /^id: CDR-0001$/m);
  assert.match(cdr, /^change_request:/m);
  assert.match(cdr, /^related_artifacts: \[\]$/m);
});

test("init accepts the CLI interface and reserves web setup without writing files", () => {
  const cliProject = mkdtempSync(join(tmpdir(), "codesdlc-cli-interface-"));
  const webProject = mkdtempSync(join(tmpdir(), "codesdlc-web-interface-"));
  try {
    const cliRun = spawnSync(process.execPath, [cliPath, "init", "--interface", "cli", "--yes", "--agents", "codex"], { cwd: cliProject, encoding: "utf8" });
    const cliResult = { ...cliRun, output: `${cliRun.stdout ?? ""}\n${cliRun.stderr ?? ""}` };
    assert.equal(cliResult.status, 0, cliResult.output);
    assert.match(cliResult.output, /Interface: cli/);
    assert.ok(existsSync(join(cliProject, "sdlc/config/codesdlc.yml")));
    assert.ok(existsSync(join(cliProject, "AGENTS.md")));
    assert.ok(existsSync(join(cliProject, ".codesdlc/skills/change-discovery/SKILL.md")));

    const webRun = spawnSync(process.execPath, [cliPath, "init", "--interface", "web", "--yes"], { cwd: webProject, encoding: "utf8" });
    const webResult = { ...webRun, output: `${webRun.stdout ?? ""}\n${webRun.stderr ?? ""}` };
    assert.notEqual(webResult.status, 0);
    assert.match(webResult.output, /web interface is not available yet/i);
    assert.ok(!existsSync(join(webProject, "sdlc")));
  } finally {
    cleanup(cliProject);
    cleanup(webProject);
  }
});

test("brownfield discovery reports project docs, agent instructions, and docs paths", () => {
  const projectRoot = mkdtempSync(join(tmpdir(), "codesdlc-detect-"));
  try {
    mkdirSync(join(projectRoot, "docs/product"), { recursive: true });
    writeFileSync(join(projectRoot, "README.md"), "Existing project.\n");
    writeFileSync(join(projectRoot, "AGENTS.md"), "Agent guidance.\n");
    writeFileSync(join(projectRoot, "CLAUDE.md"), "Claude guidance.\n");
    const detection = detectProject(projectRoot);
    assert.equal(detection.type, "brownfield");
    assert.equal(detection.projectFiles.readme, "README.md");
    assert.equal(detection.agentInstructions.codex, "AGENTS.md");
    assert.equal(detection.agentInstructions.claude, "CLAUDE.md");
    assert.ok(detection.documentationPaths.includes("docs/product"));
  } finally {
    cleanup(projectRoot);
  }
});

test("reinitialization preserves user-modified managed files and reports conflicts", () => {
  const projectRoot = mkdtempSync(join(tmpdir(), "codesdlc-update-conflict-"));
  try {
    initializeProject(projectRoot, { template: "greenfield", agents: ["codex"] });
    const instructionPath = join(projectRoot, "AGENTS.md");
    const skillPath = join(projectRoot, ".agents/skills/change-discovery/SKILL.md");
    writeFileSync(instructionPath, `${readFileSync(instructionPath, "utf8")}\nUser customization.\n`);
    writeFileSync(skillPath, `${readFileSync(skillPath, "utf8")}\nUser customization.\n`);
    const result = initializeProject(projectRoot, { template: "greenfield", agents: ["codex"] });
    assert.match(readFileSync(instructionPath, "utf8"), /User customization/);
    assert.match(readFileSync(skillPath, "utf8"), /User customization/);
    assert.ok(result.conflicts.includes(instructionPath));
    assert.ok(result.conflicts.includes(skillPath));
    assert.ok(existsSync(join(projectRoot, ".codesdlc/internal/install-manifest.json")));
  } finally {
    cleanup(projectRoot);
  }
});

test("Claude adapter installs its entry point and skills at Claude Code paths", () => {
  const projectRoot = mkdtempSync(join(tmpdir(), "codesdlc-claude-init-"));
  try {
    initializeProject(projectRoot, { template: "greenfield", agents: ["claude"] });
    assert.ok(existsSync(join(projectRoot, "CLAUDE.md")));
    assert.ok(existsSync(join(projectRoot, ".claude/skills/change-discovery/SKILL.md")));
    assert.ok(!existsSync(join(projectRoot, "AGENTS.md")));
    assert.ok(!existsSync(join(projectRoot, ".agents/skills/change-discovery/SKILL.md")));
  } finally {
    cleanup(projectRoot);
  }
});

test("initialization preserves existing project and agent files", () => {
  const projectRoot = mkdtempSync(join(tmpdir(), "codesdlc-preserve-init-"));
  const existingFiles = {
    "README.md": "User README.\n",
    "PROJECT_RULES.md": "User rules.\n",
    "AGENTS.md": "User agent instructions.\n"
  };
  try {
    for (const [file, content] of Object.entries(existingFiles)) writeFileSync(join(projectRoot, file), content);
    const result = initializeProject(projectRoot, { template: "brownfield", agents: ["codex"] });
    for (const [file, content] of Object.entries(existingFiles)) assert.equal(readFileSync(join(projectRoot, file), "utf8"), content);
    assert.ok(result.skipped.includes(join(projectRoot, "PROJECT_RULES.md")));
    assert.ok(result.skipped.includes(join(projectRoot, "AGENTS.md")));
  } finally {
    cleanup(projectRoot);
  }
});

test("initialization preserves an active legacy config without shadowing it", () => {
  const projectRoot = mkdtempSync(join(tmpdir(), "codesdlc-legacy-init-"));
  const legacyPath = join(projectRoot, "sdlc/config/nodeweave.yml");
  const original = `version: 1\nproject:\n  name: Legacy Project\n  type: brownfield\nartifacts:\n  root: legacy-workflow\n  directories:\n    change_requests: requests\n`;
  try {
    mkdirSync(join(projectRoot, "sdlc/config"), { recursive: true });
    writeFileSync(legacyPath, original);
    initializeProject(projectRoot, { template: "brownfield", agents: [] });
    assert.equal(readFileSync(legacyPath, "utf8"), original);
    assert.ok(!existsSync(join(projectRoot, "sdlc/config/codesdlc.yml")));
    assert.ok(existsSync(join(projectRoot, "legacy-workflow/requests/index.yml")));
  } finally {
    cleanup(projectRoot);
  }
});

test("initialization uses existing custom artifact directories", () => {
  const projectRoot = mkdtempSync(join(tmpdir(), "codesdlc-custom-init-"));
  try {
    mkdirSync(join(projectRoot, "sdlc/config"), { recursive: true });
    writeFileSync(
      join(projectRoot, "sdlc/config/codesdlc.yml"),
      `version: 1\nartifacts:\n  root: workflow-data\n  directories:\n    change_requests: requests\n    agent_backlog: backlog\n`
    );
    initializeProject(projectRoot, { template: "brownfield", agents: [] });
    assert.ok(existsSync(join(projectRoot, "workflow-data/requests/index.yml")));
    assert.ok(existsSync(join(projectRoot, "workflow-data/backlog/index.yml")));
    assert.ok(!existsSync(join(projectRoot, "sdlc/registry/change-requests/index.yml")));
    for (const template of [
      "change-request.md",
      "change-decision-record.md",
      "project-decision-record.md",
      "agent-backlog-item.md",
      "specification.md",
      "implementation-plan.md",
      "task.md",
      "test-plan.md",
      "review.md",
      "approval.md",
      "implementation-report.md"
    ]) {
      assert.ok(existsSync(join(projectRoot, "sdlc/templates/artifacts", template)), `${template} is installed`);
    }
  } finally {
    cleanup(projectRoot);
  }
});

test("new codesdlc initialization creates a config accepted by validation", () => {
  const projectRoot = mkdtempSync(join(tmpdir(), "codesdlc-new-init-"));

  try {
    initializeProject(projectRoot, {
      template: "brownfield",
      agents: ["codex"],
      projectFileMappings: {
        projectFiles: { readme: "docs/Existing-README.md" },
        agentInstructions: { codex: "AGENTS.md" }
      }
    });
    const generatedConfig = readFileSync(join(projectRoot, "sdlc/config/codesdlc.yml"), "utf8");
    assert.match(generatedConfig, /readme: docs\/Existing-README.md/);
    assert.match(generatedConfig, /codex: AGENTS.md/);
    const result = runCli(projectRoot, ["validate"]);

    assert.equal(result.status, 0, result.output);
    assert.match(result.output, /configuration is valid/i);
    assert.match(result.output, /codesdlc validation passed/i);
  } finally {
    cleanup(projectRoot);
  }
});

test("artifact catalog and list command expose sample artifacts consistently", () => {
  const projectRoot = resolve(currentDir, "../examples/sample-project");
  const catalog = buildArtifactCatalog(projectRoot, readProjectConfig(join(projectRoot, "sdlc/config/codesdlc.yml")));
  assert.equal(catalog.length, 12);
  assert.ok(catalog.some((item) => item.id === "CDR-0001" && item.references.some((reference) => reference.id === "CR-0001")));

  const result = runCli(projectRoot, ["list"]);
  assert.equal(result.status, 0, result.output);
  assert.match(result.output, /Artifacts \(12\)/);
  assert.match(result.output, /CR-0001/);
  assert.match(result.output, /CDR-0001/);
});

test("create-artifact ties approval drafts to an existing exact artifact version", () => {
  const projectRoot = createProject();
  try {
    writeValidConfig(projectRoot);
    writeChangeRequest(projectRoot);
    const approval = createArtifact(projectRoot, {
      type: "APPROVAL",
      title: "Approve change request",
      references: ["artifact_id=CR-0001"]
    });
    const content = readFileSync(join(projectRoot, approval.filePath), "utf8");
    assert.match(content, /artifact_type: change_request/);
    assert.match(content, /artifact_id: CR-0001/);
    assert.match(content, /artifact_version: 1/);
    assert.match(content, /approval_stage: change_request/);
    assert.match(content, /status: pending/);
  } finally {
    cleanup(projectRoot);
  }
});

test("create-artifact validates required relationship type and existence", () => {
  const projectRoot = createProject();
  try {
    writeValidConfig(projectRoot);
    writeChangeRequest(projectRoot);
    assert.throws(() => createArtifact(projectRoot, {
      type: "SPEC",
      title: "Bad parent type",
      references: ["change_request=SPEC-0001"]
    }), /not found|expected artifact type/i);
    assert.throws(() => createArtifact(projectRoot, {
      type: "SPEC",
      title: "Missing parent",
      references: ["change_request=CR-9999"]
    }), /not found/i);
  } finally {
    cleanup(projectRoot);
  }
});

test("create-artifact requires and writes REPORT related_artifacts references", () => {
  const projectRoot = createProject();
  try {
    writeValidConfig(projectRoot);
    writeChangeRequest(projectRoot);
    const created = createArtifact(projectRoot, {
      type: "REPORT",
      title: "Implementation results",
      references: ["related_artifacts=CR-0001"]
    });
    const content = readFileSync(join(projectRoot, created.filePath), "utf8");
    assert.match(content, /related_artifacts:\n  - CR-0001/);
  } finally {
    cleanup(projectRoot);
  }
});

test("create-artifact allocates a unique ID and writes from the configured template", () => {
  const projectRoot = createProject();
  try {
    writeValidConfig(projectRoot);
    const first = createArtifact(projectRoot, { type: "AB", title: "Review deferred improvement" });
    assert.equal(first.id, "AB-0001");
    assert.ok(existsSync(join(projectRoot, first.filePath)));
    const firstContent = readFileSync(join(projectRoot, first.filePath), "utf8");
    assert.match(firstContent, /title: Review deferred improvement|title: "Review deferred improvement"/);
    assert.doesNotMatch(firstContent, /^source_change_request:/m);
    assert.doesNotMatch(firstContent.split("\n---\n")[1] ?? "", /\b(?:CR|AB|CDR|SPEC|PLAN|TASK|TEST-PLAN|PDR|REPORT|REVIEW|APPROVAL)-\d{4,}\b/);
    rmSync(join(projectRoot, first.filePath));
    const second = createArtifact(projectRoot, { type: "AB", title: "Second improvement" });
    assert.equal(second.id, "AB-0002");
  } finally {
    cleanup(projectRoot);
  }
});

test("status reports exact-version human approval gate blockers", () => {
  const projectRoot = createProject();
  try {
    writeValidConfig(projectRoot);
    writeChangeRequest(projectRoot);
    const configPath = join(projectRoot, "sdlc/config/codesdlc.yml");
    writeFileSync(configPath, readFileSync(configPath, "utf8").replace("workflow:\n  profile: standard", "workflow:\n  profile: standard\n  specification:\n    require_human_approval: true"));
    writeArtifact(projectRoot, "sdlc/specifications", "SPEC-0001.md", `---\nid: SPEC-0001\ntitle: Approved spec\nstatus: approved\ncreated_at: 2026-12-21\nupdated_at: 2026-12-21\nversion: 2\nchange_request: CR-0001\n---\n\nSpecification details.\n`);
    const result = runCli(projectRoot, ["status"]);
    assert.notEqual(result.status, 0);
    assert.match(result.output, /Workflow readiness: blocked/);
    assert.match(result.output, /requires an approved specification approval for SPEC-0001 version 2/);
  } finally {
    cleanup(projectRoot);
  }
});

test("catalog rebuild persists body cross-references from authoritative artifacts", () => {
  const projectRoot = createProject();
  try {
    writeValidConfig(projectRoot);
    writeChangeRequest(projectRoot);
    writeArtifact(projectRoot, "sdlc/specifications", "SPEC-0001.md", `---\nid: SPEC-0001\ntitle: Catalog source\nstatus: draft\ncreated_at: 2026-12-21\nupdated_at: 2026-12-21\nversion: 1\nchange_request: CR-0001\n---\n\nThis document references TASK-0001 in its body.\n`);
    const result = runCli(projectRoot, ["catalog", "rebuild"]);
    assert.equal(result.status, 0, result.output);
    const catalogPath = join(projectRoot, ".codesdlc/internal/artifact-catalog.yml");
    assert.ok(existsSync(catalogPath));
    const persisted = readFileSync(catalogPath, "utf8");
    assert.match(persisted, /id: SPEC-0001/);
    assert.match(persisted, /id: TASK-0001/);
    assert.match(persisted, /field: body/);
  } finally {
    cleanup(projectRoot);
  }
});

test("search and status summarize the shared artifact catalog", () => {
  const projectRoot = resolve(currentDir, "../examples/sample-project");
  const search = runCli(projectRoot, ["search", "CSV"]);
  assert.equal(search.status, 0, search.output);
  assert.match(search.output, /Search results \(\d+\)/);
  assert.match(search.output, /CDR-0001/);

  const status = runCli(projectRoot, ["status"]);
  assert.equal(status.status, 0, status.output);
  assert.match(status.output, /Artifact status \(12 total\)/);
  assert.match(status.output, /approved/);

  const filtered = runCli(projectRoot, ["status", "--type", "TASK"]);
  assert.equal(filtered.status, 0, filtered.output);
  assert.match(filtered.output, /Artifact status \(1 total\)/);
});

test("show displays an artifact and reports unknown IDs", () => {
  const projectRoot = resolve(currentDir, "../examples/sample-project");
  const shown = runCli(projectRoot, ["show", "CDR-0001"]);
  assert.equal(shown.status, 0, shown.output);
  assert.match(shown.output, /CDR-0001 — Export customer records as CSV/);
  assert.match(shown.output, /change_request: CR-0001/);

  const related = runCli(projectRoot, ["show", "CR-0001", "--related"]);
  assert.equal(related.status, 0, related.output);
  assert.match(related.output, /Relationships/);
  assert.match(related.output, /Incoming:/);
  assert.match(related.output, /CDR-0001/);

  const missing = runCli(projectRoot, ["show", "CDR-9999"]);
  assert.notEqual(missing.status, 0);
  assert.match(missing.output, /Artifact CDR-9999 was not found/);
});

test("reference sample project validates end to end", () => {
  const projectRoot = resolve(currentDir, "../examples/sample-project");
  const result = runCli(projectRoot, ["validate"]);

  assert.equal(result.status, 0, result.output);
  assert.match(result.output, /configuration is valid/i);
  assert.match(result.output, /artifacts checked: 12/i);
  assert.match(result.output, /codesdlc validation passed/i);
});

test("validate command accepts a valid configuration and initialized project", () => {
  const projectRoot = createProject();

  try {
    writeValidConfig(projectRoot);

    const result = runCli(projectRoot, ["validate"]);

    assert.equal(result.status, 0, result.output);
    assert.match(result.output, /configuration is valid/i);
    assert.match(result.output, /artifacts and registry indexes are valid/i);
    assert.match(result.output, /codesdlc validation passed/i);
  } finally {
    cleanup(projectRoot);
  }
});

test("validate command rejects an invalid configuration", () => {
  const projectRoot = createProject();

  try {
    writeValidConfig(projectRoot);

    writeFileSync(
      join(projectRoot, "sdlc/config/codesdlc.yml"),
      `version: 2
project:
  name: Test Project
  type: brownfield
`
    );

    const result = runCli(projectRoot, ["validate"]);

    assert.notEqual(result.status, 0);
    assert.match(result.output, /configuration validation/i);
    assert.match(result.output, /version|workflow|agents|artifacts/i);
    assert.match(result.output, /codesdlc validation failed/i);
  } finally {
    cleanup(projectRoot);
  }
});

test("validate command reports a missing configuration file", () => {
  const projectRoot = createProject();

  try {
    const result = runCli(projectRoot, ["validate"]);

    assert.notEqual(result.status, 0);
    assert.match(result.output, /configuration file not found/i);
    assert.match(result.output, /artifact validation/i);
    assert.match(result.output, /codesdlc validation failed/i);
  } finally {
    cleanup(projectRoot);
  }
});

test("validate command supports a custom configuration path", () => {
  const projectRoot = createProject();

  try {
    const customDirectory = join(projectRoot, "config");
    mkdirSync(customDirectory, { recursive: true });

    writeValidConfig(projectRoot);

    const defaultConfig = join(
      projectRoot,
      "sdlc/config/codesdlc.yml"
    );

    const customConfig = join(customDirectory, "custom.yml");

    writeFileSync(
      customConfig,
      readFileSync(defaultConfig, "utf8")
    );

    rmSync(defaultConfig);

    const result = runCli(projectRoot, [
      "validate",
      "--config",
      "config/custom.yml",
    ]);

    assert.equal(result.status, 0, result.output);
    assert.match(result.output, /configuration is valid/i);
    assert.match(result.output, /codesdlc validation passed/i);
  } finally {
    cleanup(projectRoot);
  }
});

test("validate-artifacts command accepts a valid initialized project", () => {
  const projectRoot = createProject();

  try {
    const result = runCli(projectRoot, ["validate-artifacts"]);

    assert.equal(result.status, 0, result.output);
    assert.match(result.output, /all artifacts are valid/i);
  } finally {
    cleanup(projectRoot);
  }
});

test("validate-artifacts command rejects missing registry indexes", () => {
  const projectRoot = createProject();

  try {
    rmSync(
      join(projectRoot, "sdlc/registry/change-requests/index.yml")
    );

    const result = runCli(projectRoot, ["validate-artifacts"]);

    assert.notEqual(result.status, 0);
    assert.match(result.output, /registry index is missing/i);
    assert.match(result.output, /artifact validation failed/i);
  } finally {
    cleanup(projectRoot);
  }
});

