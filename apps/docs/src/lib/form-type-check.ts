/**
 * Type-checks a snippet in the browser. The TypeScript compiler is loaded on
 * the first check only, and reads the path types war-form ships.
 */
import pathTypes from '../../../../packages/components/src/components/form/form-path-types.ts?raw';

/** Only what the path types and the snippets name, so no `lib.d.ts` is loaded. */
const LIB = `interface Array<T> { readonly length: number; [n: number]: T }
interface ReadonlyArray<T> { readonly length: number; readonly [n: number]: T }
interface Boolean {} interface Number {} interface Object {} interface RegExp {}
interface String { readonly length: number } interface Date { getTime(): number }
interface Function {} interface CallableFunction {} interface NewableFunction {}
interface IArguments {}
type NonNullable<T> = T & {};
`;

/** The form every snippet writes to: `setValue` is typed as war-form types it. */
export const FORM_TYPES = `import type { WarFormFieldPath, WarFormFieldPathValue } from './paths';

interface Values {
  address?: { city: string; zip: string | null };
  items: { qty: number }[];
  pay: { card: string } | { iban: string };
  range: [from: number, to: number];
}

declare const values: Values;
declare const form: {
  setValue<P extends WarFormFieldPath<Values>>(
    path: P,
    value: WarFormFieldPathValue<Values, P>,
  ): void;
};
`;

export interface TypeError {
  /** The line of the snippet, from 1. */
  line: number;
  message: string;
}

/**
 * What the compiler says of `snippet`, written after `types`; `isStrict` makes
 * an array item possibly missing.
 */
export async function checkSnippet(
  snippet: string,
  isStrict = false,
  types = FORM_TYPES,
): Promise<TypeError[]> {
  const { default: ts } = await import('typescript');
  const files: Record<string, string> = {
    '/lib.d.ts': LIB,
    '/paths.ts': pathTypes,
    '/snippet.ts': types + snippet,
  };
  const options = {
    strict: true,
    noEmit: true,
    noLib: true,
    noUncheckedIndexedAccess: isStrict,
    target: ts.ScriptTarget.ES2022,
  };
  const program = ts.createProgram(['/lib.d.ts', '/snippet.ts'], options, {
    getSourceFile: (name, version) =>
      name in files
        ? ts.createSourceFile(name, files[name]!, version)
        : undefined,
    fileExists: (name) => name in files,
    readFile: (name) => files[name],
    getDefaultLibFileName: () => '/lib.d.ts',
    writeFile: () => {},
    getCurrentDirectory: () => '/',
    getCanonicalFileName: (name) => name,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => '\n',
  });
  const above = types.split('\n').length - 1;
  return ts.getPreEmitDiagnostics(program).map((found) => {
    const at = found.file?.getLineAndCharacterOfPosition(found.start ?? 0);
    return {
      line: (at?.line ?? above) - above + 1,
      message: ts.flattenDiagnosticMessageText(found.messageText, ' '),
    };
  });
}
