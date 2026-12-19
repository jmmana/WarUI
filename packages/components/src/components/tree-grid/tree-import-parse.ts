// ------------------------------------------------------------ import tools

export interface TreeImportRow {
  line: number;
  id?: string;
  parentId?: string | null;
  level?: number;
  path?: string[];
  data: Record<string, unknown>;
}


export interface TreeImportIssue {
  line: number;
  field: string;
  value: unknown;
  code: string;
  message: string;
}


/** Parses a number written with a locale's separators. */
export function treeParseLocaleNumber(
  raw: string,
  locale?: string,
): number | undefined {
  const s = raw.trim();
  if (!s) return undefined;
  let group = ',';
  let dec = '.';
  try {
    const parts = new Intl.NumberFormat(locale ?? 'en-US').formatToParts(
      12345.6,
    );
    group = parts.find((x) => x.type === 'group')?.value ?? ',';
    dec = parts.find((x) => x.type === 'decimal')?.value ?? '.';
  } catch {
    /* keep defaults */
  }
  const norm = s
    .split(group.replace(/\u00A0|\u202F/, ' '))
    .join('')
    .split(group)
    .join('')
    .replace(dec, '.');
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(norm.replace(/\s/g, '')))
    return undefined;
  return Number(norm.replace(/\s/g, ''));
}


/** Parses a date against explicit formats (YYYY, MM, DD tokens) or ISO. */
export function treeParseDate(
  raw: string,
  formats: readonly string[] = ['YYYY-MM-DD'],
): Date | undefined {
  const s = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) {
    const d = new Date(s);
    return Number.isNaN(d.getTime()) ? undefined : d;
  }
  for (const f of formats) {
    const tokens: string[] = [];
    const re = new RegExp(
      '^' +
        f
          .replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')
          .replace(/YYYY|MM|DD/g, (t) => {
            tokens.push(t);
            return t === 'YYYY' ? '(\\d{4})' : '(\\d{1,2})';
          }) +
        '$',
    );
    const m = re.exec(s);
    if (!m) continue;
    let y = 0;
    let mo = 0;
    let da = 0;
    tokens.forEach((t, i) => {
      const n = Number(m[i + 1]);
      if (t === 'YYYY') y = n;
      else if (t === 'MM') mo = n;
      else da = n;
    });
    const d = new Date(Date.UTC(y, mo - 1, da));
    if (
      d.getUTCFullYear() === y &&
      d.getUTCMonth() === mo - 1 &&
      d.getUTCDate() === da
    )
      return d;
  }
  return undefined;
}
