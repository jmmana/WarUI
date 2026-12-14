export interface WarGridPrFacts {
  readonly branch: string;
  readonly commitMessages: readonly string[];
  readonly hasTests: boolean;
  readonly hasDocsExample: boolean;
  readonly hasChangelogEntry: boolean;
}

/** Checks a PR against the contributor guide: branch naming, conventional commits, tests, docs example, changelog. */
export function checkGridPrChecklist(
  facts: WarGridPrFacts,
): { item: string; ok: boolean }[] {
  return [
    {
      item: 'Branch name follows type/short-name',
      ok: /^(feat|fix|docs|chore|refactor|test)\/[a-z0-9-]+$/.test(
        facts.branch,
      ),
    },
    {
      item: 'Commits use the conventional format',
      ok:
        facts.commitMessages.length > 0 &&
        facts.commitMessages.every((m) =>
          /^(feat|fix|docs|chore|refactor|test)(\([\w-]+\))?!?: .+/.test(m),
        ),
    },
    { item: 'Unit tests included', ok: facts.hasTests },
    { item: 'Live docs example included', ok: facts.hasDocsExample },
    { item: 'Changelog entry added', ok: facts.hasChangelogEntry },
  ];
}
