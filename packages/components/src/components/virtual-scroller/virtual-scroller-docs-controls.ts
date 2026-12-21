import { WAR_VIRTUAL_DEFAULTS } from './virtual-scroller-dev.js';

export type WarControlValue = string | number | boolean;

const getAttributeName = (name: string): string =>
  name.replace(/[A-Z]/gu, (c) => `-${c.toLowerCase()}`);

/** The props that differ from the defaults, or all of them. */
export function getWarControlsProps(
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
export function formatWarControlsSource(
  controls: Record<string, WarControlValue | null>,
  mode: 'minimal' | 'all' = 'minimal',
): string {
  const props = getWarControlsProps(controls, mode);
  const attrs = Object.entries(props).map(([name, value]) =>
    value === true
      ? getAttributeName(name)
      : `${getAttributeName(name)}="${String(value).replace(/"/gu, '&quot;')}"`,
  );
  const open = ['<war-virtual-scroller', ...attrs].join(' ');
  return `${open}></war-virtual-scroller>`;
}

/** Puts the non-default controls in a query string, for sharing. */
export function formatWarControlsQuery(
  controls: Record<string, WarControlValue | null>,
): string {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(getWarControlsProps(controls)))
    params.set(name, String(value));
  return params.toString();
}

/** Reads the controls back from a query string, with their types. */
export function parseWarControlsQuery(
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
export async function handleWarSourceCopy(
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

export { getWarControlsProps as warControlsToProps };
export { formatWarControlsSource as warControlsToSource };
export { formatWarControlsQuery as warControlsToQuery };
export { parseWarControlsQuery as warControlsFromQuery };
export { handleWarSourceCopy as copyWarSource };
