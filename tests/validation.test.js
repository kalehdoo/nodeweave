import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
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

const currentDir = fileURLToPath(new URL(".", import.meta.url));
const cliPath = resolve(currentDir, "../dist/cli.js");

function createProject() {
  const projectRoot = mkdtempSync(join(tmpdir(), "nodeweave-test-"));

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
    join(configDirectory, "nodeweave.yml"),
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
  source: nodeweave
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

  const content = `---
id: ${id}
title: Customer export specification
status: ${status}
created_at: 2026-12-21
updated_at: 2026-12-21
version: ${version}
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


test("validate command accepts a valid configuration and initialized project", () => {
  const projectRoot = createProject();

  try {
    writeValidConfig(projectRoot);

    const result = runCli(projectRoot, ["validate"]);

    assert.equal(result.status, 0, result.output);
    assert.match(result.output, /configuration is valid/i);
    assert.match(result.output, /artifacts and registry indexes are valid/i);
    assert.match(result.output, /nodeweave validation passed/i);
  } finally {
    cleanup(projectRoot);
  }
});

test("validate command rejects an invalid configuration", () => {
  const projectRoot = createProject();

  try {
    writeValidConfig(projectRoot);

    writeFileSync(
      join(projectRoot, "sdlc/config/nodeweave.yml"),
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
    assert.match(result.output, /nodeweave validation failed/i);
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
    assert.match(result.output, /nodeweave validation failed/i);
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
      "sdlc/config/nodeweave.yml"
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
    assert.match(result.output, /nodeweave validation passed/i);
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

