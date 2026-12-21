import type { IsoRange } from './range-tools-core.js';
import { optionRenames } from './range-playground-checks.js';

/** F18: typed adapter selection. */
export const dateAdapters = [
  'native',
  'date-fns',
  'luxon',
  'temporal',
] as const;

export type DateAdapterName = (typeof dateAdapters)[number];

/** Resolves a requested date adapter name, falling back to native. */
export const resolveAdapterName = (name: string): DateAdapterName =>
  (dateAdapters as readonly string[]).includes(name)
    ? (name as DateAdapterName)
    : 'native';


/** F19/F20: codemod with a report and manual-review markers. */
export function applyCodemod(
  source: string,
  renames: Record<string, string> = optionRenames,
) {
  let changes = 0;
  const manual: number[] = [];
  const lines = source.split('\n').map((line, i) => {
    let out = line;
    for (const [from, to] of Object.entries(renames)) {
      if (to.includes('.')) {
        if (new RegExp(`\\b${from}\\b`).test(out)) {
          manual.push(i + 1);
          out = `${out} /* TODO(war-range): move ${from} to ${to} */`;
        }
      } else if (new RegExp(`\\b${from}\\b`).test(out)) {
        out = out.replace(new RegExp(`\\b${from}\\b`, 'g'), to);
        changes++;
      }
    }
    return out;
  });
  return {
    output: lines.join('\n'),
    report: { changes, manualReview: manual },
  };
}


/** F21: finds network calls and checks dependency licences. */
export function getNetworkCalls(source: string): string[] {
  return [
    'fetch',
    'XMLHttpRequest',
    'sendBeacon',
    'WebSocket',
    'EventSource',
  ].filter((n) => new RegExp(`\\b${n}\\b`).test(source));
}

/** Returns the dependencies whose licence is not in the allowed list. */
export function getDisallowedLicenses(
  deps: Record<string, string>,
  allowed: readonly string[] = ['MIT', 'ISC', 'Apache-2.0', 'BSD-3-Clause'],
): string[] {
  return Object.entries(deps)
    .filter(([, l]) => !allowed.includes(l))
    .map(([n]) => n);
}


/** F22: size of an import line against a size table. */
export function getImportLineCost(
  line: string,
  sizes: Record<string, number>,
): number {
  const m = /import\s*\{([^}]*)\}/.exec(line);
  if (!m) return sizes['*'] ?? 0;
  return m[1]!
    .split(',')
    .map((s) => s.trim().split(/\s+as\s+/)[0]!)
    .filter(Boolean)
    .reduce((s, n) => s + (sizes[n] ?? 0), 0);
}


/** F23: where server and client markup first differ. */
export function getFirstHydrationMismatch(
  server: string,
  client: string,
): { index: number; server: string; client: string } | undefined {
  const n = Math.max(server.length, client.length);
  for (let i = 0; i < n; i++)
    if (server[i] !== client[i])
      return {
        index: i,
        server: server.slice(i, i + 12),
        client: client.slice(i, i + 12),
      };
  return undefined;
}


/** F24: typed assertion that reports a readable diff. */
export function getRangeDifferences(actual: IsoRange, expected: IsoRange): string[] {
  return (['start', 'end'] as const)
    .filter((k) => actual[k] !== expected[k])
    .map((k) => `${k}: expected ${expected[k]}, got ${actual[k]}`);
}


/** F25: accessibility audit of example markup. */
export function getExampleHtmlIssues(html: string): string[] {
  const out: string[] = [];
  if (/<img\b(?![^>]*\balt=)/.test(html)) out.push('img without alt');
  if (/<button\b[^>]*>\s*<\/button>/.test(html))
    out.push('button without text');
  if (/<input\b(?![^>]*\b(aria-label|id)=)/.test(html))
    out.push('input without label');
  if (/tabindex="[1-9]/.test(html)) out.push('positive tabindex');
  return out;
}
