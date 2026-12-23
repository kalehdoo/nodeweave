import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmdirSync,
  unlinkSync,
  writeFileSync
} from "node:fs";
import { randomUUID } from "node:crypto";
import { isAbsolute, join, relative, resolve } from "node:path";
import { parse, stringify } from "yaml";
import { getFrameworkRoot } from "../utils/paths.js";

export interface ChangeRequestInput {
  title: string;
  requestedBy: string;
  priority: string;
  type: string;
  originalRequest: string;
  background: string;
  expectedOutcome: string;
  businessImpact: string;
  inScope: string;
  outOfScope: string;
  constraints: string;
  relatedDocuments: string;
  relatedIssues: string;
  relatedDecisions: string;
  openQuestions: string;
}

export interface CreatedChangeRequest {
  id: string;
  filePath: string;
}

interface YearEntry {
  year: number;
  path: string;
}

interface YearRegistry {
  version: 1;
  year: number;
  items: unknown[];
}

interface RootRegistry {
  version: 1;
  years: YearEntry[];
}

interface ProjectConfig {
  artifacts?: {
    root?: unknown;
    directories?: {
      change_requests?: unknown;
    };
  };
  numbering?: {
    change_request?: unknown;
  };
}

const TEMPLATE_PLACEHOLDERS = [
  "{{title}}",
  "{{created_at}}",
  "{{requested_by}}",
  "{{original_request}}",
  "{{background}}",
  "{{expected_outcome}}",
  "{{business_impact}}",
  "{{in_scope}}",
  "{{out_of_scope}}",
  "{{constraints}}",
  "{{related_documents}}",
  "{{related_issues}}",
  "{{related_decisions}}",
  "{{open_questions}}"
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function getRegistryConfig(projectDirectory: string): {
  directory: string;
  prefix: string;
} {
  const configPath = join(
    projectDirectory,
    "sdlc/config/nodeweave.yml"
  );

  if (!existsSync(configPath)) {
    return {
      directory: join(projectDirectory, "sdlc/registry/change-requests"),
      prefix: "CR"
    };
  }

  let parsed: unknown;

  try {
    parsed = parse(readFileSync(configPath, "utf8"));
  } catch (error) {
    throw new Error(
      `Unable to read NodeWeave configuration at ${configPath}: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }

  if (!isRecord(parsed)) {
    throw new Error("NodeWeave configuration must be a YAML object.");
  }

  const config = parsed as ProjectConfig;
  const artifactRoot = config.artifacts?.root;
  const configuredDirectory =
    config.artifacts?.directories?.change_requests;

  if (
    typeof artifactRoot !== "string" ||
    !artifactRoot.trim() ||
    typeof configuredDirectory !== "string" ||
    !configuredDirectory.trim()
  ) {
    throw new Error(
      "NodeWeave configuration must define artifacts.root and artifacts.directories.change_requests."
    );
  }

  const rootPath = resolve(projectDirectory, artifactRoot);
  const directPath = resolve(projectDirectory, configuredDirectory);
  const directRelativeToRoot = relative(rootPath, directPath);
  const configuredPath =
    directRelativeToRoot === "" ||
    (!directRelativeToRoot.startsWith("..") &&
      !isAbsolute(directRelativeToRoot))
      ? directPath
      : resolve(rootPath, configuredDirectory);
  const relativeToProject = relative(projectDirectory, configuredPath);

  if (
    relativeToProject === ".." ||
    relativeToProject.startsWith(`..${process.platform === "win32" ? "\\" : "/"}`) ||
    isAbsolute(relativeToProject)
  ) {
    throw new Error(
      "The configured change-request directory must be inside the project directory."
    );
  }

  const prefix = config.numbering?.change_request ?? "CR";

  if (
    typeof prefix !== "string" ||
    !/^[A-Z][A-Z0-9-]*$/.test(prefix)
  ) {
    throw new Error(
      "numbering.change_request must be an uppercase artifact prefix."
    );
  }

  return {
    directory: configuredPath,
    prefix
  };
}

function parseTemplate(template: string): {
  metadata: Record<string, unknown>;
  body: string;
} {
  const match = template.match(
    /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/
  );

  if (!match) {
    throw new Error("The change-request template has invalid YAML frontmatter.");
  }

  let metadata: unknown;

  try {
    metadata = parse(match[1]);
  } catch (error) {
    throw new Error(
      `The change-request template has invalid YAML frontmatter: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }

  if (!isRecord(metadata)) {
    throw new Error("The change-request template frontmatter must be an object.");
  }

  return {
    metadata,
    body: template.slice(match[0].length)
  };
}

function hasTemplatePlaceholders(template: string): boolean {
  return TEMPLATE_PLACEHOLDERS.every((placeholder) =>
    template.includes(placeholder)
  );
}

function loadTemplate(projectDirectory: string): string {
  const projectTemplate = join(
    projectDirectory,
    "sdlc/templates/artifacts/change-request.md"
  );

  if (existsSync(projectTemplate)) {
    const localTemplate = readFileSync(projectTemplate, "utf8");

    if (hasTemplatePlaceholders(localTemplate)) {
      return localTemplate;
    }
  }

  const bundledTemplate = join(
    getFrameworkRoot(),
    "templates/change-request.md"
  );
  const template = readFileSync(bundledTemplate, "utf8");

  if (!hasTemplatePlaceholders(template)) {
    throw new Error(
      `The change-request template is missing required placeholders: ${bundledTemplate}`
    );
  }

  return template;
}

function localDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function slugify(value: string): string {
  const slug = value
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");

  return slug || "change-request";
}

function listItems(value: string): string {
  const lines = value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return lines.length > 0
    ? lines.map((line) => `- ${line}`).join("\n")
    : "- Not specified.";
}

function markdownTableCell(value: string): string {
  return value.replaceAll("|", "\\|").replace(/\r?\n/g, " ");
}

function renderRequest(
  template: string,
  id: string,
  input: ChangeRequestInput,
  date: string
): string {
  const { metadata, body } = parseTemplate(template);

  Object.assign(metadata, {
    id,
    title: input.title.trim(),
    status: "open",
    created_at: date,
    updated_at: date,
    version: 1,
    requested_by: input.requestedBy.trim(),
    priority: input.priority.trim(),
    type: input.type.trim()
  });

  const values: Record<string, string> = {
    "{{title}}": input.title.trim(),
    "{{created_at}}": date,
    "{{requested_by}}": markdownTableCell(input.requestedBy.trim()),
    "{{original_request}}": input.originalRequest.trim(),
    "{{background}}": input.background.trim() || "Not provided.",
    "{{expected_outcome}}": input.expectedOutcome.trim() || "Not provided.",
    "{{business_impact}}": input.businessImpact.trim() || "Not provided.",
    "{{in_scope}}": listItems(input.inScope),
    "{{out_of_scope}}": listItems(input.outOfScope),
    "{{constraints}}": input.constraints.trim() || "Not provided.",
    "{{related_documents}}":
      input.relatedDocuments.trim() || "None provided.",
    "{{related_issues}}": input.relatedIssues.trim() || "None provided.",
    "{{related_decisions}}":
      input.relatedDecisions.trim() || "None provided.",
    "{{open_questions}}": listItems(input.openQuestions)
  };

  let renderedBody = body;

  for (const [placeholder, value] of Object.entries(values)) {
    renderedBody = renderedBody.replaceAll(placeholder, value);
  }

  const remaining = TEMPLATE_PLACEHOLDERS.filter((placeholder) =>
    renderedBody.includes(placeholder)
  );

  if (remaining.length > 0) {
    throw new Error(
      `The change-request template was not fully rendered: ${remaining.join(", ")}`
    );
  }

  return `---\n${stringify(metadata).trimEnd()}\n---\n${renderedBody}`;
}

function idPattern(prefix: string): RegExp {
  return new RegExp(`^${prefix}-(\\d{4,})$`);
}

function assertArtifactId(id: unknown, prefix: string, context: string): string {
  if (typeof id !== "string") {
    throw new Error(`${context} is missing a change-request ID.`);
  }

  if (id.startsWith(`${prefix}-`) && !idPattern(prefix).test(id)) {
    throw new Error(`${context} contains an invalid change-request ID: ${id}`);
  }

  if (!idPattern(prefix).test(id)) {
    throw new Error(`${context} contains an ID with the wrong prefix: ${id}`);
  }

  return id;
}

function emptyYearRegistry(year: number): YearRegistry {
  return {
    version: 1,
    year,
    items: []
  };
}

function readYearRegistry(
  indexPath: string,
  year: number
): YearRegistry {
  let parsed: unknown;

  try {
    parsed = parse(readFileSync(indexPath, "utf8"));
  } catch (error) {
    throw new Error(
      `Unable to read yearly change-request index ${indexPath}: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }

  if (
    !isRecord(parsed) ||
    parsed.version !== 1 ||
    parsed.year !== year ||
    !Array.isArray(parsed.items)
  ) {
    throw new Error(
      `Yearly change-request index ${indexPath} must contain version: 1, year: ${year}, and an items array.`
    );
  }

  return {
    version: 1,
    year,
    items: parsed.items
  };
}

function readRootRegistry(indexPath: string): RootRegistry {
  if (!existsSync(indexPath)) {
    return {
      version: 1,
      years: []
    };
  }

  let parsed: unknown;

  try {
    parsed = parse(readFileSync(indexPath, "utf8"));
  } catch (error) {
    throw new Error(
      `Unable to read root change-request index ${indexPath}: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }

  if (
    isRecord(parsed) &&
    parsed.version === 1 &&
    Array.isArray(parsed.items)
  ) {
    throw new Error(
      "A legacy flat change-request index was found. Migrate it to the yearly registry format before creating requests."
    );
  }

  if (
    !isRecord(parsed) ||
    parsed.version !== 1 ||
    !Array.isArray(parsed.years)
  ) {
    throw new Error(
      `Root change-request index ${indexPath} must contain version: 1 and a years array.`
    );
  }

  const years: YearEntry[] = [];
  const seenYears = new Set<number>();

  for (const entry of parsed.years) {
    if (!isRecord(entry)) {
      throw new Error(`Root index ${indexPath} contains an invalid year entry.`);
    }

    const year = entry.year;

    if (
      typeof year !== "number" ||
      !Number.isInteger(year) ||
      year < 2000 ||
      year > 9999 ||
      entry.path !== `${year}/index.yml`
    ) {
      throw new Error(
        `Root index ${indexPath} contains an invalid year entry; expected YEAR/index.yml.`
      );
    }

    if (seenYears.has(year)) {
      throw new Error(
        `Root index ${indexPath} contains duplicate year ${year}.`
      );
    }

    seenYears.add(year);
    years.push({
      year,
      path: `${year}/index.yml`
    });
  }

  return {
    version: 1,
    years
  };
}

function collectFileIds(
  directory: string,
  prefix: string
): Map<string, string[]> {
  const matches = new Map<string, string[]>();
  const filenamePattern = new RegExp(
    `^${prefix}-\\d{4,}(?=-|\\.md$)`
  );
  const metadataPattern = idPattern(prefix);

  function visit(currentDirectory: string): void {
    for (const entry of readdirSync(currentDirectory, {
      withFileTypes: true
    })) {
      const filePath = join(currentDirectory, entry.name);

      if (entry.isDirectory()) {
        visit(filePath);
        continue;
      }

      if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".md")) {
        continue;
      }

      const ids = new Set<string>();
      const filenameMatch = entry.name.match(filenamePattern);

      if (filenameMatch) {
        ids.add(filenameMatch[0]);
      }

      const content = readFileSync(filePath, "utf8");
      const frontmatter = content.match(
        /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/
      );

      if (frontmatter) {
        let metadata: unknown;

        try {
          metadata = parse(frontmatter[1]);
        } catch (error) {
          throw new Error(
            `Unable to parse frontmatter in ${filePath}: ${
              error instanceof Error ? error.message : String(error)
            }`
          );
        }

        if (isRecord(metadata) && typeof metadata.id === "string") {
          if (
            metadata.id.startsWith(`${prefix}-`) &&
            !metadataPattern.test(metadata.id)
          ) {
            throw new Error(
              `Artifact ${filePath} contains an invalid change-request ID: ${metadata.id}`
            );
          }

          if (metadataPattern.test(metadata.id)) {
            ids.add(metadata.id);
          }
        }
      }

      for (const id of ids) {
        const files = matches.get(id) ?? [];
        files.push(filePath);
        matches.set(id, files);
      }
    }
  }

  visit(directory);

  for (const [id, files] of matches) {
    if (files.length > 1) {
      throw new Error(
        `Duplicate change-request ID ${id} is already used by: ${files.join(", ")}`
      );
    }
  }

  return matches;
}

function collectYearRegistries(
  registryDirectory: string,
  rootRegistry: RootRegistry,
  prefix: string
): Map<number, YearRegistry> {
  const yearRegistries = new Map<number, YearRegistry>();
  const indexedIds = new Map<string, string>();

  function addRegistry(year: number, indexPath: string): void {
    const registry = readYearRegistry(indexPath, year);

    for (const item of registry.items) {
      if (!isRecord(item)) {
        throw new Error(
          `Yearly index ${indexPath} contains an invalid change-request entry.`
        );
      }

      const id = assertArtifactId(item.id, prefix, indexPath);

      if (
        typeof item.file !== "string" ||
        typeof item.status !== "string"
      ) {
        throw new Error(
          `Yearly index ${indexPath} entry ${id} requires file and status fields.`
        );
      }

      const previousIndex = indexedIds.get(id);

      if (previousIndex) {
        throw new Error(
          `Duplicate change-request ID ${id} is already listed in ${previousIndex} and ${indexPath}.`
        );
      }

      indexedIds.set(id, indexPath);
    }

    yearRegistries.set(year, registry);
  }

  for (const entry of rootRegistry.years) {
    const indexPath = join(registryDirectory, entry.path);

    if (!existsSync(indexPath)) {
      throw new Error(
        `Root index points to missing yearly index ${indexPath}.`
      );
    }

    addRegistry(entry.year, indexPath);
  }

  for (const entry of readdirSync(registryDirectory, {
    withFileTypes: true
  })) {
    if (!entry.isDirectory() || !/^\d{4}$/.test(entry.name)) {
      continue;
    }

    const year = Number(entry.name);
    const indexPath = join(registryDirectory, entry.name, "index.yml");

    if (existsSync(indexPath) && !yearRegistries.has(year)) {
      addRegistry(year, indexPath);
      rootRegistry.years.push({
        year,
        path: `${year}/index.yml`
      });
    }
  }

  return yearRegistries;
}

function atomicReplaceFile(path: string, content: string): void {
  const temporaryPath = `${path}.${process.pid}.${randomUUID()}.tmp`;

  try {
    writeFileSync(temporaryPath, content, {
      encoding: "utf8",
      flag: "wx"
    });
    renameSync(temporaryPath, path);
  } finally {
    if (existsSync(temporaryPath)) {
      unlinkSync(temporaryPath);
    }
  }
}

function restoreFile(path: string, original: string | null): void {
  if (original === null) {
    if (existsSync(path)) {
      unlinkSync(path);
    }

    return;
  }

  atomicReplaceFile(path, original);
}

function allocateNextId(
  prefix: string,
  fileIds: Map<string, string[]>,
  yearRegistries: Map<number, YearRegistry>
): string {
  let highestId = 0;
  const pattern = idPattern(prefix);

  for (const id of fileIds.keys()) {
    const match = id.match(pattern);
    if (match) {
      highestId = Math.max(highestId, Number(match[1]));
    }
  }

  for (const registry of yearRegistries.values()) {
    for (const item of registry.items) {
      if (isRecord(item) && typeof item.id === "string") {
        const match = item.id.match(pattern);
        if (match) {
          highestId = Math.max(highestId, Number(match[1]));
        }
      }
    }
  }

  return `${prefix}-${String(highestId + 1).padStart(4, "0")}`;
}

function rollbackCreation(
  filePath: string,
  yearIndexPath: string,
  rootIndexPath: string,
  originalYearIndex: string | null,
  originalRootIndex: string | null,
  cause: unknown,
  artifactCreated: boolean
): never {
  const rollbackErrors: unknown[] = [];

  for (const rollback of [
    () => restoreFile(rootIndexPath, originalRootIndex),
    () => restoreFile(yearIndexPath, originalYearIndex),
    () => {
      if (artifactCreated && existsSync(filePath)) {
        unlinkSync(filePath);
      }
    }
  ]) {
    try {
      rollback();
    } catch (error) {
      rollbackErrors.push(error);
    }
  }

  if (rollbackErrors.length > 0) {
    throw new AggregateError(
      [cause, ...rollbackErrors],
      "Change-request creation failed and rollback was incomplete."
    );
  }

  throw cause;
}

export function createChangeRequest(
  projectDirectory: string,
  input: ChangeRequestInput,
  now: Date = new Date()
): CreatedChangeRequest {
  if (!input.title.trim()) {
    throw new Error("A change-request title is required.");
  }

  if (!input.requestedBy.trim()) {
    throw new Error("A requester is required.");
  }

  if (!input.originalRequest.trim()) {
    throw new Error("The original request text is required.");
  }

  const projectRoot = resolve(projectDirectory);
  const { directory: registryDirectory, prefix } =
    getRegistryConfig(projectRoot);
  const template = loadTemplate(projectRoot);
  const date = localDate(now);
  const year = now.getFullYear();

  mkdirSync(registryDirectory, { recursive: true });

  const lockDirectory = join(
    registryDirectory,
    ".create-change-request.lock"
  );

  try {
    mkdirSync(lockDirectory);
  } catch (error) {
    if (
      isRecord(error) &&
      error.code === "EEXIST"
    ) {
      throw new Error(
        `Another change request is being created. If no creation is active, remove the stale lock at ${lockDirectory}.`
      );
    }

    throw error;
  }

  try {
    const rootIndexPath = join(registryDirectory, "index.yml");
    const rootRegistry = readRootRegistry(rootIndexPath);
    const yearRegistries = collectYearRegistries(
      registryDirectory,
      rootRegistry,
      prefix
    );
    const currentYearDirectory = join(registryDirectory, String(year));
    const yearIndexPath = join(currentYearDirectory, "index.yml");

    mkdirSync(currentYearDirectory, { recursive: true });

    const currentYearRegistry =
      yearRegistries.get(year) ?? emptyYearRegistry(year);
    yearRegistries.set(year, currentYearRegistry);

    if (!rootRegistry.years.some((entry) => entry.year === year)) {
      rootRegistry.years.push({
        year,
        path: `${year}/index.yml`
      });
    }

    rootRegistry.years.sort((a, b) => a.year - b.year);

    const fileIds = collectFileIds(registryDirectory, prefix);
    const id = allocateNextId(prefix, fileIds, yearRegistries);
    const filename = `${id}-${slugify(input.title)}.md`;
    const filePath = join(currentYearDirectory, filename);
    const request = renderRequest(template, id, input, date);

    if (existsSync(filePath)) {
      throw new Error(
        `Refusing to overwrite existing change-request file ${filePath}.`
      );
    }

    const originalYearIndex = existsSync(yearIndexPath)
      ? readFileSync(yearIndexPath, "utf8")
      : null;
    const originalRootIndex = existsSync(rootIndexPath)
      ? readFileSync(rootIndexPath, "utf8")
      : null;

    currentYearRegistry.items.push({
      id,
      file: filename,
      status: "open"
    });
    currentYearRegistry.items.sort((left, right) => {
      const leftId = isRecord(left) && typeof left.id === "string"
        ? left.id
        : "";
      const rightId = isRecord(right) && typeof right.id === "string"
        ? right.id
        : "";
      return Number(leftId.match(idPattern(prefix))?.[1] ?? 0) -
        Number(rightId.match(idPattern(prefix))?.[1] ?? 0);
    });

    try {
      writeFileSync(filePath, request, {
        encoding: "utf8",
        flag: "wx"
      });
    } catch (error) {
      if (isRecord(error) && error.code === "EEXIST") {
        throw new Error(
          `Refusing to overwrite existing change-request file ${filePath}.`,
          { cause: error }
        );
      }

      throw new Error(
        `Unable to create change-request file ${filePath}: ${
          error instanceof Error ? error.message : String(error)
        }`,
        { cause: error }
      );
    }

    try {
      atomicReplaceFile(yearIndexPath, stringify(currentYearRegistry));
      atomicReplaceFile(rootIndexPath, stringify(rootRegistry));
    } catch (error) {
      rollbackCreation(
        filePath,
        yearIndexPath,
        rootIndexPath,
        originalYearIndex,
        originalRootIndex,
        error,
        true
      );
    }

    return {
      id,
      filePath
    };
  } finally {
    rmdirSync(lockDirectory);
  }
}
