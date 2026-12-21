import { Command } from "commander";
import { resolve } from "node:path";
import { existsSync } from "node:fs";
import { validateConfig } from "../validation/config.js";
import { validateArtifacts } from "../validation/artifacts.js";

interface ValidateOptions {
  config: string;
  directory: string;
}

export function registerValidateCommand(program: Command): void {
  program
    .command("validate")
    .description("Validate NodeWeave configuration and artifacts")
    .option(
      "-c, --config <path>",
      "Path to NodeWeave YAML configuration",
      "sdlc/config/nodeweave.yml"
    )
    .option(
      "-d, --directory <path>",
      "Project directory",
      process.cwd()
    )
    .action((options: ValidateOptions) => {
      const projectDirectory = resolve(options.directory);
      const configPath = resolve(projectDirectory, options.config);

      console.log("\nNodeWeave validation\n");
      console.log(`Project: ${projectDirectory}`);

      let failed = false;

      console.log("\n1. Configuration validation");

      if (!existsSync(configPath)) {
        console.error(`Configuration file not found: ${configPath}`);
        failed = true;
      } else {
        const configResult = validateConfig(configPath);

        if (configResult.valid) {
          console.log("Configuration is valid.");
        } else {
          failed = true;
          for (const issue of configResult.issues) {
            console.error(`- ${issue.path}: ${issue.message}`);
          }
        }
      }

      console.log("\n2. Artifact validation");

      const artifactResult = validateArtifacts(projectDirectory);

      console.log(`Artifacts checked: ${artifactResult.checked}`);

      if (artifactResult.valid) {
        console.log("Artifacts and registry indexes are valid.");
      } else {
        failed = true;

        for (const issue of artifactResult.issues) {
          console.error(`- ${issue.file}: ${issue.message}`);
        }
      }

      if (failed) {
        console.error("\nNodeWeave validation failed.");
        process.exitCode = 1;
      } else {
        console.log("\nNodeWeave validation passed.");
      }
    });
}
