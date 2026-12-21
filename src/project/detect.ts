import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

export type ProjectType = "greenfield" | "brownfield";

const PROJECT_MARKERS = [
  "package.json",
  "pyproject.toml",
  "requirements.txt",
  "Cargo.toml",
  "go.mod",
  "pom.xml",
  "build.gradle",
  "composer.json",
  "Gemfile",
  "Makefile",
  ".git",
  "src",
  "app",
  "lib"
];

export interface ProjectDetection {
  type: ProjectType;
  markers: string[];
  isEmpty: boolean;
}

export function detectProject(directory: string): ProjectDetection {
  const entries = readdirSync(directory);

  const markers = PROJECT_MARKERS.filter((marker) =>
    existsSync(join(directory, marker))
  );

  const meaningfulEntries = entries.filter(
    (entry) => entry !== ".DS_Store"
  );

  return {
    type: markers.length > 0 ? "brownfield" : "greenfield",
    markers,
    isEmpty: meaningfulEntries.length === 0
  };
}