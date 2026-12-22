export const en = {
  commandPaletteLabel: 'Command palette',
  commandPalettePlaceholder: 'Search…',
  commandPaletteLoading: 'Loading…',
  commandPaletteEmpty: 'No results',
  commandPaletteError: 'The results could not be loaded.',
  commandPaletteLoadError: 'The search could not be loaded.',
  commandPaletteRetry: 'Retry',
  commandPaletteCount: {
    type: 'plural' as const,
    argument: 'count',
    variants: { one: '# result', other: '# results' },
  },
};

export const es: typeof en = {
  commandPaletteLabel: 'Paleta de comandos',
  commandPalettePlaceholder: 'Buscar…',
  commandPaletteLoading: 'Cargando…',
  commandPaletteEmpty: 'Sin resultados',
  commandPaletteError: 'No se pudieron cargar los resultados.',
  commandPaletteLoadError: 'No se pudo cargar la búsqueda.',
  commandPaletteRetry: 'Reintentar',
  commandPaletteCount: {
    type: 'plural' as const,
    argument: 'count',
    variants: { one: '# resultado', other: '# resultados' },
  },
};
