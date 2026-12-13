import { describe, expect, it } from 'vitest';
import { resolveGridMigrationSkills } from './migration-skill-paths.js';

describe('migration skills', () => {
  it('returns skills for each crossed major', () => {
    const a = [
      'skills/migrate-v2/SKILL.md',
      'skills/migrate-v3/SKILL.md',
      'skills/migrate-v4/SKILL.md',
    ];
    expect(resolveGridMigrationSkills(a, 1, 3)).toEqual([
      'skills/migrate-v2/SKILL.md',
      'skills/migrate-v3/SKILL.md',
    ]);
    expect(resolveGridMigrationSkills(a, 4, 4)).toEqual([]);
  });
});
