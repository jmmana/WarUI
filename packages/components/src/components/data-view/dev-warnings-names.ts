/** True when one insert, delete, replace or swap of neighbours turns `a` into `b`. */
function isOneEdit(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < a.length && a[start] === b[start]) start += 1;
  const rest = (text: string, skip: number) => text.slice(start + skip);
  if (a.length > b.length) return rest(a, 1) === rest(b, 0);
  if (a.length < b.length) return rest(a, 0) === rest(b, 1);
  const isSwap =
    a[start] === b[start + 1] &&
    a[start + 1] === b[start] &&
    rest(a, 2) === rest(b, 2);
  return isSwap || rest(a, 1) === rest(b, 1);
}

/** The option a misspelt name was meant to be, if one is close enough. */
export function getClosestName(
  name: string,
  options: ReadonlySet<string>,
): string | undefined {
  if (options.has(name)) return undefined;
  const lower = name.toLowerCase();
  for (const option of options) {
    if (option.toLowerCase() === lower) return option;
  }
  // Short names are too often one letter apart by chance.
  if (name.length < 5) return undefined;
  for (const option of options) {
    if (isOneEdit(name, option)) return option;
  }
  return undefined;
}
