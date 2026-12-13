export interface WarGridLlmsPage {
  readonly path: string;
  readonly title: string;
  readonly summary: string;
  readonly markdown: string;
}

/** Builds llms.txt (index) and llms-full.txt (all pages) plus per-page markdown paths. */
export function buildGridLlmsTxt(
  site: string,
  pages: readonly WarGridLlmsPage[],
  version = 'latest',
) {
  const index = [
    `# ${site}`,
    '',
    ...pages.map(
      (p) => `- [${p.title}](/${version}/${p.path}.md): ${p.summary}`,
    ),
  ].join('\n');
  const full = [
    `# ${site}`,
    ...pages.map((p) => `\n## ${p.title}\n\n${p.markdown}`),
  ].join('\n');
  return {
    index,
    full,
    markdownPaths: pages.map((p) => `/${version}/${p.path}.md`),
  };
}
