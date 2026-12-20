/* ---------- Attachments (CHAT-A05, CHAT-A08) ---------- */

export interface ChatAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  /** 0 to 1 while uploading; undefined when idle. */
  progress?: number;
  error?: string;
  url?: string;
}


export interface AttachmentRules {
  accept?: string;
  maxSize?: number;
  maxCount?: number;
}


export type AttachmentProblem = 'too-large' | 'wrong-type' | 'too-many';


/** Whether a file name or MIME type matches an `accept` list such as `image/*,.pdf`. */
export function matchesAccept(
  file: { name: string; type: string },
  accept = '',
): boolean {
  const rules = accept
    .split(',')
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean);
  if (!rules.length) return true;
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


/** Checks one file against the rules; `existing` is the count already attached. */
export function validateAttachment(
  file: { name: string; size: number; type: string },
  rules: AttachmentRules,
  existing = 0,
): AttachmentProblem | null {
  if (rules.maxCount !== undefined && existing >= rules.maxCount)
    return 'too-many';
  if (!matchesAccept(file, rules.accept)) return 'wrong-type';
  if (rules.maxSize !== undefined && file.size > rules.maxSize)
    return 'too-large';
  return null;
}


/** Formats bytes for a locale (`1.5 MB`). */
export function formatBytes(bytes: number, locale = 'en'): string {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const number = new Intl.NumberFormat(locale, {
    maximumFractionDigits: unit === 0 ? 0 : 1,
  }).format(value);
  return `${number} ${units[unit]}`;
}


/** Characters left before the limit (negative when over). Counts code points, not UTF-16 units. */
export function charsLeft(text: string, limit: number): number {
  return limit - [...text].length;
}
