#!/usr/bin/env node

import { Command } from "commander";
import { createRequire } from "node:module";
import { registerInitCommand } from "./commands/init.js";
import { registerValidateCommand } from "./commands/validate.js";
import { registerArtifactValidationCommand } from "./commands/validate-artifacts.js";
import { registerCreateChangeRequestCommand } from "./commands/create-change-request.js";

const require = createRequire(import.meta.url);

const packageJson = require("../package.json") as {
  version: string;
  description: string;
};

const program = new Command();

program
  .name("nodeweave")
  .description(packageJson.description)
  .version(packageJson.version, "-v, --version")
  .showHelpAfterError();

registerInitCommand(program);
registerCreateChangeRequestCommand(program);
registerValidateCommand(program);
registerArtifactValidationCommand(program);

program.parse(process.argv);
