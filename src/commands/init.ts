import { Command, Option } from "commander";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { resolve } from "node:path";
import { detectProject, type ProjectType } from "../project/detect.js";
import { initializeProject } from "../installer/init.js";

type Agent = "codex" | "claude";

interface InitCommandOptions {
  template?: ProjectType;
  agents?: string;
  interface?: "cli" | "web";
  yes?: boolean;
}

interface ProjectFileMappings {
  projectFiles: Record<string, string>;
  agentInstructions: Record<string, string>;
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

async function collectProjectFileMappings(
  detection: ReturnType<typeof detectProject>,
  useDetectedDefaults: boolean,
  selectedAgents: Agent[]
): Promise<ProjectFileMappings> {
  const mappings: ProjectFileMappings = { projectFiles: {}, agentInstructions: {} };
  const collect = async (key: string, path: string, destination: Record<string, string>, field: string) => {
    const answer = useDetectedDefaults
      ? path
      : await ask(`Map ${path} to ${field} (enter - to omit)`, path);
    if (answer !== "-") destination[key] = answer;
  };

  for (const [key, path] of Object.entries(detection.projectFiles)) {
    await collect(key, path, mappings.projectFiles, `project_files.${key}`);
  }
  for (const [agent, path] of Object.entries(detection.agentInstructions)) {
    if (selectedAgents.includes(agent as Agent)) {
      await collect(agent, path, mappings.agentInstructions, `project_files.agent_instructions.${agent}`);
    }
  }
  return mappings;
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
    .description("Initialize codesdlc in the current project")
    .option(
      "--template <type>",
      "Project template: greenfield or brownfield"
    )
    .option(
      "--agents <agents>",
      "Comma-separated agents: codex,claude"
    )
    .addOption(new Option("--interface <type>", "Initialization interface: cli (web is reserved)").choices(["cli", "web"]))
    .option("-y, --yes", "Use defaults without interactive prompts")
    .action(async (options: InitCommandOptions) => {
      try {
        if (options.interface === "web") {
          throw new Error("The web interface is not available yet. Use --interface cli; web setup will retain the CLI workflow when implemented.");
        }
        const projectDirectory = resolve(process.cwd());
        const detection = detectProject(projectDirectory);

        console.log("\ncodesdlc initialization\n");
        console.log(`Project directory: ${projectDirectory}`);
        console.log("Interface: cli");
        console.log(`Detected project type: ${detection.type}`);

        if (detection.markers.length > 0) {
          console.log(
            `Detected project markers: ${detection.markers.join(", ")}`
          );
        }
        if (Object.keys(detection.projectFiles).length > 0) {
          console.log("Detected project files:");
          for (const [key, path] of Object.entries(detection.projectFiles)) console.log(`  ${key}: ${path}`);
        }
        if (Object.keys(detection.agentInstructions).length > 0) {
          console.log(`Detected agent instructions: ${Object.values(detection.agentInstructions).join(", ")}`);
        }
        if (detection.documentationPaths.length > 0) {
          console.log(`Detected documentation paths: ${detection.documentationPaths.join(", ")}`);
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
                "Which agents should codesdlc support? (codex,claude or both)",
                "both"
              ));

        const agents = parseAgents(
          agentsInput.toLowerCase() === "both"
            ? "codex,claude"
            : agentsInput
        );

        console.log(`Selected template: ${template}`);
        console.log(`Selected agents: ${agents.join(", ")}`);
        const projectFileMappings = await collectProjectFileMappings(detection, Boolean(options.yes), agents);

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
          agents,
          projectFileMappings
        });

        console.log("\nInitialization complete.\n");
        console.log(`Created: ${result.created.length} items`);
        console.log(`Updated managed files: ${result.updated.length}`);
        console.log(`Skipped existing items: ${result.skipped.length}`);

        if (result.skipped.length > 0) {
          console.log("\nExisting files were preserved:");
          for (const file of result.skipped) console.log(`  - ${file}`);
        }
        if (result.conflicts.length > 0) {
          console.log("\nAdapter/skill conflicts (preserved; review manually):");
          for (const file of result.conflicts) console.log(`  - ${file}`);
        }

        console.log("\nNext steps:");
        console.log("  1. Review PROJECT_RULES.md and sdlc/AGENT_RULES.md");
        console.log("  2. Review sdlc/config/codesdlc.yml");
        console.log("  3. Review the installed agent instructions and skills");
        console.log("  4. Run codesdlc validate");
      } catch (error) {
        const message =
          error instanceof Error ? error.message : String(error);

        console.error(`\nInitialization failed: ${message}`);
        process.exitCode = 1;
      }
    });
}
