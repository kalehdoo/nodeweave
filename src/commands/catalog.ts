import { Command } from "commander";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { stringify } from "yaml";
import { buildArtifactCatalog } from "../core/catalog.js";
import { findProjectConfigPath, readProjectConfig, resolveProjectRelativePath, resolveSelectedProjectPath } from "../core/config.js";
import { writeRegistryTextFile } from "../core/registry.js";
import { validateConfig } from "../validation/config.js";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function registerCatalogCommand(program: Command): void {
  const catalog = program.command("catalog").description("Manage the generated artifact catalog");
  catalog
    .command("rebuild")
    .description("Rebuild the YAML artifact catalog from project artifacts")
    .option("-d, --directory <path>", "Project directory", process.cwd())
    .action((options: { directory: string }) => {
      const projectDirectory = resolve(options.directory);
      try {
        const configPath = resolveSelectedProjectPath(projectDirectory, findProjectConfigPath(projectDirectory));
        if (!existsSync(configPath)) throw new Error("Initialize codesdlc before rebuilding the catalog.");
        const validation = validateConfig(configPath, projectDirectory);
        if (!validation.valid) throw new Error(`Invalid config: ${validation.issues.map((issue) => `${issue.path}: ${issue.message}`).join("; ")}`);
        const config = readProjectConfig(configPath);
        const root = isRecord(config) ? config : {};
        const catalogConfig = isRecord(root.catalog) ? root.catalog : {};
        if (catalogConfig.enabled === false) throw new Error("Catalog generation is disabled in the project configuration.");
        const catalogPath = resolveProjectRelativePath(projectDirectory, catalogConfig.path ?? ".codesdlc/internal/artifact-catalog.yml");
        const artifacts = buildArtifactCatalog(projectDirectory, config);
        const output = { version: 1, generated_at: new Date().toISOString(), artifacts };
        writeRegistryTextFile(catalogPath, stringify(output));
        console.log(`Rebuilt catalog with ${artifacts.length} artifacts: ${resolve(projectDirectory, catalogPath)}`);
      } catch (error) {
        console.error(`\nCatalog rebuild failed: ${error instanceof Error ? error.message : String(error)}`);
        process.exitCode = 1;
      }
    });
}
