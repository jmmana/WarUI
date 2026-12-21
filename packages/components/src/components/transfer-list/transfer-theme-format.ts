import { type WarTransferTokenOverrides, type WarTransferTokenKey, transferTokenInventory, camel, transferTokenName, TOKEN_KEYS } from './transfer-theme-tokens.js';

// ---- theme exchange ---------------------------------------------------------

export type TransferThemeFormat = 'css' | 'json' | 'ts';

export function transferThemeExport(
  tokens: WarTransferTokenOverrides,
  format: TransferThemeFormat = 'css',
  selector = 'war-transfer-list',
): string {
  const entries = Object.entries(tokens).filter(
    ([, v]) => v !== undefined,
  ) as Array<[WarTransferTokenKey, string]>;
  if (format === 'json') {
    const out: Record<string, { $value: string; $type: string }> = {};
    for (const [k, v] of entries) {
      const meta = transferTokenInventory.find((x) => camel(x.name) === k);
      out[k] = { $value: v, $type: meta?.category ?? 'color' };
    }
    return JSON.stringify({ transfer: out }, null, 2);
  }
  if (format === 'ts')
    return `export const theme = ${JSON.stringify(Object.fromEntries(entries), null, 2)} as const;\n`;
  return `${selector} {\n${entries.map(([k, v]) => `  ${transferTokenName(k)}: ${v};`).join('\n')}\n}\n`;
}

export function transferThemeImport(source: string): WarTransferTokenOverrides {
  const known = new Set<string>(TOKEN_KEYS);
  const out: Record<string, string> = {};
  const text = source.trim();
  if (text.startsWith('{')) {
    const data = JSON.parse(text) as {
      transfer?: Record<string, { $value?: string }>;
    };
    for (const [k, v] of Object.entries(data.transfer ?? {}))
      if (known.has(k) && typeof v.$value === 'string') out[k] = v.$value;
    return out;
  }
  for (const m of text.matchAll(/--war-transfer-([a-z-]+):\s*([^;]+);/g)) {
    const key = camel(`--war-transfer-${m[1] ?? ''}`);
    if (known.has(key)) out[key] = (m[2] ?? '').trim();
  }
  return out;
}

export const transferThemeToQuery = (
  tokens: WarTransferTokenOverrides,
): string => new URLSearchParams(Object.entries(tokens)).toString();

export function transferThemeFromQuery(
  query: string,
): WarTransferTokenOverrides {
  const known = new Set<string>(TOKEN_KEYS);
  const out: Record<string, string> = {};
  for (const [k, v] of new URLSearchParams(query)) if (known.has(k)) out[k] = v;
  return out;
}
