import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const testDirectory = fileURLToPath(new URL(".", import.meta.url));
const skillsDirectory = resolve(testDirectory, "../skills");
const inputSection = /^## (?:Required context|Required inputs|Review inputs|Required evidence)$/m;
const outputSection = /^## (?:Expected output|Expected [\w ]+ content|Review record|Completion handoff|Final handoff|Report contents)$/m;
const constraintSection = /^## (?:Governance|Scope control|Safety and project integrity|Evidence and accuracy rules|Review outcomes)$/m;

test("canonical skills declare a complete, explicit activity contract", () => {
  const skillNames = readdirSync(skillsDirectory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => readdirSync(join(skillsDirectory, name)).includes("SKILL.md"));
  assert.ok(skillNames.length > 0);

  for (const skillName of skillNames) {
    const content = readFileSync(join(skillsDirectory, skillName, "SKILL.md"), "utf8");
    const frontmatter = content.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/);
    assert.ok(frontmatter, `${skillName} has YAML frontmatter`);
    assert.match(frontmatter[1], /^name:\s*\S+/m, `${skillName} has a name`);
    assert.match(frontmatter[1], /^description:\s*\S+/m, `${skillName} has a description/use condition`);
    assert.match(content, /^## Purpose$/m, `${skillName} has a purpose`);
    assert.match(content, /^## When to use$/m, `${skillName} has activation conditions`);
    assert.match(content, /^## When not to use$/m, `${skillName} has exclusion conditions`);
    assert.match(content, inputSection, `${skillName} declares required inputs`);
    assert.match(content, outputSection, `${skillName} declares outputs`);
    assert.match(content, constraintSection, `${skillName} declares governance or safety constraints`);
  }
});
