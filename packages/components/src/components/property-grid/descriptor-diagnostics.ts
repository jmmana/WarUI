/**
 * The diagnostics of descriptors. The codes are stable; the messages and the
 * hints are translated.
 *
 * | Code     | Severity | Meaning                                  |
 * | -------- | -------- | ---------------------------------------- |
 * | WPG-D001 | error    | unknown editor                           |
 * | WPG-D002 | error    | a minimum is above its maximum           |
 * | WPG-D003 | warning  | the default breaks a constraint          |
 * | WPG-D004 | warning  | a key is given twice                     |
 * | WPG-D005 | error    | the pattern is not a regular expression  |
 * | WPG-D006 | warning  | no property has that key                 |
 * | WPG-D007 | error    | merged limits leave no value             |
 * | WPG-D008 | info     | a schema keyword is not supported        |
 * | WPG-D009 | error    | the schema is not valid                  |
 * | WPG-D010 | info     | two sources give different types         |
 * | WPG-D011 | warning  | unknown type                             |
 * | WPG-D012 | error    | `dependsOn` goes round in a circle        |
 * | WPG-D013 | error    | a descriptor function threw              |
 * | WPG-D014 | error    | a `$ref` cannot be followed              |
 * | WPG-D015 | warning  | more than one branch fits the value      |
 */
import { lookupMessage } from '../../base/messages.js';
import { setGridMessages } from './grid-messages.js';
import type { WarPropertyDescriptorDiagnostic } from './property-descriptor-types.js';

const SEVERITIES: Readonly<
  Record<string, WarPropertyDescriptorDiagnostic['severity']>
> = {
  'WPG-D001': 'error',
  'WPG-D002': 'error',
  'WPG-D003': 'warning',
  'WPG-D004': 'warning',
  'WPG-D005': 'error',
  'WPG-D006': 'warning',
  'WPG-D007': 'error',
  'WPG-D008': 'info',
  'WPG-D009': 'error',
  'WPG-D010': 'info',
  'WPG-D011': 'warning',
  'WPG-D012': 'error',
  'WPG-D013': 'error',
  'WPG-D014': 'error',
  'WPG-D015': 'warning',
};

/** Where a diagnostic is about, and what fills its message. */
export interface DiagnosticFacts {
  readonly path: string;
  readonly source: string;
  readonly detail?: string;
  readonly locale?: string;
}

/** The diagnostic of a code, with its translated message and hint. */
export function createDiagnostic(
  code: string,
  { path, source, detail = '', locale = 'en' }: DiagnosticFacts,
): WarPropertyDescriptorDiagnostic {
  setGridMessages();
  const name = `propertyGrid${code.slice(4)}`;
  return {
    code,
    severity: SEVERITIES[code]!,
    path,
    source,
    message: lookupMessage(name, locale, { name: path, detail }),
    hint: lookupMessage(`${name}Hint`, locale),
  };
}

/** One per code and path: the same cause is told once. */
export function getUniqueDiagnostics(
  list: readonly WarPropertyDescriptorDiagnostic[],
): WarPropertyDescriptorDiagnostic[] {
  return [
    ...new Map(list.map((one) => [`${one.code} ${one.path}`, one])).values(),
  ];
}
