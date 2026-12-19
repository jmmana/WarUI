/** Properties a `<war-ui-config>` provider can default. */
export const PROVIDED = [
  'density',
  'position',
  'elevateOnScroll',
  'glassOnScroll',
] as const;

export const asBoolean = {
  fromAttribute: (value: string | null) => value !== 'false',
  toAttribute: (value: boolean) => (value ? null : 'false'),
};

/** Gets fold. */
export const getFold = (text: string): string =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
