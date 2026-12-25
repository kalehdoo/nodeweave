export interface ArtifactDefinition {
  readonly type: string;
  readonly directory: string;
  readonly prefix: string;
  readonly statuses: readonly string[];
  readonly requiredReferences?: readonly string[];
  readonly requiredReferenceCollections?: readonly string[];
}

export const ARTIFACT_DEFINITIONS: readonly ArtifactDefinition[] = [
  {
    type: "change_request",
    directory: "sdlc/registry/change-requests",
    prefix: "CR",
    statuses: ["open", "in_progress", "closed"]
  },
  {
    type: "agent_backlog_item",
    directory: "sdlc/registry/agent-backlog",
    prefix: "AB",
    statuses: ["open", "accepted", "closed", "rejected"]
  },
  {
    type: "change_decision_record",
    directory: "sdlc/decisions",
    prefix: "CDR",
    statuses: ["proposed", "accepted", "rejected", "superseded"]
  },
  {
    type: "specification",
    directory: "sdlc/specifications",
    prefix: "SPEC",
    statuses: ["draft", "in_review", "changes_requested", "approved", "superseded", "rejected"],
    requiredReferences: ["change_request"]
  },
  {
    type: "implementation_plan",
    directory: "sdlc/plans",
    prefix: "PLAN",
    statuses: ["draft", "in_review", "approved", "superseded"],
    requiredReferences: ["change_request", "specification"]
  },
  {
    type: "task",
    directory: "sdlc/tasks",
    prefix: "TASK",
    statuses: ["todo", "in_progress", "blocked", "in_review", "completed", "cancelled"],
    requiredReferences: ["specification", "plan"]
  },
  {
    type: "test_plan",
    directory: "sdlc/test-plans",
    prefix: "TEST-PLAN",
    statuses: ["draft", "in_review", "approved", "superseded"],
    requiredReferences: ["specification"]
  },
  {
    type: "review",
    directory: "sdlc/reviews",
    prefix: "REVIEW",
    statuses: ["in_progress", "completed"],
    requiredReferences: ["change_request", "specification"]
  },
  {
    type: "approval",
    directory: "sdlc/approvals",
    prefix: "APPROVAL",
    statuses: ["pending", "approved", "rejected", "changes_requested"]
  },
  {
    type: "implementation_report",
    directory: "sdlc/reports",
    prefix: "REPORT",
    statuses: ["draft", "final"],
    requiredReferenceCollections: ["related_artifacts"]
  },
  {
    type: "project_decision_record",
    directory: "docs/decisions",
    prefix: "PDR",
    statuses: ["proposed", "accepted", "rejected", "superseded"]
  }
];

export const ARTIFACT_TYPE_PREFIXES = Object.fromEntries(
  ARTIFACT_DEFINITIONS.map(({ type, prefix }) => [type, prefix])
) as Readonly<Record<string, string>>;

export const ARTIFACT_REFERENCE_PATTERN =
  /\b(?:CR|AB|CDR|SPEC|PLAN|TASK|TEST-PLAN|PDR|REPORT|REVIEW|APPROVAL)-\d{4,}\b/g;
