import { Command } from "commander";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildArtifactCatalog } from "../core/catalog.js";
import { findProjectConfigPath, readProjectConfig, resolveSelectedProjectPath } from "../core/config.js";
import { validateConfig } from "../validation/config.js";

export function registerSearchCommand(program: Command): void {
  program
    .command("search <query>")
    .description("Search artifact metadata and contents")
    .option("-d, --directory <path>", "Project directory", process.cwd())
    .option("-t, --type <type>", "Limit results to an artifact type or ID prefix")
    .option("-s, --status <status>", "Limit results to an exact artifact status")
    .action((query: string, options: { directory: string; type?: string; status?: string }) => {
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
        const needle = query.toLocaleLowerCase();
        const normalizedType = options.type?.toLocaleLowerCase();
        const matches = buildArtifactCatalog(projectDirectory, projectConfig).filter((item) => {
          if (normalizedType && item.prefix.toLocaleLowerCase() !== normalizedType && item.type.toLocaleLowerCase() !== normalizedType) return false;
          if (options.status && item.status !== options.status) return false;
          const searchable = [item.id, item.type, item.title, item.status, item.path, ...item.references.map((reference) => reference.id)].join("\n");
          if (searchable.toLocaleLowerCase().includes(needle)) return true;
          return readFileSync(resolve(projectDirectory, item.path), "utf8").toLocaleLowerCase().includes(needle);
        });

        console.log(`\nSearch results (${matches.length})\n`);
        if (matches.length === 0) {
          console.log("No matching artifacts found.");
          return;
        }
        for (const item of matches) {
          console.log(`${item.id} — ${item.title}`);
          console.log(`  ${item.type} | ${item.status} | v${item.version} | ${item.path}`);
        }
      } catch (error) {
        console.error(`\nUnable to search artifacts: ${error instanceof Error ? error.message : String(error)}`);
        process.exitCode = 1;
      }
    });
}
