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
  projectFiles: Record<string, string>;
  agentInstructions: Record<string, string>;
  documentationPaths: string[];
}

export function detectProject(directory: string): ProjectDetection {
  const entries = readdirSync(directory);

  const markers = PROJECT_MARKERS.filter((marker) =>
    existsSync(join(directory, marker))
  );

  const meaningfulEntries = entries.filter(
    (entry) => entry !== ".DS_Store"
  );
  const projectFileCandidates: Record<string, string[]> = {
    readme: ["README.md", "README"],
    contributing: ["CONTRIBUTING.md", "CONTRIBUTING"],
    changelog: ["CHANGELOG.md", "CHANGELOG"],
    license: ["LICENSE", "LICENSE.md"],
    project_rules: ["PROJECT_RULES.md"]
  };
  const projectFiles: Record<string, string> = {};
  for (const [key, candidates] of Object.entries(projectFileCandidates)) {
    const match = candidates.find((candidate) => existsSync(join(directory, candidate)));
    if (match) projectFiles[key] = match;
  }
  const agentInstructions: Record<string, string> = {};
  if (existsSync(join(directory, "AGENTS.md"))) agentInstructions.codex = "AGENTS.md";
  if (existsSync(join(directory, "CLAUDE.md"))) agentInstructions.claude = "CLAUDE.md";
  const documentationCandidates = [
    "docs",
    "docs/product",
    "docs/design",
    "docs/architecture",
    "docs/decisions",
    "docs/development"
  ];
  const documentationPaths = documentationCandidates.filter((path) => existsSync(join(directory, path)));

  return {
    type: markers.length > 0 || meaningfulEntries.length > 0 ? "brownfield" : "greenfield",
    markers,
    isEmpty: meaningfulEntries.length === 0,
    projectFiles,
    agentInstructions,
    documentationPaths
  };
}