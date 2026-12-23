import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  statSync,
  readFileSync,
  writeFileSync
} from "node:fs";
import { basename, dirname, join } from "node:path";
import { parse, stringify } from "yaml";
import { getFrameworkRoot } from "../utils/paths.js";

export interface InitOptions {
  template: "greenfield" | "brownfield";
  agents: string[];
}

export interface InitResult {
  created: string[];
  skipped: string[];
}

interface YearEntry {
  year: number;
  path: string;
}

interface YearRegistry {
  version: number;
  year: number;
  items: Array<Record<string, unknown>>;
}

interface RootRegistry {
  version: number;
  years: YearEntry[];
}

const SDLC_DIRECTORIES = [
  "sdlc/registry/change-requests",
  "sdlc/registry/agent-backlog",
  "sdlc/specifications",
  "sdlc/plans",
  "sdlc/tasks",
  "sdlc/test-plans",
  "sdlc/reviews",
  "sdlc/approvals",
  "sdlc/reports",
  "sdlc/config",
  "sdlc/templates/artifacts",
  ".nodeweave/skills",
  ".nodeweave/internal",
  "docs/product",
  "docs/design",
  "docs/architecture",
  "docs/decisions",
  "docs/development"
];

function copyFileSafely(
  source: string,
  destination: string,
  result: InitResult
): void {
  if (!existsSync(source)) {
    return;
  }

  if (existsSync(destination)) {
    result.skipped.push(destination);
    return;
  }

  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(source, destination);
  result.created.push(destination);
}



function copyDirectorySafely(
  source: string,
  destination: string,
  result: InitResult
): void {
  if (!existsSync(source)) {
    return;
  }

  if (!existsSync(destination)) {
    mkdirSync(dirname(destination), { recursive: true });
    cpSync(source, destination, {
      recursive: true,
      errorOnExist: true
    });
    result.created.push(destination);
    return;
  }

  for (const entry of readdirSync(source)) {
    const sourceEntry = join(source, entry);
    const destinationEntry = join(destination, entry);

    if (statSync(sourceEntry).isDirectory()) {
      copyDirectorySafely(sourceEntry, destinationEntry, result);
    } else {
      copyFileSafely(sourceEntry, destinationEntry, result);
    }
  }
}

function configureProject(
  configPath: string,
  projectDirectory: string,
  template: InitOptions["template"]
): void {
  const content = readFileSync(configPath, "utf8");
  const config = parse(content) as Record<string, any>;

  config.project ??= {};
  config.project.name = basename(projectDirectory);
  config.project.type = template;

  writeFileSync(configPath, stringify(config), "utf8");
}


function readRootRegistry(
  indexPath: string
): RootRegistry | null {
  if (!existsSync(indexPath)) {
    return null;
  }

  try {
    const parsed = parse(readFileSync(indexPath, "utf8"));

    if (
      !parsed ||
      typeof parsed !== "object" ||
      Array.isArray(parsed) ||
      parsed.version !== 1 ||
      !Array.isArray(parsed.years)
    ) {
      return null;
    }

    return parsed as RootRegistry;
  } catch {
    return null;
  }
}

function initializeCurrentYearRegistry(
  projectDirectory: string,
  result: InitResult
): void {
  const registryDirectory = join(
    projectDirectory,
    "sdlc/registry/change-requests"
  );

  const rootIndexPath = join(registryDirectory, "index.yml");
  const rootRegistry = readRootRegistry(rootIndexPath);

  // An existing flat registry is a legacy registry.
  // Do not rewrite it or attempt an implicit migration.
  if (!rootRegistry) {
    return;
  }

  const year = new Date().getFullYear();
  const yearDirectory = join(registryDirectory, String(year));
  const yearIndexPath = join(yearDirectory, "index.yml");
  const relativeYearIndexPath = `${year}/index.yml`;

  mkdirSync(yearDirectory, { recursive: true });

  if (!existsSync(yearIndexPath)) {
    const yearRegistry: YearRegistry = {
      version: 1,
      year,
      items: []
    };

    writeFileSync(
      yearIndexPath,
      stringify(yearRegistry),
      "utf8"
    );

    result.created.push(yearIndexPath);
  }

  const alreadyRegistered = rootRegistry.years.some(
    (entry) =>
      entry &&
      entry.year === year &&
      entry.path === relativeYearIndexPath
  );

  if (!alreadyRegistered) {
    rootRegistry.years.push({
      year,
      path: relativeYearIndexPath
    });

    rootRegistry.years.sort((a, b) => a.year - b.year);

    writeFileSync(
      rootIndexPath,
      stringify(rootRegistry),
      "utf8"
    );
  }
}

export function initializeProject(
  projectDirectory: string,
  options: InitOptions
): InitResult {
  const frameworkRoot = getFrameworkRoot();
  const templates = join(frameworkRoot, "templates");
  const skills = join(frameworkRoot, "skills");

  const result: InitResult = {
    created: [],
    skipped: []
  };

  for (const directory of SDLC_DIRECTORIES) {
    mkdirSync(join(projectDirectory, directory), {
      recursive: true
    });
  }

  const templateFiles: Array<[string, string]> = [
    ["PROJECT_RULES.md", "PROJECT_RULES.md"],
    ["sdlc-agent-rules.md", "sdlc/AGENT_RULES.md"],
    ["nodeweave.yml", "sdlc/config/nodeweave.yml"],
    [
      "change-request-index.yml",
      "sdlc/registry/change-requests/index.yml"
    ],
    [
      "agent-backlog-index.yml",
      "sdlc/registry/agent-backlog/index.yml"
    ],
    [
      "change-request.md",
      "sdlc/templates/artifacts/change-request.md"
    ]
  ];

  if (options.agents.includes("codex")) {
    templateFiles.push(["AGENTS.md", "AGENTS.md"]);
  }

  if (options.agents.includes("claude")) {
    templateFiles.push(["CLAUDE.md", "CLAUDE.md"]);
  }

  for (const [sourceName, destinationName] of templateFiles) {
    copyFileSafely(
      join(templates, sourceName),
      join(projectDirectory, destinationName),
      result
    );
  }

  const configPath = join(
    projectDirectory,
    "sdlc/config/nodeweave.yml"
  );

  if (result.created.includes(configPath)) {
    configureProject(
      configPath,
      projectDirectory,
      options.template
    );
  }

  initializeCurrentYearRegistry(projectDirectory, result);

  const skillDirectories = [
    "change-discovery",
    "request-review",
    "specification",
    "spec-review",
    "implementation-planning",
    "ticket-generation",
    "test-planning",
    "implementation",
    "code-review",
    "implementation-report"
  ];

  for (const skill of skillDirectories) {
    const source = join(skills, skill);

    copyDirectorySafely(
      source,
      join(projectDirectory, ".nodeweave", "skills", skill),
      result
    );

    if (options.agents.includes("codex")) {
      copyDirectorySafely(
        source,
        join(projectDirectory, ".agents", "skills", skill),
        result
      );
    }

    if (options.agents.includes("claude")) {
      copyDirectorySafely(
        source,
        join(projectDirectory, ".claude", "skills", skill),
        result
      );
    }
  }

  return result;
}