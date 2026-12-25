import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { validateProjectConfigPaths } from "../dist/core/config.js";
import { validateArtifacts } from "../dist/validation/artifacts.js";

function withProject(run) {
  const project = mkdtempSync(join(tmpdir(), "codesdlc-path-test-"));
  try {
    run(project);
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
}

const config = (path) => ({ project_files: { product: path } });

test("accepts safe project-relative config paths", () => {
  withProject((project) => {
    mkdirSync(join(project, "docs"));
    assert.deepEqual(validateProjectConfigPaths(project, config("docs/product.md")), []);
  });
});

test("rejects absolute and traversal paths in config", () => {
  withProject((project) => {
    const absoluteIssues = validateProjectConfigPaths(project, config(join(project, "outside.md")));
    const traversalIssues = validateProjectConfigPaths(project, config("../outside.md"));
    assert.equal(absoluteIssues.length, 1);
    assert.match(absoluteIssues[0].message, /absolute paths are not allowed/);
    assert.equal(traversalIssues.length, 1);
    assert.match(traversalIssues[0].message, /escapes its allowed project directory/);
  });
});

test("artifact validation uses configured artifact directories", () => {
  withProject((project) => {
    const result = validateArtifacts(project, {
      artifacts: {
        root: "custom-artifacts",
        directories: { change_requests: "requests" }
      }
    });
    assert.ok(result.issues.some((issue) => issue.file === "custom-artifacts/requests/index.yml"));
    assert.ok(!result.issues.some((issue) => issue.file === "sdlc/registry/change-requests/index.yml"));
  });
});

test("rejects paths that escape through a symlink", () => {
  withProject((project) => {
    const outside = mkdtempSync(join(tmpdir(), "codesdlc-outside-"));
    try {
      symlinkSync(outside, join(project, "linked"), "dir");
      const issues = validateProjectConfigPaths(project, config("linked/product.md"));
      assert.equal(issues.length, 1);
      assert.match(issues[0].message, /including through a symlink/);
    } finally {
      rmSync(outside, { recursive: true, force: true });
    }
  });
});
