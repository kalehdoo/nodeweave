import type { ArtifactReference } from "./relationships.js";

export interface WorkflowArtifact {
  id: string;
  prefix: string;
  status: string;
  version: number;
  file: string;
  artifactId?: string;
  artifactVersion?: number;
  approvalStage?: string;
  references: ArtifactReference[];
}

export interface WorkflowGateIssue {
  file: string;
  message: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stageRequiresHumanApproval(workflow: Record<string, unknown>, stage: string): boolean {
  const config = workflow[stage];
  return isRecord(config) && config.require_human_approval === true;
}

function hasApproval(
  target: WorkflowArtifact,
  stage: string,
  artifacts: WorkflowArtifact[]
): boolean {
  return artifacts.some((record) =>
    record.prefix === "APPROVAL" &&
    record.status === "approved" &&
    record.artifactId === target.id &&
    record.artifactVersion === target.version &&
    record.approvalStage === stage
  );
}

export function validateWorkflowGates(
  artifacts: WorkflowArtifact[],
  config: unknown
): WorkflowGateIssue[] {
  if (!isRecord(config) || !isRecord(config.workflow)) return [];

  const workflow = config.workflow;
  const issues: WorkflowGateIssue[] = [];
  const approvedTargets = [
    { prefix: "SPEC", stage: "specification" },
    { prefix: "PLAN", stage: "implementation_plan" },
    { prefix: "TEST-PLAN", stage: "test_plan" }
  ];

  for (const rule of approvedTargets) {
    if (!stageRequiresHumanApproval(workflow, rule.stage)) continue;

    for (const artifact of artifacts) {
      if (artifact.prefix !== rule.prefix || artifact.status !== "approved") continue;
      if (!hasApproval(artifact, rule.stage, artifacts)) {
        issues.push({
          file: artifact.file,
          message: `Workflow requires an approved ${rule.stage} approval for ${artifact.id} version ${artifact.version}.`
        });
      }
    }
  }

  const implementation = workflow.implementation;
  if (!isRecord(implementation) || implementation.require_approved_readiness !== true) {
    return issues;
  }

  const activeTasks = artifacts.filter(
    (artifact) => artifact.prefix === "TASK" &&
      ["in_progress", "in_review", "completed"].includes(artifact.status)
  );

  for (const task of activeTasks) {
    for (const requiredField of ["specification", "plan"]) {
      const reference = task.references.find((item) => item.field === requiredField);
      const target = reference && artifacts.find((item) => item.id === reference.id);
      if (!target || target.status !== "approved") {
        issues.push({
          file: task.file,
          message: `Implementation readiness requires TASK ${task.id} to reference an approved ${requiredField}.`
        });
      }
    }
  }

  if (activeTasks.length > 0) {
    const approvedTestPlans = artifacts.filter(
      (artifact) => artifact.prefix === "TEST-PLAN" && artifact.status === "approved"
    );
    if (approvedTestPlans.length === 0) {
      issues.push({
        file: activeTasks[0].file,
        message: "Implementation readiness requires an approved test plan before implementation starts."
      });
    }
  }

  return issues;
}
