const unesc = (s: string, sep: string): string =>
  s
    .split('\\' + sep)
    .join(sep)
    .split('\\\\')
    .join('\\');
/** Splits on separators that are not escaped with a backslash. */
export function treeSplitPath(path: string, sep: string): string[] {
  const parts: string[] = [];
  let cur = '';
  for (let i = 0; i < path.length; i++) {
    if (
      path[i] === '\\' &&
      (path.startsWith(sep, i + 1) || path[i + 1] === '\\')
    ) {
      cur += path.charAt(i) + path.charAt(i + 1);
      i++;
    } else if (path.startsWith(sep, i)) {
      parts.push(cur);
      cur = '';
      i += sep.length - 1;
    } else cur += path.charAt(i);
  }
  parts.push(cur);
  return parts.map((p) => unesc(p, sep).trim()).filter((p) => p !== '');
}
