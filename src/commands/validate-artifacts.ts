import { Command } from "commander";
import { resolve } from "node:path";
import { validateArtifacts } from "../validation/artifacts.js";

export function registerArtifactValidationCommand(
  program: Command
): void {
  program
    .command("validate-artifacts")
    .description("Validate NodeWeave artifacts and registry indexes")
    .option(
      "-d, --directory <path>",
      "Project directory",
      process.cwd()
    )
    .action((options: { directory: string }) => {
      const projectDirectory = resolve(options.directory);

      console.log("\nNodeWeave artifact validation\n");
      console.log(`Project: ${projectDirectory}`);

      const result = validateArtifacts(projectDirectory);

      console.log(`Artifacts checked: ${result.checked}`);

      if (result.valid) {
        console.log("\nAll artifacts are valid.");
        return;
      }

      console.error(`\nFound ${result.issues.length} issue(s):\n`);

      for (const issue of result.issues) {
        console.error(`- ${issue.file}: ${issue.message}`);
      }

      console.error("\nArtifact validation failed.");
      process.exitCode = 1;
    });
}
