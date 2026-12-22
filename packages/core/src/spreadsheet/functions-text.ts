/** Text functions beyond the shared set. */
import { SheetError } from '../grid/sheet-errors.js';
import { toText, type FunctionRegistry } from '../grid/sheet-functions.js';
import { cellsOf, definer, numberArg, textArg } from './function-arguments.js';

const maxText = 32_767;

/** Registers SUBSTITUTE, REPLACE, FIND, SEARCH, REPT, PROPER, EXACT, TEXTJOIN and VALUE. */
export function registerTextFunctions(registry: FunctionRegistry): void {
  const reg = definer(registry);
  reg('SUBSTITUTE', 3, 3, ([text, from, to]) =>
    textArg(from) === ''
      ? textArg(text)
      : textArg(text).split(textArg(from)).join(textArg(to)),
  );
  reg('REPLACE', 4, 4, ([text, start, count, to]) => {
    const source = textArg(text);
    const at = numberArg(start) - 1;
    if (at < 0 || numberArg(count) < 0) return new SheetError('#VALUE!');
    return (
      source.slice(0, at) + textArg(to) + source.slice(at + numberArg(count))
    );
  });
  const locate = (name: string, fold: (s: string) => string) =>
    reg(name, 2, 3, ([needle, text, start]) => {
      const from = start === undefined ? 1 : numberArg(start);
      const at = fold(textArg(text)).indexOf(fold(textArg(needle)), from - 1);
      return from < 1 || at < 0 ? new SheetError('#VALUE!') : at + 1;
    });
  locate('FIND', (s) => s);
  locate('SEARCH', (s) => s.toLowerCase());
  reg('REPT', 2, 2, ([text, count]) => {
    const n = Math.trunc(numberArg(count));
    return n < 0 || textArg(text).length * n > maxText
      ? new SheetError('#VALUE!')
      : textArg(text).repeat(n);
  });
  reg('PROPER', 1, 1, ([text]) =>
    textArg(text)
      .toLowerCase()
      .replace(
        /(^|[^\p{L}])(\p{L})/gu,
        (_m, a: string, b: string) => a + b.toUpperCase(),
      ),
  );
  reg('EXACT', 2, 2, ([a, b]) => textArg(a) === textArg(b));
  reg('TEXTJOIN', 3, undefined, ([separator, skip, ...parts]) =>
    parts
      .flatMap((part) => cellsOf(part).map((v) => toText(v)))
      .filter((s) => s !== '' || numberArg(skip) === 0)
      .join(textArg(separator)),
  );
  reg('VALUE', 1, 1, ([text]) => numberArg(text));
}
