export const en = {
  tooltipShortcut: 'Shortcut {keys}',
  tooltipLocaleChanged: 'Language changed to {language}',
  tooltipItems: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      '=0': 'No items',
      one: '{count} item',
      other: '{count} items',
    },
  },
};

export const es = {
  tooltipShortcut: 'Atajo {keys}',
  tooltipLocaleChanged: 'Idioma cambiado a {language}',
  tooltipItems: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      '=0': 'Sin elementos',
      one: '{count} elemento',
      many: '{count} de elementos',
      other: '{count} elementos',
    },
  },
};
