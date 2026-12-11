export type WarButtonChangeType = 'feature' | 'fix' | 'deprecation' | 'breaking' | 'a11y';
export interface WarButtonChangelogEntry {
  version: string;
  date: string;
  type: WarButtonChangeType;
  summary: string;
  pullRequest: string;
  migration?: string;
}
/** Validates structured release evidence; no release entries are invented. */
export function warButtonValidateChangelog(entries: readonly WarButtonChangelogEntry[]): string[] {
  return entries.flatMap((entry, index) => {
    const errors: string[] = [];
    if (!/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(entry.version)) errors.push(`${index}: invalid version`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.date) || Number.isNaN(Date.parse(entry.date))) errors.push(`${index}: invalid date`);
    if (!/^https:\/\/github\.com\/jmmana\/warui\/pull\/\d+$/.test(entry.pullRequest)) errors.push(`${index}: missing pull request`);
    if (entry.type === 'breaking' && !entry.migration) errors.push(`${index}: breaking change requires migration steps`);
    return errors;
  });
}
export function warButtonFilterChangelog(entries: readonly WarButtonChangelogEntry[], type?: WarButtonChangeType): WarButtonChangelogEntry[] {
  return entries.filter((entry) => !type || entry.type === type);
}
const xml = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export function warButtonChangelogRss(entries: readonly WarButtonChangelogEntry[]): string {
  return `<?xml version="1.0"?><rss version="2.0"><channel><title>WarButton changelog</title><link>https://github.com/jmmana/warui</link><description>Component release changes</description>${entries.map((entry) => `<item><title>${xml(`${entry.version}: ${entry.type}`)}</title><description>${xml(entry.summary)}</description><link>${xml(entry.pullRequest)}</link><guid>${xml(`${entry.pullRequest}/${entry.version}/${entry.type}`)}</guid></item>`).join('')}</channel></rss>`;
}
/** Only explicitly supplied, locally hosted build URLs can be previewed. No remote code is fetched implicitly. */
export function warButtonVersionPreview(doc: Document, builds: Readonly<Record<string, string>>, version: string): HTMLIFrameElement {
  const path = builds[version];
  if (!path || !/^\/(?!\/)[\w/.-]+\.html$/.test(path) || path.includes('..')) throw new Error(`No verified local build is available for ${version}.`);
  const frame = doc.createElement('iframe');
  frame.title = `WarButton ${version}`;
  frame.setAttribute('sandbox', 'allow-scripts');
  frame.src = path;
  return frame;
}
