import { WAR_VIRTUAL_DEFAULTS } from './virtual-scroller-dev.js';

/**
 * Documentation tooling (A14): source generated from controls, an API
 * reference read from type declarations, behaviour checks and the migration
 * maps. It runs offline and imports nothing outside the package.
 */

// ------------------------------------------------- F14: controls to source

export type WarControlValue = string | number | boolean;

export const attribute = (name: string): string =>
  name.replace(/[A-Z]/gu, (c) => `-${c.toLowerCase()}`);

/** The props that differ from the defaults, or all of them. */
export function warControlsToProps(
  controls: Record<string, WarControlValue | null>,
  mode: 'minimal' | 'all' = 'minimal',
): Record<string, WarControlValue> {
  const defaults = WAR_VIRTUAL_DEFAULTS as unknown as Record<string, unknown>;
  const out: Record<string, WarControlValue> = {};
  for (const [name, value] of Object.entries(controls)) {
    if (value === null || value === undefined) continue;
    if (mode === 'minimal' && defaults[name] === value) continue;
    out[name] = value;
  }
  return out;
}

/** Generates the markup that reproduces the current controls. */
export function warControlsToSource(
  controls: Record<string, WarControlValue | null>,
  mode: 'minimal' | 'all' = 'minimal',
): string {
  const props = warControlsToProps(controls, mode);
  const attrs = Object.entries(props).map(([name, value]) =>
    value === true
      ? attribute(name)
      : `${attribute(name)}="${String(value).replace(/"/gu, '&quot;')}"`,
  );
  const open = ['<war-virtual-scroller', ...attrs].join(' ');
  return `${open}></war-virtual-scroller>`;
}

/** Puts the non-default controls in a query string, for sharing. */
export function warControlsToQuery(
  controls: Record<string, WarControlValue | null>,
): string {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(warControlsToProps(controls)))
    params.set(name, String(value));
  return params.toString();
}

/** Reads the controls back from a query string, with their types. */
export function warControlsFromQuery(
  query: string,
): Record<string, WarControlValue> {
  const out: Record<string, WarControlValue> = {};
  const defaults = WAR_VIRTUAL_DEFAULTS as unknown as Record<string, unknown>;
  for (const [name, raw] of new URLSearchParams(query)) {
    const kind = typeof defaults[name];
    out[name] =
      kind === 'number' || (kind === 'object' && /^-?\d+(\.\d+)?$/u.test(raw))
        ? Number(raw)
        : kind === 'boolean'
          ? raw === 'true'
          : raw;
  }
  return out;
}

/** Copies text and says whether it worked; a keyboard handler can call it. */
export async function copyWarSource(
  text: string,
  clipboard: { writeText(value: string): Promise<void> } | undefined,
): Promise<{ ok: boolean; message: string }> {
  if (!clipboard) return { ok: false, message: 'Clipboard is not available.' };
  try {
    await clipboard.writeText(text);
    return { ok: true, message: 'Copied.' };
  } catch {
    return { ok: false, message: 'Copy was blocked.' };
  }
}
