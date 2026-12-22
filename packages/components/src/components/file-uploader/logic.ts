/** Pure helpers of WarFileUploader: no DOM state, easy to test. */

export function accepts(file: File, accept: string): boolean {
  const rules = accept
    .split(',')
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return rules.some((rule) =>
    rule.startsWith('.')
      ? name.endsWith(rule)
      : rule.endsWith('/*')
        ? type.startsWith(rule.slice(0, -1))
        : type === rule,
  );
}

export function formatSize(
  bytes: number,
  units: 'si' | 'binary' = 'si',
): string {
  const base = units === 'si' ? 1000 : 1024;
  const names =
    units === 'si' ? ['B', 'kB', 'MB', 'GB'] : ['B', 'KiB', 'MiB', 'GiB'];
  let value = bytes;
  let i = 0;
  while (value >= base && i < names.length - 1) {
    value /= base;
    i += 1;
  }
  return `${i === 0 ? value : value.toFixed(1)} ${names[i] ?? 'B'}`;
}

/** Identity used by duplicate detection. */
export function fingerprint(file: File): string {
  return `${file.name}|${file.size}|${file.lastModified}`;
}

/** `a.txt` taken -> `a (1).txt`. */
export function uniqueName(name: string, taken: ReadonlySet<string>): string {
  if (!taken.has(name)) return name;
  const dot = name.lastIndexOf('.');
  const stem = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot) : '';
  let n = 1;
  while (taken.has(`${stem} (${String(n)})${ext}`)) n += 1;
  return `${stem} (${String(n)})${ext}`;
}

export function renameFile(file: File, name: string): File {
  return name === file.name
    ? file
    : new File([file], name, {
        type: file.type,
        lastModified: file.lastModified,
      });
}

/** Removes path separators, control characters and leading dots. */
export function sanitizeName(name: string): string {
  const clean = name
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')
    .replace(/^\.+/, '');
  return clean || 'file';
}

export {
  getSniffedType as sniffType,
  getPdfInfo as inspectPdf,
} from './content-inspection.js';

export function matchesPattern(
  name: string,
  ignore: readonly string[],
): boolean {
  return ignore.some((p) =>
    new RegExp(
      `^${p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`,
      'i',
    ).test(name),
  );
}
