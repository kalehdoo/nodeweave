import {
  existsSync,
  readFileSync,
  readdirSync,
  statSync
} from "node:fs";
import { join, relative, basename } from "node:path";
import { parse } from "yaml";
import {
  ARTIFACT_DEFINITIONS,
  ARTIFACT_REFERENCE_PATTERN,
  ARTIFACT_TYPE_PREFIXES,
  type ArtifactDefinition
} from "../core/artifact-definitions.js";
import {
  extractArtifactReferences,
  type ArtifactReference
} from "../core/relationships.js";
import { isRootRegistry, isYearRegistry } from "../core/registry.js";
import { validateWorkflowGates } from "../core/workflow-gates.js";
import { resolveArtifactDirectoryPath, resolveProjectRelativePath } from "../core/config.js";

export interface ArtifactIssue {
  file: string;
  message: string;
}

export interface ArtifactValidationResult {
  valid: boolean;
  checked: number;
  issues: ArtifactIssue[];
}


interface ArtifactMetadata {
  id?: string;
  title?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
  created?: string;
  updated?: string;
  version?: number;
  artifact_type?: string;
  artifact_id?: string;
  artifact_version?: number;
  approval_stage?: string;
  approver?: string;
  change_request?: unknown;
  supersedes?: unknown;
}

interface ArtifactRecord {
  id: string;
  file: string;
  status: string;
  version: number;
  content: string;
  artifactType?: string;
  artifactId?: string;
  artifactVersion?: number;
  approvalStage?: string;
  approver?: string;
  createdAt?: string;
  prefix: string;
  references: ArtifactReference[];
}


function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function findMarkdownFiles(directory: string): string[] {
  if (!existsSync(directory)) {
    return [];
  }

  const files: string[] = [];

  for (const entry of readdirSync(directory)) {
    const fullPath = join(directory, entry);
    const stats = statSync(fullPath);

    if (stats.isDirectory()) {
      files.push(...findMarkdownFiles(fullPath));
    } else if (
      stats.isFile() &&
      entry.toLowerCase().endsWith(".md") &&
      entry.toLowerCase() !== "index.md"
    ) {
      files.push(fullPath);
    }
  }

  return files;
}

function readFrontmatter(
  content: string
): { metadata: unknown; body: string } | null {
  const normalized = content.replace(/^\uFEFF/, "");

  const match = normalized.match(
    /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/
  );

  if (!match) {
    return null;
  }

  try {
    return {
      metadata: parse(match[1]),
      body: normalized.slice(match[0].length)
    };
  } catch {
    return null;
  }
}

function validateDate(value: unknown): boolean {
  if (typeof value !== "string") {
    return false;
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function validateArtifactFile(
  file: string,
  definition: ArtifactDefinition,
  projectDirectory: string,
): {
  record?: ArtifactRecord;
  issues: ArtifactIssue[];
} {
  const issues: ArtifactIssue[] = [];
  const content = readFileSync(file, "utf8");
  const parsed = readFrontmatter(content);
  const displayFile = relative(projectDirectory, file);

  if (!parsed) {
    return {
      issues: [{
        file: displayFile,
        message: "Missing or invalid YAML frontmatter."
      }]
    };
  }

  if (!isRecord(parsed.metadata)) {
    return {
      issues: [{
        file: displayFile,
        message: "Frontmatter must contain a YAML object."
      }]
    };
  }

  const metadata = parsed.metadata as ArtifactMetadata;
  const filename = basename(file, ".md");

  const expectedId = new RegExp(
    `^${definition.prefix}-\\d{4,}$`
  );

  if (typeof metadata.id !== "string" || !metadata.id.trim()) {
    issues.push({
      file: displayFile,
      message: "Missing required metadata field: id."
    });
  } else {
    if (!expectedId.test(metadata.id)) {
      issues.push({
        file: displayFile,
        message: `ID must use the ${definition.prefix}-NNNN format.`
      });
    }

    const isChangeRequest = definition.prefix === "CR";

const validFilename = isChangeRequest
  ? new RegExp(
      `^${definition.prefix}-\\d{4,}(?:-[a-z0-9]+(?:-[a-z0-9]+)*)?$`
    ).test(filename)
  : filename === metadata.id;

if (!validFilename) {
  issues.push({
    file: displayFile,
    message: isChangeRequest
      ? `Filename must use ${metadata.id}-short-description.md format.`
      : `Filename must be ${metadata.id}.md to match its ID.`
  });
}
  }

  if (typeof metadata.title !== "string" || !metadata.title.trim()) {
    issues.push({
      file: displayFile,
      message: "Missing required metadata field: title."
    });
  }

  if (definition.prefix === "CDR" && typeof metadata.change_request !== "string") {
    issues.push({
      file: displayFile,
      message: "Change decision records must reference a change_request."
    });
  }

  if (
    (definition.prefix === "CDR" || definition.prefix === "PDR") &&
    metadata.status === "superseded" &&
    typeof metadata.supersedes !== "string"
  ) {
    issues.push({
      file: displayFile,
      message: "A superseded decision record must reference the decision it supersedes."
    });
  }

  if (
    typeof metadata.status !== "string" ||
    !definition.statuses.includes(metadata.status)
  ) {
    issues.push({
      file: displayFile,
      message: `Invalid status. Allowed values: ${definition.statuses.join(", ")}.`
    });
  }

  for (const field of definition.requiredReferences ?? []) {
    const value = (metadata as Record<string, unknown>)[field];
    const validReference = typeof value === "string" && new RegExp(`^(?:${ARTIFACT_REFERENCE_PATTERN.source})$`).test(value);
    if (!validReference) {
      issues.push({
        file: displayFile,
        message: `${definition.type} artifacts must include a valid ${field} reference.`
      });
    }
  }

  for (const field of definition.requiredReferenceCollections ?? []) {
    const containsArtifactId = (value: unknown): boolean => {
      if (typeof value === "string") return (value.match(ARTIFACT_REFERENCE_PATTERN) ?? []).length > 0;
      if (Array.isArray(value)) return value.some(containsArtifactId);
      if (isRecord(value)) return Object.values(value).some(containsArtifactId);
      return false;
    };
    if (!containsArtifactId((metadata as Record<string, unknown>)[field])) {
      issues.push({
        file: displayFile,
        message: `${definition.type} artifacts must include at least one artifact ID in ${field}.`
      });
    }
  }

  const createdDate =
    definition.prefix === "APPROVAL"
      ? metadata.created
      : metadata.created_at;

  const updatedDate =
    definition.prefix === "APPROVAL"
      ? metadata.updated ?? createdDate
      : metadata.updated_at ?? createdDate;

  const createdField =
    definition.prefix === "APPROVAL" ? "created" : "created_at";

  const updatedField =
    definition.prefix === "APPROVAL" ? "updated" : "updated_at";

  if (!validateDate(createdDate)) {
    issues.push({
      file: displayFile,
      message: `${createdField} must be a valid YYYY-MM-DD date.`
    });
  }

  if (!validateDate(updatedDate)) {
    issues.push({
      file: displayFile,
      message: `${updatedField} must be a valid YYYY-MM-DD date.`
    });
  }

  if (
    typeof createdDate === "string" &&
    typeof updatedDate === "string" &&
    validateDate(createdDate) &&
    validateDate(updatedDate) &&
    updatedDate < createdDate
  ) {
    issues.push({
      file: displayFile,
      message: "Updated date cannot be earlier than created date."
    });
  }

  if (
    typeof metadata.version !== "number" ||
    !Number.isInteger(metadata.version) ||
    metadata.version < 1
  ) {
    issues.push({
      file: displayFile,
      message: "version must be a positive integer."
    });
  }

  if (
    typeof metadata.id !== "string" ||
    typeof metadata.status !== "string"
  ) {
    return { issues };
  }

  return {
    record: {
      id: metadata.id,
      file: displayFile,
      status: metadata.status,
      version:
        typeof metadata.version === "number" &&
        Number.isInteger(metadata.version) &&
        metadata.version >= 1
          ? metadata.version
          : 0,
      content: parsed.body,
      artifactType:
        typeof metadata.artifact_type === "string"
          ? metadata.artifact_type
          : undefined,
      artifactId:
        typeof metadata.artifact_id === "string"
          ? metadata.artifact_id
          : undefined,
      artifactVersion:
        typeof metadata.artifact_version === "number"
          ? metadata.artifact_version
          : undefined,
      approvalStage:
        typeof metadata.approval_stage === "string"
          ? metadata.approval_stage
          : undefined,
      approver:
        typeof metadata.approver === "string"
          ? metadata.approver
          : undefined,
          createdAt:
  typeof createdDate === "string" ? createdDate : undefined,
      prefix: definition.prefix,
      references: extractArtifactReferences(metadata)
    },
    issues
  };
}

function validateRegistry(
  projectDirectory: string,
  definition: ArtifactDefinition,
  records: ArtifactRecord[]
): ArtifactIssue[] {
  const issues: ArtifactIssue[] = [];

  const indexPath = join(
    projectDirectory,
    definition.directory,
    "index.yml"
  );

  const displayIndex = relative(projectDirectory, indexPath);

  if (!existsSync(indexPath)) {
    issues.push({
      file: displayIndex,
      message: "Registry index is missing."
    });
    return issues;
  }

  let index: unknown;

  try {
    index = parse(readFileSync(indexPath, "utf8"));
  } catch (error) {
    issues.push({
      file: displayIndex,
      message: `Invalid YAML: ${
        error instanceof Error ? error.message : String(error)
      }`
    });
    return issues;
  }

  if (
    !isRecord(index) ||
    index.version !== 1 ||
    !Array.isArray(index.items)
  ) {
    issues.push({
      file: displayIndex,
      message: "Index must contain version: 1 and an items array."
    });
    return issues;
  }

  const indexedIds = new Set<string>();
  const actualById = new Map<string, ArtifactRecord>();

  for (const record of records) {
    if (!actualById.has(record.id)) {
      actualById.set(record.id, record);
    }
  }

  for (const item of index.items) {
    if (!isRecord(item)) {
      issues.push({
        file: displayIndex,
        message: "Each index item must be an object."
      });
      continue;
    }

    if (
      typeof item.id !== "string" ||
      typeof item.file !== "string" ||
      typeof item.status !== "string"
    ) {
      issues.push({
        file: displayIndex,
        message: "Each index item requires id, file, and status."
      });
      continue;
    }

    if (indexedIds.has(item.id)) {
      issues.push({
        file: displayIndex,
        message: `Duplicate index entry: ${item.id}.`
      });
      continue;
    }

    indexedIds.add(item.id);

    const actual = actualById.get(item.id);

    if (!actual) {
      issues.push({
        file: displayIndex,
        message: `Index entry ${item.id} has no matching artifact file.`
      });
      continue;
    }

    if (item.file !== basename(actual.file)) {
      issues.push({
        file: displayIndex,
        message: `Incorrect filename for ${item.id}; expected ${basename(actual.file)}.`
      });
    }

    if (item.status !== actual.status) {
      issues.push({
        file: displayIndex,
        message: `Status mismatch for ${item.id}; index says ${item.status}, artifact says ${actual.status}.`
      });
    }
  }

  for (const record of records) {
    if (!indexedIds.has(record.id)) {
      issues.push({
        file: record.file,
        message: `Artifact ${record.id} is missing from its registry index.`
      });
    }
  }

  return issues;
}

function validateYearlyRegistry(
  projectDirectory: string,
  definition: ArtifactDefinition,
  records: ArtifactRecord[]
): ArtifactIssue[] {
  const issues: ArtifactIssue[] = [];

  const registryDirectory = join(
    projectDirectory,
    definition.directory
  );

  const rootIndexPath = join(registryDirectory, "index.yml");
  const displayRootIndex = relative(projectDirectory, rootIndexPath);

  if (!existsSync(rootIndexPath)) {
    issues.push({
      file: displayRootIndex,
      message: "Registry index is missing."
    });
    return issues;
  }

  let rootIndex: unknown;

  try {
    rootIndex = parse(readFileSync(rootIndexPath, "utf8"));
  } catch (error) {
    issues.push({
      file: displayRootIndex,
      message: `Invalid YAML: ${
        error instanceof Error ? error.message : String(error)
      }`
    });
    return issues;
  }

  if (!isRootRegistry(rootIndex)) {
    if (isRecord(rootIndex) && Array.isArray(rootIndex.items)) {
      issues.push({
        file: displayRootIndex,
        message:
          "Legacy flat registry detected. Migrate this registry to the yearly layout before validation."
      });
    } else {
      issues.push({
        file: displayRootIndex,
        message:
          "Root index must contain version: 1 and unique, valid YEAR/index.yml entries."
      });
    }

    return issues;
  }

  const actualById = new Map<string, ArtifactRecord>();

  for (const record of records) {
    if (!actualById.has(record.id)) {
      actualById.set(record.id, record);
    }
  }

  const indexedIds = new Set<string>();
  const registeredYears = new Set<number>();

  for (const yearEntry of rootIndex.years) {
    if (!isRecord(yearEntry)) {
      issues.push({
        file: displayRootIndex,
        message: "Each year entry must be an object."
      });
      continue;
    }

    const year = yearEntry.year;
    const expectedPath =
      typeof year === "number" ? `${year}/index.yml` : "";

    if (
      typeof year !== "number" ||
      !Number.isInteger(year) ||
      year < 2000 ||
      year > 9999 ||
      yearEntry.path !== expectedPath
    ) {
      issues.push({
        file: displayRootIndex,
        message:
          "Each year entry requires a valid year and matching YEAR/index.yml path."
      });
      continue;
    }

    if (registeredYears.has(year)) {
      issues.push({
        file: displayRootIndex,
        message: `Duplicate year entry: ${year}.`
      });
      continue;
    }

    registeredYears.add(year);

    const yearIndexPath = join(
      registryDirectory,
      expectedPath
    );

    const displayYearIndex = relative(
      projectDirectory,
      yearIndexPath
    );

    if (!existsSync(yearIndexPath)) {
      issues.push({
        file: displayYearIndex,
        message: `Yearly registry index for ${year} is missing.`
      });
      continue;
    }

    let yearIndex: unknown;

    try {
      yearIndex = parse(readFileSync(yearIndexPath, "utf8"));
    } catch (error) {
      issues.push({
        file: displayYearIndex,
        message: `Invalid YAML: ${
          error instanceof Error ? error.message : String(error)
        }`
      });
      continue;
    }

    if (!isYearRegistry(yearIndex, year)) {
      issues.push({
        file: displayYearIndex,
        message:
          `Yearly index must contain version: 1, year: ${year}, and an items array.`
      });
      continue;
    }

    for (const item of yearIndex.items) {
      if (!isRecord(item)) {
        issues.push({
          file: displayYearIndex,
          message: "Each index item must be an object."
        });
        continue;
      }

      if (
        typeof item.id !== "string" ||
        typeof item.file !== "string" ||
        typeof item.status !== "string"
      ) {
        issues.push({
          file: displayYearIndex,
          message: "Each index item requires id, file, and status."
        });
        continue;
      }

      if (indexedIds.has(item.id)) {
        issues.push({
          file: displayYearIndex,
          message: `Duplicate index entry: ${item.id}.`
        });
        continue;
      }

      indexedIds.add(item.id);

      const actual = actualById.get(item.id);

      if (!actual) {
        issues.push({
          file: displayYearIndex,
          message:
            `Index entry ${item.id} has no matching artifact file.`
        });
        continue;
      }

      const actualPath = actual.file;
      const expectedDirectory = `${definition.directory}/${year}`;

      if (!actualPath.startsWith(`${expectedDirectory}/`)) {
        issues.push({
          file: actual.file,
          message:
            `Artifact ${item.id} is stored under the wrong year directory.`
        });
      }

      if (
        actual.createdAt &&
        actual.createdAt.slice(0, 4) !== String(year)
      ) {
        issues.push({
          file: actual.file,
          message:
            `Artifact ${item.id} is stored in ${year}, but its creation date belongs to ${actual.createdAt.slice(0, 4)}.`
        });
      }

      if (item.file !== basename(actual.file)) {
        issues.push({
          file: displayYearIndex,
          message:
            `Incorrect filename for ${item.id}; expected ${basename(actual.file)}.`
        });
      }

      if (item.status !== actual.status) {
        issues.push({
          file: displayYearIndex,
          message:
            `Status mismatch for ${item.id}; index says ${item.status}, artifact says ${actual.status}.`
        });
      }
    }
  }

  for (const record of records) {
    if (!indexedIds.has(record.id)) {
      issues.push({
        file: record.file,
        message:
          `Artifact ${record.id} is missing from its yearly registry index.`
      });
    }

    if (record.createdAt) {
      const year = Number(record.createdAt.slice(0, 4));

      if (!registeredYears.has(year)) {
        issues.push({
          file: record.file,
          message:
            `Creation year ${year} is missing from the root registry index.`
        });
      }
    }
  }

  return issues;
}

function extractApprovalField(
  section: string,
  field: string
): string | null {
  const escaped = field.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const match = section.match(
    new RegExp(`\\*\\*${escaped}:\\*\\*\\s*([^\\r\\n]+)`, "i")
  );

  if (!match) {
    return null;
  }

  const value = match[1].trim();

  if (
    !value ||
    value === "-" ||
    /^\[.*\]$/.test(value) ||
    /^YYYY-MM-DD$/i.test(value)
  ) {
    return null;
  }

  return value;
}

function validateApprovals(
  approvals: ArtifactRecord[],
  recordsById: Map<string, ArtifactRecord>
): ArtifactIssue[] {
  const issues: ArtifactIssue[] = [];

  for (const approval of approvals) {
    const addIssue = (message: string) => {
      issues.push({
        file: approval.file,
        message
      });
    };

    const prefix = approval.artifactType
      ? ARTIFACT_TYPE_PREFIXES[approval.artifactType]
      : undefined;

    if (!prefix) {
      addIssue(
        "Invalid or missing artifact_type in approval metadata."
      );
      continue;
    }

    if (
      !approval.artifactId ||
      !approval.artifactId.startsWith(`${prefix}-`)
    ) {
      addIssue(
        `artifact_id must use the ${prefix}-NNNN format for artifact_type ${approval.artifactType}.`
      );
      continue;
    }

    if (
      typeof approval.artifactVersion !== "number" ||
      !Number.isInteger(approval.artifactVersion) ||
      approval.artifactVersion < 1
    ) {
      addIssue(
        "artifact_version must be a positive integer."
      );
      continue;
    }

    const target = recordsById.get(approval.artifactId);

    if (!target) {
      addIssue(
        `Approval references missing artifact ${approval.artifactId}.`
      );
      continue;
    }

    if (target.version !== approval.artifactVersion) {
      addIssue(
        `Approval references version ${approval.artifactVersion} of ${approval.artifactId}, but the current artifact version is ${target.version}.`
      );
    }

    if (approval.status !== "approved") {
      continue;
    }

    const metadataApprover = approval.approver?.trim();

    const approvalRecordMatch = approval.content.match(
      /##\s*8\.\s*Approval record([\s\S]*?)(?=\n##\s|\s*$)/i
    );

    const recordSection = approvalRecordMatch?.[1] ?? "";

    const recordApprover = extractApprovalField(
      recordSection,
      "Approver"
    );

    const dateTime = extractApprovalField(
      recordSection,
      "Date and time"
    );

    const timezone = extractApprovalField(
      recordSection,
      "Timezone"
    );

    const decision = extractApprovalField(
      recordSection,
      "Decision"
    );

    if (!metadataApprover) {
      addIssue(
        "Approved records require a non-empty approver in metadata."
      );
    }

    if (!recordApprover || !dateTime || !timezone) {
      addIssue(
        "Approved records require approver, date and time, and timezone in the approval record section."
      );
    }

    if (
      !decision ||
      decision.toLowerCase() !== "approved"
    ) {
      addIssue(
        "The approval record decision must be Approved when status is approved."
      );
    }

    if (
      metadataApprover &&
      recordApprover &&
      metadataApprover !== recordApprover
    ) {
      addIssue(
        "The metadata approver does not match the approver in the approval record."
      );
    }
  }

  return issues;
}

export function validateArtifacts(
  projectDirectory: string,
  projectConfig?: unknown
): ArtifactValidationResult {
  const issues: ArtifactIssue[] = [];
  const allRecords: ArtifactRecord[] = [];
  const recordsById = new Map<string, ArtifactRecord>();
  let checked = 0;

  const configuredDefinitions = ARTIFACT_DEFINITIONS.map((definition) => {
    const config = isRecord(projectConfig) ? projectConfig : undefined;
    const artifacts = config && isRecord(config.artifacts) ? config.artifacts : undefined;
    const directories = artifacts && isRecord(artifacts.directories) ? artifacts.directories : undefined;
    const configKey: Record<string, string> = {
      CR: "change_requests",
      AB: "agent_backlog",
      CDR: "change_decisions",
      SPEC: "specifications",
      PLAN: "plans",
      TASK: "tasks",
      "TEST-PLAN": "test_plans",
      REVIEW: "reviews",
      APPROVAL: "approvals",
      REPORT: "reports"
    };
    let configuredDirectory = configKey[definition.prefix] ? directories?.[configKey[definition.prefix]] : undefined;
    let resolvedDirectory: string | undefined;
    if (definition.prefix === "PDR" && artifacts && isRecord(artifacts.decisions)) {
      const projectDecision = artifacts.decisions.project;
      if (isRecord(projectDecision)) {
        configuredDirectory = projectDecision.root;
        try {
          resolvedDirectory = resolveProjectRelativePath(projectDirectory, configuredDirectory);
        } catch {
          return definition;
        }
      }
    } else if (definition.prefix === "CDR" && artifacts && isRecord(artifacts.decisions)) {
      const changeDecision = artifacts.decisions.change;
      if (isRecord(changeDecision)) configuredDirectory = changeDecision.root;
    }
    if (configuredDirectory === undefined) return definition;
    try {
      resolvedDirectory ??= resolveArtifactDirectoryPath(projectDirectory, artifacts?.root, configuredDirectory);
      return { ...definition, directory: relative(projectDirectory, resolvedDirectory) };
    } catch {
      return definition;
    }
  });

  for (const definition of configuredDefinitions) {
    const directory = join(projectDirectory, definition.directory);
    const files = findMarkdownFiles(directory);
    const records: ArtifactRecord[] = [];

    for (const file of files) {
      checked++;

      const result = validateArtifactFile(
        file,
        definition,
        projectDirectory
      );

      issues.push(...result.issues);

      if (result.record) {
        records.push(result.record);
        allRecords.push(result.record);

        const existing = recordsById.get(result.record.id);

        if (existing) {
          issues.push({
            file: result.record.file,
            message: `Duplicate artifact ID ${result.record.id}; also used in ${existing.file}.`
          });
        } else {
          recordsById.set(result.record.id, result.record);
        }
      }
    }

        if (definition.prefix === "CR") {
      issues.push(
        ...validateYearlyRegistry(
          projectDirectory,
          definition,
          records
        )
      );
    } else if (definition.prefix === "AB") {
      issues.push(
        ...validateRegistry(
          projectDirectory,
          definition,
          records
        )
      );
    }
  }

  const approvalRecords = allRecords.filter(
    (record) => record.id.startsWith("APPROVAL-")
  );

  issues.push(
    ...validateApprovals(approvalRecords, recordsById)
  );

  if (projectConfig !== undefined) {
    issues.push(...validateWorkflowGates(allRecords, projectConfig));
  }

  for (const record of allRecords) {
    const references = [
      ...record.references,
      ...(record.content.match(ARTIFACT_REFERENCE_PATTERN) ?? []).map((id): ArtifactReference => ({
        id,
        field: "body"
      }))
    ];
    const seenReferences = new Set<string>();

    for (const reference of references) {
      const key = `${reference.field}:${reference.id}`;
      if (seenReferences.has(key) || reference.id === record.id) continue;
      seenReferences.add(key);

      const target = recordsById.get(reference.id);
      if (!target) {
        issues.push({
          file: record.file,
          message: `Reference ${reference.id} does not match an existing artifact.`
        });
        continue;
      }

      if (
        reference.expectedPrefixes &&
        !reference.expectedPrefixes.includes(target.prefix)
      ) {
        issues.push({
          file: record.file,
          message: `Reference ${reference.id} in ${reference.field} must target ${reference.expectedPrefixes.join(" or ")} artifact(s).`
        });
      }
    }
  }

  return {
    valid: issues.length === 0,
    checked,
    issues
  };
}
