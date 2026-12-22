/** Data colours of the diagram ER tables, the same in every theme. */
export const erTableTokens = {
  /** Table header colours; white text on each has a contrast of at least 4.5. */
  headers: [
    '#1d4ed8', '#b91c1c', '#047857', '#6d28d9', '#a16207',
    '#be185d', '#0e7490', '#4d7c0f', '#c2410c', '#475569',
  ],
  /** The two inks a header title is written in, whatever colour the app gives the table. */
  ink: { dark: '#000000', light: '#ffffff' },
  /** The "has note" marker, unless `--war-diagram-note` is set. */
  note: '#f59e0b',
} as const;
