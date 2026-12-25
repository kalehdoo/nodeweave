import { Command } from "commander";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { buildArtifactCatalog } from "../core/catalog.js";
import { findProjectConfigPath, readProjectConfig, resolveSelectedProjectPath } from "../core/config.js";
import { validateConfig } from "../validation/config.js";

export function registerShowCommand(program: Command): void {
  program
    .command("show <id>")
    .description("Display an artifact by ID")
    .option("-d, --directory <path>", "Project directory", process.cwd())
    .option("--related", "Show artifacts that this artifact references and artifacts that reference it")
    .action((id: string, options: { directory: string; related?: boolean }) => {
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
        const catalog = buildArtifactCatalog(projectDirectory, projectConfig);
        const matches = catalog.filter((item) => item.id === id);
        if (matches.length === 0) throw new Error(`Artifact ${id} was not found.`);
        if (matches.length > 1) throw new Error(`Artifact ID ${id} is duplicated at: ${matches.map((item) => item.path).join(", ")}`);
        const artifact = matches[0];
        console.log(`\n${artifact.id} — ${artifact.title}`);
        console.log(`Type: ${artifact.type} | Status: ${artifact.status} | Version: ${artifact.version}`);
        console.log(`File: ${artifact.path}\n`);
        process.stdout.write(readFileSync(join(projectDirectory, artifact.path), "utf8"));
        if (options.related) {
          const byId = new Map(catalog.map((item) => [item.id, item]));
          const outgoing = [...new Map(artifact.references.filter((reference) => reference.id !== artifact.id).map((reference) => [`${reference.id}:${reference.field}`, reference])).values()];
          const incoming = catalog.filter((item) => item.id !== artifact.id && item.references.some((reference) => reference.id === artifact.id));
          console.log("\nRelationships");
          console.log("Outgoing:");
          if (outgoing.length === 0) console.log("  None");
          for (const reference of outgoing) {
            const target = byId.get(reference.id);
            console.log(`  ${reference.field}: ${reference.id}${target ? ` — ${target.title}` : " — missing from catalog"}`);
          }
          console.log("Incoming:");
          if (incoming.length === 0) console.log("  None");
          for (const source of incoming) console.log(`  ${source.id} — ${source.title} (${source.path})`);
        }
      } catch (error) {
        console.error(`\nUnable to show artifact: ${error instanceof Error ? error.message : String(error)}`);
        process.exitCode = 1;
      }
    });
}
