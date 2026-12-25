export function artifactIdPattern(prefix: string): RegExp {
  return new RegExp(`^${prefix}-(\\d{4,})$`);
}

export function artifactSequence(id: string, prefix: string): number | null {
  const match = id.match(artifactIdPattern(prefix));
  if (!match) return null;

  const sequence = Number(match[1]);
  return Number.isSafeInteger(sequence) && sequence > 0 ? sequence : null;
}

export function nextArtifactId(
  prefix: string,
  existingIds: Iterable<string>
): string {
  let highest = 0;
  for (const id of existingIds) {
    const sequence = artifactSequence(id, prefix);
    if (sequence !== null) highest = Math.max(highest, sequence);
  }

  return `${prefix}-${String(highest + 1).padStart(4, "0")}`;
}

export function assertArtifactId(
  id: unknown,
  prefix: string,
  context: string
): string {
  if (typeof id !== "string") {
    throw new Error(`${context} is missing an artifact ID.`);
  }

  if (id.startsWith(`${prefix}-`) && artifactSequence(id, prefix) === null) {
    throw new Error(`${context} contains an invalid artifact ID: ${id}`);
  }

  if (artifactSequence(id, prefix) === null) {
    throw new Error(`${context} contains an ID with the wrong prefix: ${id}`);
  }

  return id;
}
