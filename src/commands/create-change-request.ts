import { Command } from "commander";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { resolve } from "node:path";
import {
  createChangeRequest,
  type ChangeRequestInput
} from "../change-requests/create.js";

interface PromptSession {
  lines: AsyncIterator<string>;
}

async function ask(
  session: PromptSession,
  prompt: string
): Promise<string> {
  stdout.write(prompt);
  const line = await session.lines.next();

  if (line.done) {
    throw new Error("Input ended before the change request was completed.");
  }

  return line.value;
}

async function askLine(
  session: PromptSession,
  label: string,
  defaultValue = "",
  required = false
): Promise<string> {
  while (true) {
    const defaultHint = defaultValue ? ` [${defaultValue}]` : "";
    const answer = (await ask(session, `${label}${defaultHint}: `)).trim();
    const value = answer || defaultValue;

    if (value || !required) {
      return value;
    }

    console.log("This value is required.");
  }
}

async function askMultiline(
  session: PromptSession,
  label: string,
  required = false
): Promise<string> {
  console.log(`${label} (enter a blank line to finish):`);
  const lines: string[] = [];

  while (true) {
    const line = await ask(session, "> ");

    if (!line.trim()) {
      if (lines.length > 0 || !required) {
        break;
      }

      console.log("This value is required.");
      continue;
    }

    lines.push(line);
  }

  return lines.join("\n").trim();
}

async function collectInput(
  session: PromptSession
): Promise<ChangeRequestInput> {
  const title = await askLine(session, "Title", "", true);
  const requestedBy = await askLine(session, "Requested by", "", true);
  const priority = await askLine(session, "Priority", "medium");
  const type = await askLine(session, "Type", "feature");

  return {
    title,
    requestedBy,
    priority,
    type,
    originalRequest: await askMultiline(
      session,
      "Original request",
      true
    ),
    background: await askMultiline(session, "Background and motivation"),
    expectedOutcome: await askMultiline(session, "Expected outcome"),
    businessImpact: await askMultiline(session, "Business or user impact"),
    inScope: await askMultiline(session, "In scope"),
    outOfScope: await askMultiline(session, "Out of scope"),
    constraints: await askMultiline(session, "Constraints and preferences"),
    relatedDocuments: await askLine(
      session,
      "Related documents (optional)"
    ),
    relatedIssues: await askLine(session, "Related issues (optional)"),
    relatedDecisions: await askLine(
      session,
      "Related decisions (optional)"
    ),
    openQuestions: await askMultiline(session, "Open questions")
  };
}

export function registerCreateChangeRequestCommand(
  program: Command
): void {
  program
    .command("create-change-request")
    .description("Create a change request from the project template")
    .option(
      "-d, --directory <path>",
      "Project directory",
      process.cwd()
    )
    .action(async (options: { directory: string }) => {
      const projectDirectory = resolve(options.directory);
      const terminal = createInterface({ input: stdin, output: stdout });
      const session: PromptSession = {
        lines: terminal[Symbol.asyncIterator]()
      };

      try {
        console.log("\nCreate a NodeWeave change request\n");
        const input = await collectInput(session);
        const confirmation = await askLine(
          session,
          "Create this change request? (yes/no)",
          "yes"
        );

        if (!["yes", "y"].includes(confirmation.toLowerCase())) {
          console.log("Change-request creation cancelled.");
          return;
        }

        const created = createChangeRequest(projectDirectory, input);
        console.log(`\nCreated ${created.id}: ${created.filePath}`);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : String(error);
        console.error(`\nChange-request creation failed: ${message}`);
        process.exitCode = 1;
      } finally {
        terminal.close();
      }
    });
}
