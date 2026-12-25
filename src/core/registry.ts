import { existsSync, mkdirSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { dirname } from "node:path";
import { stringify } from "yaml";

export interface RegistryYearEntry {
  year: number;
  path: string;
}

export interface RootRegistry {
  version: 1;
  years: RegistryYearEntry[];
}

export interface YearRegistry<T = unknown> {
  version: 1;
  year: number;
  items: T[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidYear(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 2000 && value <= 9999;
}

export function isRootRegistry(value: unknown): value is RootRegistry {
  if (!isRecord(value) || value.version !== 1 || !Array.isArray(value.years)) return false;

  const seen = new Set<number>();
  for (const entry of value.years) {
    if (!isRecord(entry) || !isValidYear(entry.year) || entry.path !== `${entry.year}/index.yml` || seen.has(entry.year)) {
      return false;
    }
    seen.add(entry.year);
  }
  return true;
}

export function isYearRegistry(value: unknown, expectedYear?: number): value is YearRegistry {
  return isRecord(value) &&
    value.version === 1 &&
    isValidYear(value.year) &&
    (expectedYear === undefined || value.year === expectedYear) &&
    Array.isArray(value.items);
}

export function createRootRegistry(): RootRegistry {
  return { version: 1, years: [] };
}

export function createYearRegistry<T = unknown>(year: number, items: T[] = []): YearRegistry<T> {
  if (!isValidYear(year)) throw new Error(`Invalid registry year: ${year}.`);
  return { version: 1, year, items };
}

export function registerYear(root: RootRegistry, year: number): void {
  if (!isValidYear(year)) throw new Error(`Invalid registry year: ${year}.`);
  if (!root.years.some((entry) => entry.year === year)) {
    root.years.push({ year, path: `${year}/index.yml` });
    root.years.sort((left, right) => left.year - right.year);
  }
}

export function writeRegistryTextFile(path: string, content: string): void {
  mkdirSync(dirname(path), { recursive: true });
  const temporaryPath = `${path}.${process.pid}.${randomUUID()}.tmp`;

  try {
    writeFileSync(temporaryPath, content, { encoding: "utf8", flag: "wx" });
    renameSync(temporaryPath, path);
  } finally {
    if (existsSync(temporaryPath)) unlinkSync(temporaryPath);
  }
}

export function writeRegistryFile(path: string, registry: unknown): void {
  writeRegistryTextFile(path, stringify(registry));
}
