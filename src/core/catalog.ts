import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, join, relative } from "node:path";
import { parse } from "yaml";
import { ARTIFACT_DEFINITIONS, ARTIFACT_REFERENCE_PATTERN, type ArtifactDefinition } from "./artifact-definitions.js";
import { resolveArtifactDirectoryPath, resolveProjectRelativePath } from "./config.js";
import { extractArtifactReferences, type ArtifactReference } from "./relationships.js";

export interface ArtifactCatalogItem {
  id: string;
  type: string;
  prefix: string;
  title: string;
  status: string;
  version: number;
  path: string;
  references: ArtifactReference[];
  artifactId?: string;
  artifactVersion?: number;
  approvalStage?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function markdownFiles(directory: string): string[] {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return markdownFiles(path);
    return entry.isFile() && entry.name.toLowerCase().endsWith(".md") && entry.name.toLowerCase() !== "index.md" ? [path] : [];
  });
}

function readArtifact(file: string, definition: ArtifactDefinition, projectDirectory: string): ArtifactCatalogItem | undefined {
  const content = readFileSync(file, "utf8").replace(/^\uFEFF/, "");
  const match = content.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  if (!match) return undefined;
  try {
    const metadata = parse(match[1]);
    if (!isRecord(metadata) || typeof metadata.id !== "string") return undefined;
    return {
      id: metadata.id,
      type: definition.type,
      prefix: definition.prefix,
      title: typeof metadata.title === "string" ? metadata.title : basename(file, ".md"),
      status: typeof metadata.status === "string" ? metadata.status : "unknown",
      version: typeof metadata.version === "number" ? metadata.version : 0,
      path: relative(projectDirectory, file),
      artifactId: typeof metadata.artifact_id === "string" ? metadata.artifact_id : undefined,
      artifactVersion: typeof metadata.artifact_version === "number" ? metadata.artifact_version : undefined,
      approvalStage: typeof metadata.approval_stage === "string" ? metadata.approval_stage : undefined,
      references: [
        ...extractArtifactReferences(metadata),
        ...[...content.slice(match[0].length).matchAll(new RegExp(ARTIFACT_REFERENCE_PATTERN.source, "g"))]
          .map(([id]) => ({ id, field: "body" }))
      ]
    };
  } catch {
    return undefined;
  }
}

export function buildArtifactCatalog(projectDirectory: string, projectConfig?: unknown): ArtifactCatalogItem[] {
  const config = isRecord(projectConfig) ? projectConfig : undefined;
  const artifacts = config && isRecord(config.artifacts) ? config.artifacts : undefined;
  const directories = artifacts && isRecord(artifacts.directories) ? artifacts.directories : undefined;
  const decisions = artifacts && isRecord(artifacts.decisions) ? artifacts.decisions : undefined;
  const keys: Record<string, string> = {
    CR: "change_requests", AB: "agent_backlog", CDR: "change_decisions", SPEC: "specifications", PLAN: "plans", TASK: "tasks", "TEST-PLAN": "test_plans", REVIEW: "reviews", APPROVAL: "approvals", REPORT: "reports"
  };

  const items: ArtifactCatalogItem[] = [];
  for (const definition of ARTIFACT_DEFINITIONS) {
    let directory: string;
    if (definition.prefix === "PDR") {
      const projectLocation = decisions && isRecord(decisions.project) ? decisions.project : undefined;
      directory = projectLocation
        ? resolveProjectRelativePath(projectDirectory, projectLocation.root)
        : resolveProjectRelativePath(projectDirectory, "docs/decisions");
    } else if (definition.prefix === "CDR" && decisions && isRecord(decisions.change)) {
      directory = resolveArtifactDirectoryPath(projectDirectory, artifacts?.root ?? "sdlc", decisions.change.root);
    } else {
      const configured = keys[definition.prefix] ? directories?.[keys[definition.prefix]] : undefined;
      directory = configured !== undefined
        ? resolveArtifactDirectoryPath(projectDirectory, artifacts?.root ?? "sdlc", configured)
        : resolveProjectRelativePath(projectDirectory, definition.directory);
    }
    for (const file of markdownFiles(directory)) {
      const item = readArtifact(file, definition, projectDirectory);
      if (item) items.push(item);
    }
  }
  return items.sort((a, b) => a.id.localeCompare(b.id) || a.path.localeCompare(b.path));
}
