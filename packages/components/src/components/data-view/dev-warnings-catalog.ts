import type { WarDataViewWarningCode } from './dev-warnings-types.js';

/** Every warning code with its cause and fix. */
export const warningCodes: Readonly<
  Record<WarDataViewWarningCode, { cause: string; fix: string }>
> = {
  'WDV-W001': {
    cause: 'Two columns have the same field.',
    fix: 'Give each column its own field.',
  },
  'WDV-W002': {
    cause:
      'Selection is used without a key, so items are known by position and the selection moves when the data changes.',
    fix: 'Set keyField or keyFn.',
  },
  'WDV-W003': {
    cause: 'pageSize is not a whole number above zero.',
    fix: 'Set pageSize to 1 or more.',
  },
  'WDV-W004': {
    cause:
      'A property or attribute is one letter or its case away from an option.',
    fix: 'Use the suggested name.',
  },
  'WDV-W005': {
    cause: 'keyFn and keyField are both set, and keyField is ignored.',
    fix: 'Remove one of them.',
  },
  'WDV-W006': {
    cause: 'suppressWarnings has a code that does not exist.',
    fix: 'Use a code of warningCodes.',
  },
};
