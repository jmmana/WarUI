// Attribute converters shared by components and the base element.

/** Lit attribute converter for boolean properties that default to `true`. */
export const defaultTrueConverter = {
  fromAttribute: (value: string | null): boolean =>
    value === null ? true : value.trim().toLowerCase() !== 'false',
  toAttribute: (value: boolean): string | null => (value ? null : 'false'),
};
