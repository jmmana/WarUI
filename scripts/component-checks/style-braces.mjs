// Every css`` literal must have balanced braces. A literal is parsed as its own
// stylesheet, so a rule cut across two files is silently dropped or unscoped.
// Literals joined into one with css`${a}${b}` are not an exception.
import { defaultSrc, isSource, read, rel, walk } from './lib.mjs';

/** Broken before this check existed; fix the file and delete its entry. */
export const KNOWN_UNBALANCED = [
  'components/toast/toaster-styles-layout.ts',
  'components/toast/toaster-styles-states.ts',
  'components/toast/toaster-styles-theme.ts',
];

/** Returns the text of one template literal from `start`, without its `${}` parts. */
function readLiteral(source, start) {
  let text = '';
  let depth = 0;
  for (let i = start; i < source.length; i++) {
    const char = source[i];
    if (!depth && char === '`') break;
    if (!depth && source.startsWith('${', i)) {
      depth = 1;
      i++;
    } else if (depth) depth += (char === '{') - (char === '}');
    else text += char;
  }
  return text;
}

/** True when the braces of one CSS text open and close in order. */
export function hasBalancedBraces(css) {
  const bare = css.replace(/\/\*[\s\S]*?\*\/|"[^"\n]*"|'[^'\n]*'/g, '');
  let depth = 0;
  for (const char of bare) {
    if (char === '{') depth++;
    else if (char === '}' && --depth < 0) return false;
  }
  return depth === 0;
}

/** Returns the files under `srcDir` (relative paths) with an unbalanced css`` literal. */
export function findUnbalancedStyles(srcDir = defaultSrc) {
  return walk(srcDir, isSource)
    .filter((file) => {
      const source = read(file);
      return [...source.matchAll(/(?<![-\w])css`/g)].some(
        (match) => !hasBalancedBraces(readLiteral(source, match.index + 4)),
      );
    })
    .map((file) => rel(file, srcDir));
}
