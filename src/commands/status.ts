import { Command } from "commander";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { buildArtifactCatalog } from "../core/catalog.js";
import { findProjectConfigPath, readProjectConfig, resolveSelectedProjectPath } from "../core/config.js";
import { validateConfig } from "../validation/config.js";
import { validateWorkflowGates } from "../core/workflow-gates.js";

export function registerStatusCommand(program: Command): void {
  program
    .command("status")
    .description("Summarize artifact workflow status")
    .option("-d, --directory <path>", "Project directory", process.cwd())
    .option("-t, --type <type>", "Limit the summary to an artifact type or ID prefix")
    .action((options: { directory: string; type?: string }) => {
      const projectDirectory = resolve(options.directory);
      try {
        const configPath = findProjectConfigPath(projectDirectory);
        let projectConfig: unknown;
        if (existsSync(configPath)) {
          resolveSelectedProjectPath(projectDirectory, configPath);
          const validation = validateConfig(configPath, projectDirectory);
          if (!validation.valid) {
            throw new Error(`Invalid config: ${validation.issues.map((issue) => `${issue.path}: ${issue.message}`).join("; ")}`);
          }
          projectConfig = readProjectConfig(configPath);
        }
        const allItems = buildArtifactCatalog(projectDirectory, projectConfig);
        const normalizedType = options.type?.toLocaleLowerCase();
        const items = allItems.filter((item) =>
          !normalizedType || item.prefix.toLocaleLowerCase() === normalizedType || item.type.toLocaleLowerCase() === normalizedType
        );
        const counts = new Map<string, number>();
        for (const item of items) counts.set(item.status, (counts.get(item.status) ?? 0) + 1);
        const gateIssues = validateWorkflowGates(allItems.map((item) => ({
          id: item.id,
          prefix: item.prefix,
          status: item.status,
          version: item.version,
          file: item.path,
          artifactId: item.artifactId,
          artifactVersion: item.artifactVersion,
          approvalStage: item.approvalStage,
          references: item.references
        })), projectConfig);

        console.log(`\nArtifact status (${items.length} total)\n`);
        if (counts.size === 0) {
          console.log("No artifacts found.");
          return;
        }
        for (const [status, count] of [...counts.entries()].sort(([a], [b]) => a.localeCompare(b))) {
          console.log(`${status.padEnd(20)} ${count}`);
        }
        if (gateIssues.length === 0) {
          console.log("\nWorkflow readiness: no blocking gate issues.");
        } else {
          console.log(`\nWorkflow readiness: blocked (${gateIssues.length} issue(s)).`);
          for (const issue of gateIssues) console.log(`- ${issue.file}: ${issue.message}`);
          process.exitCode = 1;
        }
      } catch (error) {
        console.error(`\nUnable to summarize artifact status: ${error instanceof Error ? error.message : String(error)}`);
        process.exitCode = 1;
      }
    });
}
