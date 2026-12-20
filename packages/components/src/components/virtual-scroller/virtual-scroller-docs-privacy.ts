// ----------------------------------- F19: offline docs and privacy

/** What the docs site loads, exactly; the privacy page prints this list. */
export const warDocsPrivacyStatement = {
  loads: [
    'HTML, CSS and JavaScript from the docs origin',
    'Fonts and icons bundled with the docs build',
    'The WarUI package source, bundled',
  ],
  thirdParty: [] as string[],
  cookies: [] as string[],
  analytics: false,
} as const;

/** Lists the assets a built page loads from another origin. */
export function findWarExternalAssets(html: string, ownOrigin = ''): string[] {
  const out: string[] = [];
  const attribute =
    /\b(?:src|href|action|data)\s*=\s*["'](https?:)?\/\/([^"'\s/]+)[^"']*["']/giu;
  for (const match of html.matchAll(attribute)) {
    const [whole = '', , host = ''] = match;
    if (
      /\brel\s*=\s*["']?(canonical|alternate)/iu.test(
        html.slice(match.index - 40, match.index + whole.length),
      )
    )
      continue;
    if (host && host !== ownOrigin) out.push(host);
  }
  return [...new Set(out)];
}
