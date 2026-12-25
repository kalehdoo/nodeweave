#!/usr/bin/env node

import { Command } from "commander";
import { createRequire } from "node:module";
import { registerInitCommand } from "./commands/init.js";
import { registerValidateCommand } from "./commands/validate.js";
import { registerArtifactValidationCommand } from "./commands/validate-artifacts.js";
import { registerCreateChangeRequestCommand } from "./commands/create-change-request.js";
import { registerCreateDecisionRecordCommand } from "./commands/create-decision-record.js";
import { registerListCommand } from "./commands/list.js";
import { registerShowCommand } from "./commands/show.js";
import { registerSearchCommand } from "./commands/search.js";
import { registerStatusCommand } from "./commands/status.js";
import { registerCreateArtifactCommand } from "./commands/create-artifact.js";
import { registerCatalogCommand } from "./commands/catalog.js";

const require = createRequire(import.meta.url);

const packageJson = require("../package.json") as {
  version: string;
  description: string;
};

const program = new Command();

program
  .name("codesdlc")
  .description(packageJson.description)
  .version(packageJson.version, "-v, --version")
  .showHelpAfterError();

registerInitCommand(program);
registerCreateChangeRequestCommand(program);
registerCreateDecisionRecordCommand(program);
registerValidateCommand(program);
registerArtifactValidationCommand(program);
registerListCommand(program);
registerShowCommand(program);
registerSearchCommand(program);
registerStatusCommand(program);
registerCreateArtifactCommand(program);
registerCatalogCommand(program);

program.parse(process.argv);
