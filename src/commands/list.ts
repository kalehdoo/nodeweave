import { Command } from "commander";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { findProjectConfigPath, readProjectConfig, resolveSelectedProjectPath } from "../core/config.js";
import { buildArtifactCatalog } from "../core/catalog.js";
import { validateConfig } from "../validation/config.js";

export function registerListCommand(program: Command): void {
  program
    .command("list")
    .description("List project artifacts")
    .option("-d, --directory <path>", "Project directory", process.cwd())
    .option("-t, --type <type>", "Filter by artifact type or ID prefix")
    .option("-s, --status <status>", "Filter by exact artifact status")
    .action((options: { directory: string; type?: string; status?: string }) => {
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
        const normalizedType = options.type?.toLowerCase();
        const items = buildArtifactCatalog(projectDirectory, projectConfig).filter((item) =>
          (!normalizedType || item.prefix.toLowerCase() === normalizedType || item.type.toLowerCase() === normalizedType) &&
          (!options.status || item.status === options.status)
        );

        console.log(`\nArtifacts (${items.length})\n`);
        if (items.length === 0) {
          console.log("No artifacts found.");
          return;
        }
        console.log("ID             STATUS             VERSION  TITLE");
        for (const item of items) {
          console.log(`${item.id.padEnd(14)} ${item.status.padEnd(18)} ${String(item.version).padEnd(8)} ${item.title}`);
          console.log(`  ${item.path}`);
        }
      } catch (error) {
        console.error(`\nUnable to list artifacts: ${error instanceof Error ? error.message : String(error)}`);
        process.exitCode = 1;
      }
    });
}
