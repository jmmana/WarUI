/** Attribute converter of the boolean properties that default to true: only the text `false` turns them off. */
export const asBoolean = {
  fromAttribute: (value: string | null) => value !== 'false',
  toAttribute: (value: boolean) => (value ? null : 'false'),
};
