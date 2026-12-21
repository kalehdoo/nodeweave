import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Ajv2020 } from "ajv/dist/2020.js";
import { parse } from "yaml";
import { getFrameworkRoot } from "../utils/paths.js";

export interface ValidationIssue {
  path: string;
  message: string;
}

export interface ConfigValidationResult {
  valid: boolean;
  configPath: string;
  issues: ValidationIssue[];
}

export function validateConfig(
  configFile: string
): ConfigValidationResult {
  const configPath = resolve(configFile);
  const schemaPath = resolve(
    getFrameworkRoot(),
    "schemas/nodeweave.schema.json"
  );

  const issues: ValidationIssue[] = [];

  let config: unknown;
  let schema: object;

  try {
    const content = readFileSync(configPath, "utf8");
    config = parse(content);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : String(error);

    return {
      valid: false,
      configPath,
      issues: [
        {
          path: configPath,
          message: `Unable to read or parse YAML: ${message}`
        }
      ]
    };
  }

  try {
    schema = JSON.parse(readFileSync(schemaPath, "utf8")) as object;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : String(error);

    return {
      valid: false,
      configPath,
      issues: [
        {
          path: schemaPath,
          message: `Unable to load JSON Schema: ${message}`
        }
      ]
    };
  }

  const ajv = new Ajv2020({
  allErrors: true,
  strict: false
});


  try {
    const validate = ajv.compile(schema);
    const valid = validate(config);

    if (!valid && validate.errors) {
      for (const error of validate.errors) {
        issues.push({
          path: error.instancePath || "/",
          message: `${error.message ?? "Invalid value"}${
            error.params
              ? ` (${JSON.stringify(error.params)})`
              : ""
          }`
        });
      }
    }

    return {
      valid: Boolean(valid),
      configPath,
      issues
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : String(error);

    return {
      valid: false,
      configPath,
      issues: [
        {
          path: schemaPath,
          message: `Schema validation could not run: ${message}`
        }
      ]
    };
  }
}
