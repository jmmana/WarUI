// Texts of languages, locale-aware editors and announcements of the grid.
export const en = {
  propertyGridLocaleChanged: 'Language changed to {language}',
  propertyGridLocaleFailed: 'The language {locale} could not be loaded.',
  propertyGridParseNumber: '"{text}" is not a number in this language',
  propertyGridParseDate: '"{text}" is not a date. Use the form {pattern}',
  propertyGridNotANumber: 'Not a number',
  propertyGridInfinity: 'Infinity',
  propertyGridNegativeInfinity: 'Minus infinity',
  propertyGridOpened: '{name} expanded',
  propertyGridClosed: '{name} collapsed',
  propertyGridSplitterText: 'Name column: {percent} percent',
  propertyGridMinLength: {
    type: 'plural' as const,
    argument: 'min',
    variants: {
      one: 'At least # is required',
      other: 'At least # are required',
    },
  },
  propertyGridMaxLength: {
    type: 'plural' as const,
    argument: 'max',
    variants: {
      one: 'At most # is allowed',
      other: 'At most # are allowed',
    },
  },
  propertyGridObjects: {
    type: 'plural' as const,
    argument: 'total',
    variants: {
      one: '{count} of # object: {message}',
      other: '{count} of # objects: {message}',
    },
  },
  propertyGridPartial: {
    type: 'plural' as const,
    argument: 'total',
    variants: {
      one: 'Changed {count} of # object.',
      other: 'Changed {count} of # objects.',
    },
  },
  propertyGridOnObjects: {
    type: 'plural' as const,
    argument: 'total',
    variants: {
      one: 'modified on {count} of # object',
      other: 'modified on {count} of # objects',
    },
  },
};

export const es = {
  propertyGridLocaleChanged: 'Idioma cambiado a {language}',
  propertyGridLocaleFailed: 'No se pudo cargar el idioma {locale}.',
  propertyGridParseNumber: '"{text}" no es un número en este idioma',
  propertyGridParseDate: '"{text}" no es una fecha. Usa la forma {pattern}',
  propertyGridNotANumber: 'No es un número',
  propertyGridInfinity: 'Infinito',
  propertyGridNegativeInfinity: 'Menos infinito',
  propertyGridOpened: '{name} expandido',
  propertyGridClosed: '{name} contraído',
  propertyGridSplitterText: 'Columna de nombres: {percent} por ciento',
  propertyGridMinLength: {
    type: 'plural' as const,
    argument: 'min',
    variants: {
      one: 'Se requiere al menos #',
      other: 'Se requieren al menos #',
    },
  },
  propertyGridMaxLength: {
    type: 'plural' as const,
    argument: 'max',
    variants: {
      one: 'Se permite como máximo #',
      other: 'Se permiten como máximo #',
    },
  },
  propertyGridObjects: {
    type: 'plural' as const,
    argument: 'total',
    variants: {
      one: '{count} de # objeto: {message}',
      other: '{count} de # objetos: {message}',
    },
  },
  propertyGridPartial: {
    type: 'plural' as const,
    argument: 'total',
    variants: {
      one: 'Cambiado {count} de # objeto.',
      other: 'Cambiados {count} de # objetos.',
    },
  },
  propertyGridOnObjects: {
    type: 'plural' as const,
    argument: 'total',
    variants: {
      one: 'modificada en {count} de # objeto',
      other: 'modificada en {count} de # objetos',
    },
  },
};
