export interface WarGridAgentSkill {
  readonly name: string;
  readonly path: string;
}

/** Plans copying packaged SKILL.md files into an agent directory without overwriting existing ones. */
export function planGridSkillInstall(
  skills: readonly WarGridAgentSkill[],
  targetDir: string,
  existing: readonly string[] = [],
) {
  const dir = targetDir.replace(/\/+$/, '');
  const installs = skills
    .filter((s) => !existing.includes(`${dir}/${s.name}/SKILL.md`))
    .map((s) => ({ from: s.path, to: `${dir}/${s.name}/SKILL.md` }));
  return { installs, skipped: skills.length - installs.length };
}
