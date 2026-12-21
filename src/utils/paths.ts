import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export function getFrameworkRoot(): string {
  let current = dirname(fileURLToPath(import.meta.url));

  while (true) {
    if (existsSync(join(current, "package.json")) &&
        existsSync(join(current, "templates")) &&
        existsSync(join(current, "skills"))) {
      return current;
    }

    const parent = resolve(current, "..");

    if (parent === current) {
      throw new Error("Could not locate the NodeWeave package directory.");
    }

    current = parent;
  }
}
