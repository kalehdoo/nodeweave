import { existsSync, lstatSync, readFileSync, realpathSync } from "node:fs";
import { basename, isAbsolute, relative, resolve, sep } from "node:path";
import { parse } from "yaml";

export const DEFAULT_CONFIG_PATH = "sdlc/config/codesdlc.yml";

export function resolveProjectConfigPath(
  projectDirectory: string,
  configuredPath = DEFAULT_CONFIG_PATH
): string {
  return resolve(projectDirectory, configuredPath);
}

export function findProjectConfigPath(projectDirectory: string): string {
  const canonical = resolveProjectConfigPath(projectDirectory);
  if (existsSync(canonical)) return canonical;

  // Keep existing installations usable; never move or rewrite their config.
  const legacy = resolve(projectDirectory, "sdlc/config/nodeweave.yml");
  if (existsSync(legacy)) return legacy;
  return canonical;
}

export function readProjectConfig(configPath: string): unknown {
  return parse(readFileSync(configPath, "utf8"));
}

export interface ConfigPathIssue {
  path: string;
  message: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function resolvedThroughSymlinks(candidate: string): string {
  let cursor = resolve(candidate);
  const missingSegments: string[] = [];

  while (true) {
    try {
      lstatSync(cursor);
      return resolve(realpathSync(cursor), ...missingSegments);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      const parent = resolve(cursor, "..");
      if (parent === cursor) throw error;
      missingSegments.unshift(basename(cursor));
      cursor = parent;
    }
  }
}

function isWithin(root: string, candidate: string): boolean {
  const relativePath = relative(root, candidate);
  return relativePath === "" ||
    (!relativePath.startsWith(`..${sep}`) && relativePath !== ".." && !isAbsolute(relativePath));
}

function resolveWithin(root: string, base: string, configuredPath: unknown): string {
  if (typeof configuredPath !== "string" || !configuredPath.trim()) {
    throw new Error("path must be a non-empty string");
  }
  if (isAbsolute(configuredPath)) {
    throw new Error("absolute paths are not allowed; use a project-relative path");
  }

  const candidate = resolvedThroughSymlinks(resolve(base, configuredPath));
  if (!isWithin(root, candidate)) {
    throw new Error("resolved path escapes its allowed project directory (including through a symlink)");
  }
  return candidate;
}

export function resolveSelectedProjectPath(
  projectDirectory: string,
  selectedPath: string
): string {
  const projectRoot = realpathSync(projectDirectory);
  const candidate = resolvedThroughSymlinks(resolve(selectedPath));
  if (!isWithin(projectRoot, candidate)) {
    throw new Error("selected path resolves outside the project directory (including through a symlink)");
  }
  return candidate;
}

export function resolveProjectRelativePath(
  projectDirectory: string,
  configuredPath: unknown
): string {
  const projectRoot = realpathSync(projectDirectory);
  return resolveWithin(projectRoot, projectRoot, configuredPath);
}

export function resolveArtifactDirectoryPath(
  projectDirectory: string,
  artifactRootPath: unknown,
  configuredPath: unknown
): string {
  const projectRoot = realpathSync(projectDirectory);
  const artifactRoot = resolveWithin(projectRoot, projectRoot, artifactRootPath);
  if (typeof configuredPath !== "string" || !configuredPath.trim()) {
    throw new Error("path must be a non-empty string");
  }
  if (isAbsolute(configuredPath)) {
    throw new Error("absolute paths are not allowed; use a path relative to artifacts.root");
  }

  const normalizedArtifactRoot = resolve(projectRoot, artifactRootPath as string);
  const normalizedDirectory = resolve(projectRoot, configuredPath);
  const legacyProjectRelative = isWithin(normalizedArtifactRoot, normalizedDirectory);
  const candidate = legacyProjectRelative
    ? resolvedThroughSymlinks(normalizedDirectory)
    : resolvedThroughSymlinks(resolve(artifactRoot, configuredPath));

  if (!isWithin(projectRoot, candidate) || !isWithin(artifactRoot, candidate)) {
    throw new Error("resolved artifact directory escapes artifacts.root or the selected project (including through a symlink)");
  }
  return candidate;
}

export function validateProjectConfigPaths(
  projectDirectory: string,
  config: unknown
): ConfigPathIssue[] {
  const issues: ConfigPathIssue[] = [];
  let projectRoot: string;
  try {
    projectRoot = realpathSync(projectDirectory);
  } catch (error) {
    return [{ path: "/", message: `Unable to resolve project directory: ${error instanceof Error ? error.message : String(error)}` }];
  }

  const addProjectPath = (field: string, value: unknown) => {
    try {
      resolveWithin(projectRoot, projectRoot, value);
    } catch (error) {
      issues.push({ path: field, message: error instanceof Error ? error.message : String(error) });
    }
  };

  if (!isRecord(config)) return issues;

  const projectFiles = config.project_files;
  if (isRecord(projectFiles)) {
    for (const [key, value] of Object.entries(projectFiles)) {
      if (key === "agent_instructions" && isRecord(value)) {
        for (const [agent, path] of Object.entries(value)) {
          addProjectPath(`/project_files/agent_instructions/${agent}`, path);
        }
      } else {
        addProjectPath(`/project_files/${key}`, value);
      }
    }
  }

  const documentation = config.documentation;
  if (isRecord(documentation)) {
    for (const key of ["root", "project_rules", "agent_rules", "product", "design", "architecture"]) {
      if (key in documentation) addProjectPath(`/documentation/${key}`, documentation[key]);
    }
    for (const group of ["files", "directories"]) {
      const paths = documentation[group];
      if (isRecord(paths)) {
        for (const [key, value] of Object.entries(paths)) {
          addProjectPath(`/documentation/${group}/${key}`, value);
        }
      }
    }
  }

  const artifacts = config.artifacts;
  let artifactRoot: unknown;
  if (isRecord(artifacts)) {
    artifactRoot = artifacts.root;
    try {
      artifactRoot = resolveProjectRelativePath(projectDirectory, artifacts.root);
    } catch (error) {
      issues.push({ path: "/artifacts/root", message: error instanceof Error ? error.message : String(error) });
      artifactRoot = undefined;
    }

    const directories = artifacts.directories;
    if (artifactRoot && isRecord(directories)) {
      for (const [key, value] of Object.entries(directories)) {
        try {
          resolveArtifactDirectoryPath(projectDirectory, artifacts.root, value);
        } catch (error) {
          issues.push({ path: `/artifacts/directories/${key}`, message: error instanceof Error ? error.message : String(error) });
        }
      }
    }

    const decisions = artifacts.decisions;
    if (isRecord(decisions)) {
      if (typeof decisions.root === "string") {
        addProjectPath("/artifacts/decisions/root", decisions.root);
      }
      for (const key of ["project", "change"]) {
        const location = decisions[key];
        if (!isRecord(location)) continue;
        try {
          if (key === "project") resolveProjectRelativePath(projectDirectory, location.root);
          else resolveArtifactDirectoryPath(projectDirectory, artifacts.root, location.root);
        } catch (error) {
          issues.push({ path: `/artifacts/decisions/${key}/root`, message: error instanceof Error ? error.message : String(error) });
        }
      }
    }
  }

  const catalog = config.catalog;
  if (isRecord(catalog) && "path" in catalog) addProjectPath("/catalog/path", catalog.path);

  return issues;
}
