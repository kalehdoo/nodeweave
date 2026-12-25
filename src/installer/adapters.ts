export interface AgentAdapter {
  readonly name: "codex" | "claude";
  readonly instructionTemplate: "AGENTS.md" | "CLAUDE.md";
  readonly instructionPath: "AGENTS.md" | "CLAUDE.md";
  readonly skillsDirectory: ".agents/skills" | ".claude/skills";
}

export const AGENT_ADAPTERS: Readonly<Record<AgentAdapter["name"], AgentAdapter>> = {
  codex: {
    name: "codex",
    instructionTemplate: "AGENTS.md",
    instructionPath: "AGENTS.md",
    skillsDirectory: ".agents/skills"
  },
  claude: {
    name: "claude",
    instructionTemplate: "CLAUDE.md",
    instructionPath: "CLAUDE.md",
    skillsDirectory: ".claude/skills"
  }
};
