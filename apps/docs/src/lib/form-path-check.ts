/** Type-checks a snippet in the browser with TypeScript and the form's path types. */
import ts from 'typescript';
import library from 'typescript/lib/lib.es5.d.ts?raw';
import types from '../../../../packages/components/src/components/form/form-path-types.ts?raw';

export const PRELUDE = `import type { FieldPath, FieldPathValue } from './types';
interface Values {
  address: { city: string; zip?: number };
  items: { qty: number }[];
}
declare function setValue<P extends FieldPath<Values>>(path: P, value: FieldPathValue<Values, P>): void;
`;

/** The compile errors of `code` after the prelude, one line each. */
export function checkSnippet(code: string, isStrict = false): string[] {
  const files: Record<string, string> = {
    '/main.ts': PRELUDE + code,
    '/types.ts': types,
    '/lib.d.ts': library,
  };
  const options: ts.CompilerOptions = {
    strict: true,
    noEmit: true,
    noUncheckedIndexedAccess: isStrict,
    target: ts.ScriptTarget.ES2022,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    module: ts.ModuleKind.ESNext,
    types: [],
  };
  const host: ts.CompilerHost = {
    getSourceFile: (name, version) => {
      const text = files[name];
      return text === undefined
        ? undefined
        : ts.createSourceFile(name, text, version);
    },
    getDefaultLibFileName: () => '/lib.d.ts',
    writeFile: () => {},
    getCurrentDirectory: () => '/',
    getCanonicalFileName: (name) => name,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => '\n',
    fileExists: (name) => name in files,
    readFile: (name) => files[name],
  };
  const program = ts.createProgram(['/main.ts'], options, host);
  return ts
    .getPreEmitDiagnostics(program)
    .map((found) => ts.flattenDiagnosticMessageText(found.messageText, ' '));
}
