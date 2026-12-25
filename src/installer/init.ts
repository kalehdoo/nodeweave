import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  statSync,
  readFileSync,
  renameSync,
  writeFileSync
} from "node:fs";
import { createHash } from "node:crypto";
import { basename, dirname, join, relative } from "node:path";
import { parse, stringify } from "yaml";
import { findProjectConfigPath, readProjectConfig, resolveArtifactDirectoryPath, resolveProjectRelativePath, resolveSelectedProjectPath } from "../core/config.js";
import { getFrameworkRoot } from "../utils/paths.js";
import { AGENT_ADAPTERS } from "./adapters.js";
import {
  createYearRegistry,
  isRootRegistry,
  registerYear,
  writeRegistryFile,
  type RootRegistry,
  type YearRegistry
} from "../core/registry.js";

export interface InitOptions {
  template: "greenfield" | "brownfield";
  agents: string[];
  projectFileMappings?: {
    projectFiles?: Record<string, string>;
    agentInstructions?: Record<string, string>;
  };
}

export interface InitResult {
  created: string[];
  updated: string[];
  skipped: string[];
  conflicts: string[];
}


const SDLC_DIRECTORIES = [
  "sdlc/config",
  "sdlc/templates/artifacts",
  ".codesdlc/skills",
  ".codesdlc/internal",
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



type ManagedFiles = Record<string, string>;

function fileHash(content: Buffer | string): string {
  return createHash("sha256").update(content).digest("hex");
}

function copyManagedFile(
  source: string,
  destination: string,
  projectDirectory: string,
  previous: ManagedFiles,
  next: ManagedFiles,
  result: InitResult
): void {
  if (!existsSync(source)) return;
  const sourceContent = readFileSync(source);
  const sourceHash = fileHash(sourceContent);
  const relativeDestination = relative(projectDirectory, destination);

  if (!existsSync(destination)) {
    mkdirSync(dirname(destination), { recursive: true });
    writeFileSync(destination, sourceContent, { flag: "wx" });
    next[relativeDestination] = sourceHash;
    result.created.push(destination);
    return;
  }

  const destinationContent = readFileSync(destination);
  const destinationHash = fileHash(destinationContent);
  const previousHash = previous[relativeDestination];
  if (!previousHash && destinationHash === sourceHash) {
    next[relativeDestination] = sourceHash;
    return;
  }
  if (previousHash && destinationHash === previousHash) {
    next[relativeDestination] = sourceHash;
    if (destinationHash !== sourceHash) {
      writeFileSync(destination, sourceContent);
      result.updated.push(destination);
    }
    return;
  }

  next[relativeDestination] = previousHash ?? destinationHash;
  result.skipped.push(destination);
  result.conflicts.push(destination);
}

function copyManagedDirectory(
  source: string,
  destination: string,
  projectDirectory: string,
  previous: ManagedFiles,
  next: ManagedFiles,
  result: InitResult
): void {
  if (!existsSync(source)) return;
  mkdirSync(destination, { recursive: true });
  for (const entry of readdirSync(source)) {
    const sourceEntry = join(source, entry);
    const destinationEntry = join(destination, entry);
    if (statSync(sourceEntry).isDirectory()) {
      copyManagedDirectory(sourceEntry, destinationEntry, projectDirectory, previous, next, result);
    } else {
      copyManagedFile(sourceEntry, destinationEntry, projectDirectory, previous, next, result);
    }
  }
}

function configureProject(
  configPath: string,
  projectDirectory: string,
  template: InitOptions["template"],
  mappings?: InitOptions["projectFileMappings"]
): void {
  const content = readFileSync(configPath, "utf8");
  const config = parse(content) as Record<string, any>;

  config.project ??= {};
  config.project.name = basename(projectDirectory);
  config.project.type = template;

  if (mappings) {
    config.project_files ??= {};
    for (const [key, path] of Object.entries(mappings.projectFiles ?? {})) {
      config.project_files[key] = relative(projectDirectory, resolveProjectRelativePath(projectDirectory, path));
    }
    if (Object.keys(mappings.agentInstructions ?? {}).length > 0) {
      config.project_files.agent_instructions ??= {};
      for (const [agent, path] of Object.entries(mappings.agentInstructions ?? {})) {
        config.project_files.agent_instructions[agent] = relative(projectDirectory, resolveProjectRelativePath(projectDirectory, path));
      }
    }
  }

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

    if (!isRootRegistry(parsed)) {
      return null;
    }

    return parsed as RootRegistry;
  } catch {
    return null;
  }
}

function initializeCurrentYearRegistry(
  registryDirectory: string,
  result: InitResult
): void {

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
  mkdirSync(yearDirectory, { recursive: true });

  if (!existsSync(yearIndexPath)) {
    const yearRegistry: YearRegistry = createYearRegistry(year);

    writeRegistryFile(yearIndexPath, yearRegistry);

    result.created.push(yearIndexPath);
  }

  const alreadyRegistered = rootRegistry.years.some(
    (entry) => entry.year === year
  );

  if (!alreadyRegistered) {
    registerYear(rootRegistry, year);
    writeRegistryFile(rootIndexPath, rootRegistry);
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
    updated: [],
    skipped: [],
    conflicts: []
  };
  const manifestPath = join(projectDirectory, ".codesdlc/internal/install-manifest.json");
  let previousManaged: ManagedFiles = {};
  if (existsSync(manifestPath)) {
    try {
      const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as { version?: unknown; files?: unknown };
      if (manifest.version !== 1 || !manifest.files || typeof manifest.files !== "object" || Array.isArray(manifest.files)) {
        throw new Error("install manifest has an unsupported shape");
      }
      previousManaged = manifest.files as ManagedFiles;
    } catch (error) {
      throw new Error(`Unable to read codesdlc install manifest ${manifestPath}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  const nextManaged: ManagedFiles = { ...previousManaged };

  const existingConfigPath = findProjectConfigPath(projectDirectory);
  const canonicalConfigPath = join(projectDirectory, "sdlc/config/codesdlc.yml");
  const safeExistingConfigPath = resolveSelectedProjectPath(projectDirectory, existingConfigPath);
  const legacyConfigIsActive = existsSync(safeExistingConfigPath) && safeExistingConfigPath !== canonicalConfigPath;
  const existingConfig = existsSync(safeExistingConfigPath)
    ? readProjectConfig(safeExistingConfigPath)
    : undefined;
  const configRecord = existingConfig && typeof existingConfig === "object" && !Array.isArray(existingConfig)
    ? existingConfig as Record<string, any>
    : undefined;
  const artifacts = configRecord?.artifacts;
  const artifactRoot = typeof artifacts?.root === "string" ? artifacts.root : "sdlc";
  const configuredDirectories = artifacts?.directories ?? {};
  const artifactLocations: Record<string, string> = {};
  const directoryKeys: Record<string, string> = {
    change_requests: "registry/change-requests",
    agent_backlog: "registry/agent-backlog",
    change_decisions: "decisions",
    specifications: "specifications",
    plans: "plans",
    tasks: "tasks",
    test_plans: "test-plans",
    reviews: "reviews",
    approvals: "approvals",
    reports: "reports"
  };
  for (const [key, defaultPath] of Object.entries(directoryKeys)) {
    const configuredPath = configuredDirectories[key] ?? defaultPath;
    artifactLocations[key] = artifacts
      ? resolveArtifactDirectoryPath(projectDirectory, artifactRoot, configuredPath)
      : join(projectDirectory, "sdlc", defaultPath);
  }

  for (const directory of SDLC_DIRECTORIES) {
    mkdirSync(join(projectDirectory, directory), { recursive: true });
  }
  for (const directory of Object.values(artifactLocations)) {
    mkdirSync(directory, { recursive: true });
  }

  const templateFiles: Array<[string, string]> = [
    ["PROJECT_RULES.md", "PROJECT_RULES.md"],
    ["sdlc-agent-rules.md", "sdlc/AGENT_RULES.md"],
    ["codesdlc.yml", "sdlc/config/codesdlc.yml"],
    [
      "change-request-index.yml",
      relative(projectDirectory, join(artifactLocations.change_requests, "index.yml"))
    ],
    [
      "agent-backlog-index.yml",
      relative(projectDirectory, join(artifactLocations.agent_backlog, "index.yml"))
    ],
    [
      "change-request.md",
      "sdlc/templates/artifacts/change-request.md"
    ],
    [
      "change-decision-record.md",
      "sdlc/templates/artifacts/change-decision-record.md"
    ],
    [
      "project-decision-record.md",
      "sdlc/templates/artifacts/project-decision-record.md"
    ],
    ["agent-backlog-item.md", "sdlc/templates/artifacts/agent-backlog-item.md"],
    ["specification.md", "sdlc/templates/artifacts/specification.md"],
    ["implementation-plan.md", "sdlc/templates/artifacts/implementation-plan.md"],
    ["task.md", "sdlc/templates/artifacts/task.md"],
    ["test-plan.md", "sdlc/templates/artifacts/test-plan.md"],
    ["review.md", "sdlc/templates/artifacts/review.md"],
    ["approval.md", "sdlc/templates/artifacts/approval.md"],
    ["implementation-report.md", "sdlc/templates/artifacts/implementation-report.md"]
  ];


  for (const [sourceName, destinationName] of templateFiles) {
    if (sourceName === "codesdlc.yml" && legacyConfigIsActive) continue;
    copyFileSafely(
      join(templates, sourceName),
      join(projectDirectory, destinationName),
      result
    );
  }
  for (const agent of options.agents) {
    const adapter = AGENT_ADAPTERS[agent as keyof typeof AGENT_ADAPTERS];
    if (!adapter) continue;
    copyManagedFile(
      join(templates, adapter.instructionTemplate),
      join(projectDirectory, adapter.instructionPath),
      projectDirectory,
      previousManaged,
      nextManaged,
      result
    );
  }

  const configPath = join(
    projectDirectory,
    "sdlc/config/codesdlc.yml"
  );

  if (result.created.includes(configPath)) {
    configureProject(
      configPath,
      projectDirectory,
      options.template,
      options.projectFileMappings
    );
  }

  initializeCurrentYearRegistry(artifactLocations.change_requests, result);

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

    copyManagedDirectory(
      source,
      join(projectDirectory, ".codesdlc", "skills", skill),
      projectDirectory,
      previousManaged,
      nextManaged,
      result
    );

    for (const agent of options.agents) {
      const adapter = AGENT_ADAPTERS[agent as keyof typeof AGENT_ADAPTERS];
      if (!adapter) continue;
      copyManagedDirectory(
        source,
        join(projectDirectory, adapter.skillsDirectory, skill),
        projectDirectory,
        previousManaged,
        nextManaged,
        result
      );
    }
  }

  mkdirSync(dirname(manifestPath), { recursive: true });
  const temporaryManifestPath = `${manifestPath}.tmp`;
  writeFileSync(temporaryManifestPath, `${JSON.stringify({ version: 1, files: nextManaged }, null, 2)}\n`);
  renameSync(temporaryManifestPath, manifestPath);
  return result;
}
