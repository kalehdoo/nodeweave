import { Command } from "commander";
import { resolve } from "node:path";
import { existsSync } from "node:fs";
import { findProjectConfigPath, readProjectConfig } from "../core/config.js";
import { validateConfig } from "../validation/config.js";
import { validateArtifacts } from "../validation/artifacts.js";

export function registerArtifactValidationCommand(
  program: Command
): void {
  program
    .command("validate-artifacts")
    .description("Validate codesdlc artifacts and registry indexes")
    .option(
      "-d, --directory <path>",
      "Project directory",
      process.cwd()
    )
    .action((options: { directory: string }) => {
      const projectDirectory = resolve(options.directory);

      console.log("\ncodesdlc artifact validation\n");
      console.log(`Project: ${projectDirectory}`);

      const configPath = findProjectConfigPath(projectDirectory);
      let projectConfig: unknown;
      const configIssues = existsSync(configPath)
        ? validateConfig(configPath, projectDirectory).issues
        : [];
      if (existsSync(configPath) && configIssues.length === 0) {
        projectConfig = readProjectConfig(configPath);
      }

      const result = validateArtifacts(projectDirectory, projectConfig);
      const issues = [
        ...configIssues.map((issue) => ({ file: issue.path, message: issue.message })),
        ...result.issues
      ];

      console.log(`Artifacts checked: ${result.checked}`);

      if (issues.length === 0) {
        console.log("\nAll artifacts are valid.");
        return;
      }

      console.error(`\nFound ${issues.length} issue(s):\n`);

      for (const issue of issues) {
        console.error(`- ${issue.file}: ${issue.message}`);
      }

      console.error("\nArtifact validation failed.");
      process.exitCode = 1;
    });
}
