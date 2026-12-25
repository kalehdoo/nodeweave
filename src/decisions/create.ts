import { existsSync, mkdirSync, readFileSync, readdirSync, rmdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { parse } from "yaml";
import { artifactSequence, nextArtifactId } from "../core/artifact-ids.js";
import { findProjectConfigPath, resolveArtifactDirectoryPath, resolveProjectRelativePath, resolveSelectedProjectPath } from "../core/config.js";
import { getFrameworkRoot } from "../utils/paths.js";

export type DecisionRecordType = "pdr" | "cdr";

export interface DecisionRecordInput {
  title: string;
  createdBy: string;
  context: string;
  decision: string;
  consequences: string;
  changeRequest?: string;
}

export interface CreatedDecisionRecord {
  id: string;
  filePath: string;
}

function isRecord(value: unknown): value is Record<string, any> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function listMarkdownFiles(directory: string): string[] {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory() && [".git", "node_modules", ".codesdlc", "dist", "build"].includes(entry.name)) return [];
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return listMarkdownFiles(path);
    return entry.isFile() && entry.name.endsWith(".md") ? [path] : [];
  });
}

function allocateId(projectDirectory: string, prefix: string): string {
  const ids = listMarkdownFiles(projectDirectory).flatMap((file) => {
    const match = /^id:\s*["']?([A-Z][A-Z0-9-]*-\d+)["']?\s*$/m.exec(readFileSync(file, "utf8"));
    return match && artifactSequence(match[1], prefix) !== null ? [match[1]] : [];
  });
  return nextArtifactId(prefix, ids);
}

function yamlString(value: string): string {
  return JSON.stringify(value);
}

export function createDecisionRecord(
  projectDirectory: string,
  type: DecisionRecordType,
  input: DecisionRecordInput,
  now = new Date()
): CreatedDecisionRecord {
  for (const [label, value] of [["title", input.title], ["creator", input.createdBy], ["context", input.context], ["decision", input.decision], ["consequences", input.consequences]] as const) {
    if (!value.trim()) throw new Error(`A decision-record ${label} is required.`);
  }

  const configPath = resolveSelectedProjectPath(projectDirectory, findProjectConfigPath(projectDirectory));
  if (!existsSync(configPath)) throw new Error("Initialize codesdlc before creating a decision record.");
  const config = parse(readFileSync(configPath, "utf8"));
  if (!isRecord(config)) throw new Error("codesdlc configuration must be a YAML object.");
  const artifacts = isRecord(config.artifacts) ? config.artifacts : {};
  const locations = isRecord(artifacts.decisions) ? artifacts.decisions : {};
  const key = type === "pdr" ? "project" : "change";
  const location = isRecord(locations[key]) ? locations[key] : {};
  const prefix = typeof location.prefix === "string" ? location.prefix : type === "pdr" ? "PDR" : "CDR";
  const directory = type === "pdr"
    ? resolveProjectRelativePath(projectDirectory, location.root ?? "docs/decisions")
    : resolveArtifactDirectoryPath(projectDirectory, artifacts.root ?? "sdlc", location.root ?? artifacts.directories?.change_decisions ?? "decisions");

  if (type === "cdr" && !/^CR-\d{4,}$/.test(input.changeRequest ?? "")) {
    throw new Error("A CDR must reference a change request ID in CR-NNNN format.");
  }
  if (type === "cdr") {
    const changeRequestDirectory = resolveArtifactDirectoryPath(
      projectDirectory,
      artifacts.root ?? "sdlc",
      artifacts.directories?.change_requests ?? "registry/change-requests"
    );
    const changeRequestExists = listMarkdownFiles(changeRequestDirectory).some((file) => {
      const match = /^id:\s*["']?([^"'\s]+)["']?\s*$/m.exec(readFileSync(file, "utf8"));
      return match?.[1] === input.changeRequest;
    });
    if (!changeRequestExists) throw new Error(`Change request ${input.changeRequest} does not exist in the configured artifact directory.`);
  }

  mkdirSync(directory, { recursive: true });
  const lockPath = join(directory, ".create-decision-record.lock");
  try {
    mkdirSync(lockPath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") {
      throw new Error(`Another decision record is being created. If no creation is active, remove ${lockPath}.`);
    }
    throw error;
  }

  try {
    const id = allocateId(projectDirectory, prefix);
    const templateName = type === "pdr" ? "project-decision-record.md" : "change-decision-record.md";
    const localTemplate = join(projectDirectory, "sdlc/templates/artifacts", templateName);
    const templatePath = existsSync(localTemplate) ? localTemplate : join(getFrameworkRoot(), "templates", templateName);
    let content = readFileSync(templatePath, "utf8");
    const today = now.toISOString().slice(0, 10);
    content = content
      .replace(/^id:.*$/m, `id: ${id}`)
      .replace(/^title:.*$/m, `title: ${yamlString(input.title)}`)
      .replace(/^created_at:.*$/m, `created_at: ${today}`)
      .replace(/^updated_at:.*$/m, `updated_at: ${today}`)
      .replace(/^created_by:.*$/m, `created_by: ${yamlString(input.createdBy)}`)
      .replace(/\[Title\]/g, input.title)
      .replace(/\{\{title\}\}/g, input.title)
      .replace(/\{\{created_at\}\}/g, today)
      .replace(/\{\{created_by\}\}/g, input.createdBy)
      .replace(/\{\{context\}\}/g, input.context)
      .replace(/\{\{decision\}\}/g, input.decision)
      .replace(/\{\{consequences\}\}/g, input.consequences);
    if (type === "cdr") {
      content = content.replace(/^change_request:.*$/m, `change_request: ${input.changeRequest}`);
    }

    const filename = `${id}.md`;
    const filePath = join(directory, filename);
    writeFileSync(filePath, content, { flag: "wx" });
    return { id, filePath: relative(projectDirectory, filePath) };
  } finally {
    rmdirSync(lockPath);
  }
}
