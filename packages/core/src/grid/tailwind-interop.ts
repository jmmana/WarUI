export const gridTailwindColorMap: Readonly<Record<string, string>> = {
  accent: 'var(--war-color-accent)',
  surface: 'var(--war-color-surface)',
  border: 'var(--war-color-border)',
  text: 'var(--war-color-text)',
  danger: 'var(--war-color-danger)',
};

/** Tailwind preset fragment mapping every global --war-color-* token to color names. */
export function gridTailwindPreset(): {
  theme: { extend: { colors: Record<string, string> } };
  darkMode: ['selector', string];
} {
  return {
    theme: {
      extend: {
        colors: Object.fromEntries(
          Object.entries(gridTailwindColorMap).map(([k, v]) => [`war-${k}`, v]),
        ),
      },
    },
    darkMode: ['selector', '[data-war-theme="dark"]'],
  };
}

export type GridClassValue =
  string | ((ctx: { value: unknown; rowIndex: number }) => string);

/** cellClass/headerClass/rowClass accept a string or a function. */
export function gridResolveClass(
  value: GridClassValue | undefined,
  ctx: { value: unknown; rowIndex: number },
): string {
  if (!value) return '';
  return typeof value === 'function' ? value(ctx) : value;
}

/** CSS wrapper putting grid styles into a cascade layer so utilities override predictably. */
export function gridLayeredCss(css: string, layer = 'warui.grid'): string {
  return `@layer ${layer} {\n${css}\n}`;
}

/** Preflight-safe baseline: the grid restores the resets Tailwind preflight changes. */
export const gridPreflightGuard =
  '.war-grid, .war-grid * { box-sizing: border-box; } .war-grid { line-height: var(--war-line-height-base); }';
