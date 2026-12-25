import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { parse, stringify } from "yaml";
import { ARTIFACT_DEFINITIONS, ARTIFACT_REFERENCE_PATTERN } from "../core/artifact-definitions.js";
import { reserveNextArtifactId } from "../core/id-ledger.js";
import { buildArtifactCatalog } from "../core/catalog.js";
import { findProjectConfigPath, readProjectConfig, resolveArtifactDirectoryPath, resolveProjectRelativePath, resolveSelectedProjectPath } from "../core/config.js";
import { getFrameworkRoot } from "../utils/paths.js";

const TEMPLATE_BY_PREFIX: Record<string, string> = {
  AB: "agent-backlog-item.md", SPEC: "specification.md", PLAN: "implementation-plan.md", TASK: "task.md",
  "TEST-PLAN": "test-plan.md", REVIEW: "review.md", APPROVAL: "approval.md", REPORT: "implementation-report.md"
};
const DIRECTORY_KEY: Record<string, string> = {
  AB: "agent_backlog", SPEC: "specifications", PLAN: "plans", TASK: "tasks", "TEST-PLAN": "test_plans",
  REVIEW: "reviews", APPROVAL: "approvals", REPORT: "reports"
};

function record(value: unknown): Record<string, any> {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, any> : {};
}


export interface CreateArtifactInput {
  type: string;
  title: string;
  references?: string[];
}

export function createArtifact(projectDirectory: string, input: CreateArtifactInput, now = new Date()): { id: string; filePath: string } {
  const definition = ARTIFACT_DEFINITIONS.find((item) => item.type === input.type || item.prefix.toLowerCase() === input.type.toLowerCase());
  if (!definition || !TEMPLATE_BY_PREFIX[definition.prefix]) throw new Error(`Unsupported create-artifact type: ${input.type}.`);
  if (!input.title.trim()) throw new Error("An artifact title is required.");

  const configPath = resolveSelectedProjectPath(projectDirectory, findProjectConfigPath(projectDirectory));
  if (!existsSync(configPath)) throw new Error("Initialize codesdlc before creating an artifact.");
  const config = record(readProjectConfig(configPath));
  const artifacts = record(config.artifacts);
  const directories = record(artifacts.directories);
  const configuredDirectory = directories[DIRECTORY_KEY[definition.prefix]];
  const directory = configuredDirectory !== undefined
    ? resolveArtifactDirectoryPath(projectDirectory, artifacts.root ?? "sdlc", configuredDirectory)
    : resolveProjectRelativePath(projectDirectory, definition.directory);
  const catalog = buildArtifactCatalog(projectDirectory, config);
  const prefix = definition.prefix;
  const existingIds = existsSync(directory)
    ? readdirSync(directory).flatMap((name) => {
      const match = /^([A-Z][A-Z0-9-]*-\d{4,})\.md$/i.exec(name);
      return match ? [match[1]] : [];
    })
    : [];
  const id = reserveNextArtifactId(projectDirectory, prefix, [...catalog.map((item) => item.id), ...existingIds]);
  const references = input.references ?? [];
  const validateTarget = (field: string, value: string) => {
    const target = catalog.find((item) => item.id === value);
    if (!target) throw new Error(`Referenced artifact ${value} was not found in the configured artifact directories.`);
    const expectedPrefix = field === "change_request" || field === "source_change_request" ? "CR" : field === "specification" ? "SPEC" : field === "plan" ? "PLAN" : undefined;
    if (expectedPrefix && target.prefix !== expectedPrefix) throw new Error(`${field} must reference the expected artifact type.`);
  };
  const suppliedReferences = new Map<string, string[]>();
  for (const entry of references) {
    const separator = entry.indexOf("=");
    const field = entry.slice(0, separator);
    const value = entry.slice(separator + 1);
    if (separator < 1 || !value || !/^[a-z_]+$/.test(field)) throw new Error(`Invalid reference '${entry}'; use field=ARTIFACT-ID.`);
    validateTarget(field, value);
    suppliedReferences.set(field, [...(suppliedReferences.get(field) ?? []), value]);
  }
  for (const field of definition.requiredReferences ?? []) {
    if (!suppliedReferences.has(field)) throw new Error(`Provide --reference ${field}=ID for this artifact.`);
  }
  if (prefix === "APPROVAL" && !suppliedReferences.has("artifact_id")) {
    throw new Error("Provide --reference artifact_id=ID for an approval draft.");
  }
  const approvalTarget = prefix === "APPROVAL"
    ? catalog.find((item) => item.id === suppliedReferences.get("artifact_id")?.[0])
    : undefined;
  const collectionReferences = new Map<string, string[]>();
  for (const field of definition.requiredReferenceCollections ?? []) {
    const values = suppliedReferences.get(field) ?? [];
    if (values.length === 0) throw new Error(`Provide at least one --reference ${field}=ID for this artifact.`);
    for (const value of values) validateTarget(field, value);
    collectionReferences.set(field, values);
  }

  const localTemplate = join(projectDirectory, "sdlc/templates/artifacts", TEMPLATE_BY_PREFIX[prefix]);
  const templatePath = existsSync(localTemplate) ? localTemplate : join(getFrameworkRoot(), "templates", TEMPLATE_BY_PREFIX[prefix]);
  let content = readFileSync(templatePath, "utf8");
  const date = now.toISOString().slice(0, 10);
  const frontmatterMatch = content.match(/^(---[ \t]*\r?\n)([\s\S]*?)(\r?\n---[ \t]*(?:\r?\n|$))/);
  if (!frontmatterMatch) throw new Error(`Template ${TEMPLATE_BY_PREFIX[prefix]} has no valid frontmatter.`);
  const metadata = record(parse(frontmatterMatch[2]));
  metadata.id = id;
  metadata.title = input.title;
  metadata.version = 1;
  metadata.created_at = prefix === "APPROVAL" ? undefined : date;
  metadata.updated_at = prefix === "APPROVAL" ? undefined : date;
  if (prefix === "APPROVAL") { metadata.created = date; metadata.updated = date; }
  const requiredFields = new Set([...(definition.requiredReferences ?? []), ...(definition.requiredReferenceCollections ?? [])]);
  for (const [field, value] of Object.entries(metadata)) {
    const containsArtifactId = typeof value === "string" && /\b(?:CR|AB|CDR|SPEC|PLAN|TASK|TEST-PLAN|PDR|REPORT|REVIEW|APPROVAL)-\d{4,}\b/.test(value);
    if (containsArtifactId && !requiredFields.has(field)) delete metadata[field];
  }
  for (const [field, values] of suppliedReferences) {
    metadata[field] = collectionReferences.has(field) || values.length > 1 ? values : values[0];
  }
  for (const [field, values] of collectionReferences) metadata[field] = values;
  if (approvalTarget) {
    metadata.artifact_type = approvalTarget.type;
    metadata.artifact_id = approvalTarget.id;
    metadata.artifact_version = approvalTarget.version;
    metadata.approval_stage = approvalTarget.type;
  }
  const yaml = stringify(metadata).trimEnd();
  content = `${frontmatterMatch[1]}${yaml}${frontmatterMatch[3]}${content.slice(frontmatterMatch[0].length)}`;
  const bodyStart = content.indexOf(frontmatterMatch[3]) + frontmatterMatch[3].length;
  const frontmatter = content.slice(0, bodyStart);
  const body = content.slice(bodyStart).replace(new RegExp(ARTIFACT_REFERENCE_PATTERN.source, "g"), "[artifact ID]");
  content = `${frontmatter}${body}`.replace(/\[Title\]/g, input.title).replace(/YYYY-MM-DD/g, date);
  mkdirSync(directory, { recursive: true });
  const path = join(directory, `${id}.md`);
  writeFileSync(path, content, { flag: "wx" });
  return { id, filePath: relative(projectDirectory, path) };
}

