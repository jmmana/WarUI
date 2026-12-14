import { describe, expect, it } from 'vitest';
import { planGridSkillInstall } from './agent-skills-install.js';

describe('skill install plan', () => {
  it('skips existing skills', () => {
    const p = planGridSkillInstall(
      [
        { name: 'a', path: 'p/a' },
        { name: 'b', path: 'p/b' },
      ],
      '.claude/skills/',
      ['.claude/skills/a/SKILL.md'],
    );
    expect(p.installs).toEqual([
      { from: 'p/b', to: '.claude/skills/b/SKILL.md' },
    ]);
    expect(p.skipped).toBe(1);
  });
});
