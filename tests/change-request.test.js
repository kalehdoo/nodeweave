import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import test from "node:test";

const currentDir = fileURLToPath(new URL(".", import.meta.url));
const repositoryRoot = resolve(currentDir, "..");
const cliPath = resolve(repositoryRoot, "dist/cli.js");

function createProject() {
  const projectRoot = mkdtempSync(
    join(tmpdir(), "nodeweave-change-request-")
  );
  const registryDirectory = join(
    projectRoot,
    "sdlc/registry/change-requests"
  );

  mkdirSync(registryDirectory, { recursive: true });
  mkdirSync(join(projectRoot, "sdlc/config"), { recursive: true });
  mkdirSync(
    join(projectRoot, "sdlc/templates/artifacts"),
    { recursive: true }
  );

  writeFileSync(
    join(projectRoot, "sdlc/config/nodeweave.yml"),
    `version: 1
artifacts:
  root: sdlc
  directories:
    change_requests: registry/change-requests
numbering:
  change_request: CR
`
  );
  writeFileSync(
    join(projectRoot, "sdlc/templates/artifacts/change-request.md"),
    readFileSync(join(repositoryRoot, "templates/change-request.md"), "utf8")
  );
  writeFileSync(
    join(registryDirectory, "index.yml"),
    "version: 1\nyears: []\n"
  );

  return projectRoot;
}

function promptInput(options = {}) {
  const {
    title = "Add a customer export",
    requestedBy = "Project owner",
    priority = "",
    type = "",
    originalRequest = ["Export customer data", "as a CSV file."],
    background = [],
    expectedOutcome = [],
    businessImpact = [],
    inScope = [],
    outOfScope = [],
    constraints = [],
    relatedDocuments = "",
    relatedIssues = "",
    relatedDecisions = "",
    openQuestions = [],
    confirmation = "yes"
  } = options;

  return [
    title,
    requestedBy,
    priority,
    type,
    ...originalRequest,
    "",
    ...background,
    "",
    ...expectedOutcome,
    "",
    ...businessImpact,
    "",
    ...inScope,
    "",
    ...outOfScope,
    "",
    ...constraints,
    "",
    relatedDocuments,
    relatedIssues,
    relatedDecisions,
    ...openQuestions,
    "",
    confirmation,
    ""
  ].join("\n");
}

function runCreate(projectRoot, input = promptInput()) {
  const result = spawnSync(
    process.execPath,
    [cliPath, "create-change-request", "--directory", projectRoot],
    {
      cwd: projectRoot,
      encoding: "utf8",
      input
    }
  );

  return {
    ...result,
    output: `${result.stdout ?? ""}\n${result.stderr ?? ""}`
  };
}

function cleanup(projectRoot) {
  rmSync(projectRoot, { recursive: true, force: true });
}

function writeExistingRequest(projectRoot, year, id, filename) {
  const yearDirectory = join(
    projectRoot,
    "sdlc/registry/change-requests",
    String(year)
  );
  mkdirSync(yearDirectory, { recursive: true });
  writeFileSync(
    join(yearDirectory, filename),
    `---
id: ${id}
title: Existing request
status: open
created_at: ${year}-01-01
updated_at: ${year}-01-01
version: 1
---

Existing content.
`
  );
}

test("creates a templated request and updates both yearly indexes", () => {
  const projectRoot = createProject();

  try {
    const previousYear = new Date().getFullYear() - 1;
    const currentYear = new Date().getFullYear();
    const registryDirectory = join(
      projectRoot,
      "sdlc/registry/change-requests"
    );
    const oldFilename = "CR-0012-previous-request.md";
    const oldYearIndex = join(
      registryDirectory,
      String(previousYear),
      "index.yml"
    );

    writeExistingRequest(projectRoot, previousYear, "CR-0012", oldFilename);
    writeFileSync(
      oldYearIndex,
      `version: 1
year: ${previousYear}
items:
  - id: CR-0012
    file: ${oldFilename}
    status: open
`
    );
    writeFileSync(
      join(registryDirectory, "index.yml"),
      `version: 1
years:
  - year: ${previousYear}
    path: ${previousYear}/index.yml
`
    );

    const result = runCreate(
      projectRoot,
      promptInput({
        title: "Add Café Export API",
        requestedBy: "Morgan",
        priority: "high",
        type: "enhancement",
        originalRequest: ["Add a stable export endpoint."],
        background: ["Customers currently export records manually."],
        expectedOutcome: ["Export data through a documented API."],
        businessImpact: ["Reduce manual work."],
        inScope: ["CSV endpoint", "Pagination"],
        outOfScope: ["UI redesign"],
        constraints: ["Preserve existing authentication."],
        relatedDocuments: "docs/export.md",
        relatedIssues: "#12",
        relatedDecisions: "PDR-0003",
        openQuestions: ["Should the endpoint support JSON?"]
      })
    );

    assert.equal(result.status, 0, result.output);
    assert.match(result.output, /Created CR-0013/);

    const filename = "CR-0013-add-cafe-export-api.md";
    const requestPath = join(
      registryDirectory,
      String(currentYear),
      filename
    );
    const request = readFileSync(requestPath, "utf8");
    const frontmatter = request.match(
      /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/
    );
    assert.ok(frontmatter);
    const metadata = parse(frontmatter[1]);

    assert.equal(metadata.id, "CR-0013");
    assert.equal(metadata.title, "Add Café Export API");
    assert.equal(metadata.status, "open");
    assert.equal(metadata.version, 1);
    assert.equal(metadata.requested_by, "Morgan");
    assert.equal(metadata.priority, "high");
    assert.equal(metadata.type, "enhancement");
    assert.equal(metadata.created_at, metadata.updated_at);
    assert.match(request, /Add a stable export endpoint\./);
    assert.match(request, /Customers currently export records manually\./);
    assert.match(request, /CSV endpoint/);
    assert.match(request, /UI redesign/);
    assert.match(request, /docs\/export\.md/);
    assert.match(request, /Should the endpoint support JSON\?/);
    assert.doesNotMatch(request, /\{\{[a-z_]+\}\}/);

    const rootIndex = parse(
      readFileSync(join(registryDirectory, "index.yml"), "utf8")
    );
    const yearIndex = parse(
      readFileSync(
        join(registryDirectory, String(currentYear), "index.yml"),
        "utf8"
      )
    );

    assert.deepEqual(
      rootIndex.years.map((entry) => entry.year),
      [previousYear, currentYear]
    );
    assert.deepEqual(yearIndex.items, [
      {
        id: "CR-0013",
        file: filename,
        status: "open"
      }
    ]);
  } finally {
    cleanup(projectRoot);
  }
});

test("allocates sequential IDs and never overwrites an existing request file", () => {
  const projectRoot = createProject();

  try {
    const first = runCreate(projectRoot);
    assert.equal(first.status, 0, first.output);
    assert.match(first.output, /Created CR-0001/);

    const currentYear = new Date().getFullYear();
    const registryDirectory = join(
      projectRoot,
      "sdlc/registry/change-requests"
    );
    const protectedPath = join(
      registryDirectory,
      String(currentYear),
      "CR-0002-add-a-customer-export.md"
    );

    writeFileSync(protectedPath, "Keep this file unchanged.\n");

    const second = runCreate(projectRoot);

    assert.equal(second.status, 0, second.output);
    assert.match(second.output, /Created CR-0003/);
    assert.equal(
      readFileSync(protectedPath, "utf8"),
      "Keep this file unchanged.\n"
    );
    assert.equal(
      existsSync(
        join(
          registryDirectory,
          String(currentYear),
          "CR-0003-add-a-customer-export.md"
        )
      ),
      true
    );
  } finally {
    cleanup(projectRoot);
  }
});

test("rejects duplicate IDs already present in artifact files", () => {
  const projectRoot = createProject();

  try {
    const year = new Date().getFullYear() - 1;

    writeExistingRequest(projectRoot, year, "CR-0001", "CR-0001-first.md");
    writeExistingRequest(projectRoot, year, "CR-0001", "CR-0001-second.md");

    const result = runCreate(projectRoot);

    assert.notEqual(result.status, 0);
    assert.match(result.output, /Duplicate change-request ID CR-0001/);
  } finally {
    cleanup(projectRoot);
  }
});

test("refuses a concurrent creation lock without writing a request", () => {
  const projectRoot = createProject();

  try {
    const registryDirectory = join(
      projectRoot,
      "sdlc/registry/change-requests"
    );
    const lockDirectory = join(
      registryDirectory,
      ".create-change-request.lock"
    );

    mkdirSync(lockDirectory);

    const result = runCreate(projectRoot);

    assert.notEqual(result.status, 0);
    assert.match(result.output, /Another change request is being created/);
    assert.equal(
      readFileSync(join(registryDirectory, "index.yml"), "utf8"),
      "version: 1\nyears: []\n"
    );
    assert.equal(
      existsSync(
        join(registryDirectory, String(new Date().getFullYear()))
      ),
      false
    );
  } finally {
    cleanup(projectRoot);
  }
});
