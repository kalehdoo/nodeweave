import { Command } from "commander";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { resolve } from "node:path";
import { detectProject, type ProjectType } from "../project/detect.js";
import { initializeProject } from "../installer/init.js";

type Agent = "codex" | "claude";

interface InitCommandOptions {
  template?: ProjectType;
  agents?: string;
  yes?: boolean;
}

async function ask(
  question: string,
  defaultValue: string
): Promise<string> {
  const terminal = createInterface({ input: stdin, output: stdout });

  try {
    const answer = await terminal.question(
      `${question} [${defaultValue}]: `
    );
    return answer.trim() || defaultValue;
  } finally {
    terminal.close();
  }
}

function parseAgents(value: string): Agent[] {
  const agents = value
    .split(",")
    .map((agent) => agent.trim().toLowerCase())
    .filter(Boolean);

  const invalid = agents.filter(
    (agent) => agent !== "codex" && agent !== "claude"
  );

  if (invalid.length > 0) {
    throw new Error(
      `Unsupported agent(s): ${invalid.join(", ")}. Use codex, claude, or both.`
    );
  }

  const unique = [...new Set(agents)] as Agent[];

  if (unique.length === 0) {
    throw new Error("Select at least one agent.");
  }

  return unique;
}

export function registerInitCommand(program: Command): void {
  program
    .command("init")
    .description("Initialize NodeWeave in the current project")
    .option(
      "--template <type>",
      "Project template: greenfield or brownfield"
    )
    .option(
      "--agents <agents>",
      "Comma-separated agents: codex,claude"
    )
    .option("-y, --yes", "Use defaults without interactive prompts")
    .action(async (options: InitCommandOptions) => {
      try {
        const projectDirectory = resolve(process.cwd());
        const detection = detectProject(projectDirectory);

        console.log("\nNodeWeave initialization\n");
        console.log(`Project directory: ${projectDirectory}`);
        console.log(`Detected project type: ${detection.type}`);

        if (detection.markers.length > 0) {
          console.log(
            `Detected project markers: ${detection.markers.join(", ")}`
          );
        }

        const template =
          options.template ??
          (options.yes
            ? detection.type
            : await ask(
                "Choose project template (greenfield/brownfield)",
                detection.type
              ));

        if (template !== "greenfield" && template !== "brownfield") {
          throw new Error(
            "Invalid template. Choose greenfield or brownfield."
          );
        }

        const agentsInput =
          options.agents ??
          (options.yes
            ? "codex,claude"
            : await ask(
                "Which agents should NodeWeave support? (codex,claude or both)",
                "both"
              ));

        const agents = parseAgents(
          agentsInput.toLowerCase() === "both"
            ? "codex,claude"
            : agentsInput
        );

        console.log(`\nSelected template: ${template}`);
        console.log(`Selected agents: ${agents.join(", ")}`);

        if (!options.yes) {
          const confirmation = await ask(
            "Proceed with initialization? (yes/no)",
            "yes"
          );

          if (!["yes", "y"].includes(confirmation.toLowerCase())) {
            console.log("Initialization cancelled.");
            return;
          }
        }

        const result = initializeProject(projectDirectory, {
          template,
          agents
        });

        console.log("\nInitialization complete.\n");
        console.log(`Created: ${result.created.length} items`);
        console.log(`Skipped existing items: ${result.skipped.length}`);

        if (result.skipped.length > 0) {
          console.log("\nExisting files were preserved:");
          for (const file of result.skipped) {
            console.log(`  - ${file}`);
          }
        }

        console.log("\nNext steps:");
        console.log("  1. Review PROJECT_RULES.md and sdlc/AGENT_RULES.md");
        console.log("  2. Review sdlc/config/nodeweave.yml");
        console.log("  3. Review the installed agent instructions and skills");
        console.log("  4. Run nodeweave validate when validation is available");
      } catch (error) {
        const message =
          error instanceof Error ? error.message : String(error);

        console.error(`\nInitialization failed: ${message}`);
        process.exitCode = 1;
      }
    });
}
