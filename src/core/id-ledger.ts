import { existsSync, mkdirSync, readFileSync, rmdirSync } from "node:fs";
import { join } from "node:path";
import { parse, stringify } from "yaml";
import { nextArtifactId } from "./artifact-ids.js";
import { writeRegistryTextFile } from "./registry.js";

interface IdLedger {
  version: 1;
  reserved: Record<string, string[]>;
}

function parseLedger(path: string): IdLedger {
  if (!existsSync(path)) return { version: 1, reserved: {} };
  const data = parse(readFileSync(path, "utf8")) as unknown;
  if (typeof data !== "object" || data === null || Array.isArray(data)) throw new Error(`Invalid ID ledger at ${path}: expected a YAML object.`);
  const value = data as Record<string, unknown>;
  if (value.version !== 1 || typeof value.reserved !== "object" || value.reserved === null || Array.isArray(value.reserved)) {
    throw new Error(`Invalid ID ledger at ${path}: unsupported version or reserved map.`);
  }
  const reserved: Record<string, string[]> = {};
  for (const [prefix, ids] of Object.entries(value.reserved as Record<string, unknown>)) {
    if (!Array.isArray(ids) || ids.some((id) => typeof id !== "string")) throw new Error(`Invalid ID ledger at ${path}: reserved IDs for ${prefix} must be strings.`);
    reserved[prefix] = ids as string[];
  }
  return { version: 1, reserved };
}

export function reserveNextArtifactId(projectDirectory: string, prefix: string, observedIds: Iterable<string>): string {
  const ledgerDirectory = join(projectDirectory, ".codesdlc", "internal");
  const ledgerPath = join(ledgerDirectory, "id-ledger.yml");
  const lockPath = join(ledgerDirectory, ".id-ledger.lock");
  mkdirSync(ledgerDirectory, { recursive: true });
  try {
    mkdirSync(lockPath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") throw new Error(`Another artifact ID allocation is active. If none is active, remove ${lockPath}.`);
    throw error;
  }

  try {
    const ledger = parseLedger(ledgerPath);
    const reserved = ledger.reserved[prefix] ?? [];
    const id = nextArtifactId(prefix, [...observedIds, ...reserved]);
    ledger.reserved[prefix] = [...new Set([...reserved, id])].sort();
    writeRegistryTextFile(ledgerPath, stringify(ledger));
    return id;
  } finally {
    rmdirSync(lockPath);
  }
}
