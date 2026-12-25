import { Command } from "commander";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { resolve } from "node:path";
import { createDecisionRecord, type DecisionRecordType } from "../decisions/create.js";

async function askRequired(terminal: ReturnType<typeof createInterface>, label: string, defaultValue = ""): Promise<string> {
  while (true) {
    const suffix = defaultValue ? ` [${defaultValue}]` : "";
    const value = (await terminal.question(`${label}${suffix}: `)).trim() || defaultValue;
    if (value) return value;
    console.log("This value is required.");
  }
}

async function askMultiline(terminal: ReturnType<typeof createInterface>, label: string): Promise<string> {
  console.log(`${label} (enter a blank line to finish):`);
  const lines: string[] = [];
  while (true) {
    const line = await terminal.question("> ");
    if (!line.trim()) {
      if (lines.length) return lines.join("\n").trim();
      console.log("This value is required.");
      continue;
    }
    lines.push(line);
  }
}

export function registerCreateDecisionRecordCommand(program: Command): void {
  program
    .command("create-decision-record")
    .description("Create a project or change decision record from its template")
    .requiredOption("--type <pdr|cdr>", "Decision record type")
    .option("-d, --directory <path>", "Project directory", process.cwd())
    .action(async (options: { type: string; directory: string }) => {
      if (options.type !== "pdr" && options.type !== "cdr") {
        console.error("Decision record type must be pdr or cdr.");
        process.exitCode = 1;
        return;
      }

      const terminal = createInterface({ input: stdin, output: stdout });
      try {
        const type = options.type as DecisionRecordType;
        const title = await askRequired(terminal, "Title");
        const createdBy = await askRequired(terminal, "Created by");
        const changeRequest = type === "cdr" ? await askRequired(terminal, "Change request ID") : undefined;
        const context = await askMultiline(terminal, "Context");
        const decision = await askMultiline(terminal, "Decision");
        const consequences = await askMultiline(terminal, "Consequences");
        const confirmation = (await askRequired(terminal, "Create this decision record? (yes/no)", "yes")).toLowerCase();
        if (confirmation !== "yes" && confirmation !== "y") {
          console.log("Decision-record creation cancelled.");
          return;
        }

        const created = createDecisionRecord(resolve(options.directory), type, {
          title,
          createdBy,
          changeRequest,
          context,
          decision,
          consequences
        });
        console.log(`\nCreated ${created.id}: ${created.filePath}`);
      } catch (error) {
        console.error(`\nDecision-record creation failed: ${error instanceof Error ? error.message : String(error)}`);
        process.exitCode = 1;
      } finally {
        terminal.close();
      }
    });
}
