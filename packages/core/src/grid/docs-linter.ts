export interface WarGridDocsPage {
  readonly frontmatter: Record<string, unknown>;
  readonly body: string;
}

const REQUIRED = ['featureId', 'title', 'status', 'expectedBehavior'];

/** Lints a feature page: required frontmatter, featureId format and non-empty body. */
export function lintGridDocsPage(page: WarGridDocsPage): string[] {
  const problems: string[] = [];
  for (const k of REQUIRED)
    if (!page.frontmatter[k]) problems.push(`missing frontmatter: ${k}`);
  const id = page.frontmatter.featureId;
  if (
    typeof id === 'string' &&
    !/^GRID-[A-Z0-9]+(-[A-Z0-9]+)*-F\d{2}$/.test(id)
  )
    problems.push(`bad featureId: ${id}`);
  if (!page.body.trim()) problems.push('empty body');
  return problems;
}

/** Scaffolds a feature page with valid frontmatter. */
export function scaffoldGridDocsPage(
  featureId: string,
  title: string,
): WarGridDocsPage {
  return {
    frontmatter: {
      featureId,
      title,
      status: 'experimental',
      expectedBehavior: 'TODO',
    },
    body: `# ${title}\n`,
  };
}
