import {
  ARTIFACT_REFERENCE_PATTERN,
  ARTIFACT_TYPE_PREFIXES
} from "./artifact-definitions.js";

export interface ArtifactReference {
  id: string;
  field: string;
  expectedPrefixes?: string[];
}

const FIELD_PREFIXES: Record<string, string[]> = {
  change_request: ["CR"],
  specification: ["SPEC"],
  plan: ["PLAN"],
  implementation_plan: ["PLAN"],
  task: ["TASK"],
  tasks: ["TASK"],
  test_plan: ["TEST-PLAN"],
  review: ["REVIEW"],
  reviews: ["REVIEW"],
  approval: ["APPROVAL"],
  approvals: ["APPROVAL"],
  report: ["REPORT"],
  reports: ["REPORT"],
  project_decision: ["PDR"],
  project_decisions: ["PDR"],
  change_decision: ["CDR"],
  change_decisions: ["CDR"],
  decisions: ["CDR", "PDR"],
  supersedes: ["PDR", "CDR"],
  superseded_by: ["PDR", "CDR"]
};

function expectedPrefixes(field: string, metadata: Record<string, unknown>): string[] | undefined {
  if ((field === "supersedes" || field === "superseded_by") && typeof metadata.id === "string") {
    const ownDecisionPrefix = /^(PDR|CDR)-/.exec(metadata.id)?.[1];
    return ownDecisionPrefix ? [ownDecisionPrefix] : FIELD_PREFIXES[field];
  }
  if (field === "artifact_id" && typeof metadata.artifact_type === "string") {
    const prefix = ARTIFACT_TYPE_PREFIXES[metadata.artifact_type];
    return prefix ? [prefix] : undefined;
  }
  return FIELD_PREFIXES[field];
}

function collectIds(value: unknown, field: string, expected: string[] | undefined, references: ArtifactReference[]): void {
  if (typeof value === "string") {
    for (const id of value.match(ARTIFACT_REFERENCE_PATTERN) ?? []) {
      references.push({ id, field, expectedPrefixes: expected });
    }
    return;
  }

  if (Array.isArray(value)) {
    for (const item of value) collectIds(item, field, expected, references);
    return;
  }

  if (typeof value === "object" && value !== null) {
    for (const [key, nested] of Object.entries(value)) {
      const nestedExpected = FIELD_PREFIXES[key] ?? expected;
      collectIds(nested, key, nestedExpected, references);
    }
  }
}

export function extractArtifactReferences(metadata: unknown): ArtifactReference[] {
  if (typeof metadata !== "object" || metadata === null || Array.isArray(metadata)) {
    return [];
  }

  const record = metadata as Record<string, unknown>;
  const references: ArtifactReference[] = [];
  for (const [field, value] of Object.entries(record)) {
    if (
      field === "change_request" ||
      field === "specification" ||
      field === "plan" ||
      field === "test_plan" ||
      field === "parent" ||
      field === "parent_id" ||
      field === "artifact_id" ||
      field === "references" ||
      field === "related_artifacts" ||
      field === "supersedes" ||
      field === "superseded_by"
    ) {
      collectIds(value, field, expectedPrefixes(field, record), references);
    }
  }
  return references;
}
