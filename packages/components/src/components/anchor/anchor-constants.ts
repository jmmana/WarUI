export const defaultTrue = {
  /** Converts the attribute synchronously when it changes. @exception sync-public-contract */
  fromAttribute: (value: string | null) => value !== 'false',
  /** Converts the attribute synchronously when it changes. @exception sync-public-contract */
  toAttribute: (value: boolean) => (value ? null : 'false'),
};

export const VIRTUAL_ROW = 32;
