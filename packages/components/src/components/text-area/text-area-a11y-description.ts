import { MAX_DESCRIBE_PREVIEW_CHARS } from './text-area-a11y-types.js';

/** Reads and joins text content of ID-referenced elements across shadow or document roots. */
export function resolveElementTextByIds(
  root: Node | null | undefined,
  ids: string | null | undefined,
  fallbackDoc?: Document | null,
): string {
  if (!ids) return '';
  const queryRoot = root as Partial<Document> | null | undefined;
  const doc = fallbackDoc ?? undefined;
  const lookup = (id: string): string => {
    const inRoot =
      typeof queryRoot?.getElementById === 'function'
        ? queryRoot.getElementById(id)
        : null;
    if (inRoot?.textContent) return inRoot.textContent.trim();
    const inDoc =
      typeof doc?.getElementById === 'function' ? doc.getElementById(id) : null;
    return inDoc?.textContent?.trim() ?? '';
  };
  return ids.split(/\s+/).filter(Boolean).map(lookup).filter(Boolean).join(' ');
}

/** Computes the accessible name following ARIA precedence, falling back to `title` or localized default. */
export function resolveComputedAccessibleName(options: {
  label?: string;
  ariaLabel?: string | null;
  ariaLabelledbyText?: string;
  title?: string | null;
  fallback: string;
}): string {
  const labelledby = options.ariaLabelledbyText?.trim();
  if (labelledby) return labelledby;
  const label = options.label?.trim();
  if (label) return label;
  const ariaLabel = options.ariaLabel?.trim();
  if (ariaLabel) return ariaLabel;
  const title = options.title?.trim();
  if (title) return title;
  return options.fallback;
}

/** Builds a concise text alternative describing field state, text excerpt, and limits. */
export function createTextAreaDescription(options: {
  name: string;
  value: string;
  charCount: number;
  lineCount: number;
  minLength?: number;
  maxLength?: number;
  softLimit?: number;
  hardLimit?: number;
  maxLines?: number;
  maxLineLength?: number;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  error?: string;
  warning?: string;
  success?: string;
  hint?: string;
  externalDescription?: string;
  includeExcerpt?: boolean;
}): string {
  const parts: string[] = [];
  const flags: string[] = [];
  if (options.required) flags.push('required');
  if (options.disabled) flags.push('disabled');
  if (options.readOnly) flags.push('read-only');

  const header = flags.length
    ? `${options.name} (${flags.join(', ')})`
    : options.name;
  parts.push(header);

  if (options.value.length === 0) {
    parts.push('Empty');
  } else {
    const charLabel =
      options.charCount === 1
        ? '1 character'
        : `${options.charCount} characters`;
    const lineLabel =
      options.lineCount === 1 ? '1 line' : `${options.lineCount} lines`;
    parts.push(`${charLabel}, ${lineLabel}`);

    if (options.includeExcerpt !== false) {
      const normalized = options.value.replace(/\s+/g, ' ').trim();
      if (normalized) {
        const excerpt =
          normalized.length > MAX_DESCRIBE_PREVIEW_CHARS
            ? `${normalized.slice(0, MAX_DESCRIBE_PREVIEW_CHARS)}… (${options.value.length} total characters)`
            : normalized;
        parts.push(`Text: "${excerpt}"`);
      }
    }
  }

  const limits: string[] = [];
  if (options.minLength !== undefined) {
    limits.push(`min ${options.minLength} characters`);
  }
  if (options.maxLength !== undefined) {
    limits.push(`max ${options.maxLength} characters`);
  }
  if (options.softLimit !== undefined) {
    limits.push(`recommended max ${options.softLimit} characters`);
  }
  if (options.hardLimit !== undefined) {
    limits.push(`hard limit ${options.hardLimit} characters`);
  }
  if (options.maxLines !== undefined) {
    limits.push(`max ${options.maxLines} lines`);
  }
  if (options.maxLineLength !== undefined) {
    limits.push(`max ${options.maxLineLength} characters per line`);
  }
  if (limits.length > 0) {
    parts.push(`Limits: ${limits.join(', ')}`);
  }

  if (options.error) parts.push(`Error: ${options.error}`);
  else if (options.warning) parts.push(`Warning: ${options.warning}`);
  else if (options.success) parts.push(`Status: ${options.success}`);

  if (options.hint) parts.push(options.hint);
  if (options.externalDescription) parts.push(options.externalDescription);

  return `${parts.join('. ')}.`;
}
