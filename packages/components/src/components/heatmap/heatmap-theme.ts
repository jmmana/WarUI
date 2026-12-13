export const HEATMAP_THEME_VERSION = 1;

export interface HeatmapThemeDocument {
  version: number;
  options: Record<string, unknown>;
  tokens: Record<string, string>;
}

/** Options a theme may carry, with the type each one must have. */
export const THEME_OPTIONS = {
  palette: 'string',
  reverse: 'boolean',
  scale: 'string',
  midpoint: 'number',
  exponent: 'number',
  noData: 'string',
  gap: 'number',
  radius: 'number',
  borderWidth: 'number',
  stops: 'array',
} as const;

export function serializeTheme(
  options: Record<string, unknown>,
  tokens: Record<string, string>,
): string {
  return JSON.stringify(
    { version: HEATMAP_THEME_VERSION, options, tokens },
    null,
    2,
  );
}

/** Parses a theme document. Unknown keys are ignored; bad versions and types are rejected with a message. */
export function parseTheme(
  text: string,
): { ok: true; theme: HeatmapThemeDocument } | { ok: false; error: string } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'The theme is not valid JSON.' };
  }
  if (!raw || typeof raw !== 'object')
    return { ok: false, error: 'The theme must be an object.' };
  const doc = raw as Record<string, unknown>;
  if (doc.version !== HEATMAP_THEME_VERSION)
    return {
      ok: false,
      error: `Unsupported theme version ${String(doc.version)}; expected ${HEATMAP_THEME_VERSION}.`,
    };
  const options: Record<string, unknown> = {};
  const given = (doc.options ?? {}) as Record<string, unknown>;
  for (const [key, type] of Object.entries(THEME_OPTIONS)) {
    if (!(key in given)) continue;
    const value = given[key];
    const ok = type === 'array' ? Array.isArray(value) : typeof value === type;
    if (!ok) return { ok: false, error: `Option "${key}" must be a ${type}.` };
    options[key] = value;
  }
  const tokens: Record<string, string> = {};
  for (const [name, value] of Object.entries(
    (doc.tokens ?? {}) as Record<string, unknown>,
  )) {
    if (!name.startsWith('--war-') || typeof value !== 'string') continue;
    tokens[name] = value;
  }
  return {
    ok: true,
    theme: { version: HEATMAP_THEME_VERSION, options, tokens },
  };
}
