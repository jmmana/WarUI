/** Codemods for deprecated WarBarChart options, with dry-run reports. */
export interface Transform {
  id: string;
  from: string;
  to: string;
}
export const transforms: Transform[] = [
  { id: 'rename-barRadius', from: 'barRadius', to: 'cornerRadius' },
];

export interface Flag {
  transform: string;
  line: number;
  reason: string;
}
export interface Result {
  code: string;
  changes: number;
  flagged: Flag[];
}

/** Renames JSX/attribute and object-key usages; spread props are flagged, not guessed. */
export function runTransform(code: string, transform: Transform): Result {
  const flagged: Flag[] = [];
  let changes = 0;
  const key = new RegExp(`(^|[^\\w.])${transform.from}(\\s*[=:])`, 'g');
  const lines = code.split('\n').map((text, i) => {
    let out = text.replace(key, (_m, pre: string, post: string) => {
      changes += 1;
      return `${pre}${transform.to}${post}`;
    });
    if (/\{\s*\.\.\./.test(out) && /<WarBarChart|war-bar-chart/.test(out)) {
      flagged.push({
        transform: transform.id,
        line: i + 1,
        reason: 'spread props may contain the deprecated option',
      });
      if (!out.includes('TODO(war-codemod)'))
        out += ` {/* TODO(war-codemod): check ${transform.from} */}`;
    }
    return out;
  });
  return { code: lines.join('\n'), changes, flagged };
}

export function runAll(code: string, list: Transform[] = transforms): Result {
  let current = code;
  let changes = 0;
  const flagged: Flag[] = [];
  for (const t of list) {
    const r = runTransform(current, t);
    current = r.code;
    changes += r.changes;
    flagged.push(...r.flagged);
  }
  return { code: current, changes, flagged };
}

export type FailOn = 'flagged' | 'changes';
export interface Report {
  schemaVersion: 1;
  files: { file: string; changes: number; flagged: Flag[] }[];
  totals: { changes: number; flagged: number };
}

/** Versioned dry-run report over several files. */
export function report(files: Record<string, string>): Report {
  const rows = Object.entries(files).map(([file, code]) => {
    const r = runAll(code);
    return { file, changes: r.changes, flagged: r.flagged };
  });
  return {
    schemaVersion: 1,
    files: rows,
    totals: {
      changes: rows.reduce((a, r) => a + r.changes, 0),
      flagged: rows.reduce((a, r) => a + r.flagged.length, 0),
    },
  };
}

/** Exit codes: 0 clean, 1 policy failed. */
export function exitCode(r: Report, failOn: FailOn | undefined): 0 | 1 {
  if (failOn === 'flagged' && r.totals.flagged) return 1;
  if (failOn === 'changes' && (r.totals.changes || r.totals.flagged)) return 1;
  return 0;
}

export function toSarif(r: Report): object {
  return {
    version: '2.1.0',
    runs: [
      {
        tool: { driver: { name: 'war-codemod' } },
        results: r.files.flatMap((f) =>
          f.flagged.map((x) => ({
            ruleId: x.transform,
            message: { text: x.reason },
            locations: [
              {
                physicalLocation: {
                  artifactLocation: { uri: f.file },
                  region: { startLine: x.line },
                },
              },
            ],
          })),
        ),
      },
    ],
  };
}
