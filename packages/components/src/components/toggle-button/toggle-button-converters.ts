/** Boolean attribute where `"false"` means false (so `pressed="false"` works). @exception default-path */
export const booleanFalseAware = {
  fromAttribute: (value: string | null) => value !== null && value !== 'false',
  toAttribute: (value: unknown) => (value ? '' : null),
};
