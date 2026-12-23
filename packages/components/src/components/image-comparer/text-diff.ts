/** The word difference of two texts, apart from the pixel comparison of images. */
export interface WarTextChange {
  kind: 'added' | 'removed' | 'same';
  text: string;
}

/** Word by word difference of two texts; the texts come from the host, nothing is read from pixels. */
export function computeTextDiff(before: string, after: string): WarTextChange[] {
  const a = before.split(/\s+/).filter(Boolean);
  const b = after.split(/\s+/).filter(Boolean);
  const table = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0),
  );
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      table[i]![j] =
        a[i] === b[j]
          ? table[i + 1]![j + 1]! + 1
          : Math.max(table[i + 1]![j]!, table[i]![j + 1]!);
  const out: WarTextChange[] = [];
  let i = 0;
  let j = 0;
  const push = (kind: WarTextChange['kind'], text: string) => {
    const last = out.at(-1);
    if (last?.kind === kind) last.text += ` ${text}`;
    else out.push({ kind, text });
  };
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      push('same', a[i]!);
      i++;
      j++;
    } else if (
      j < b.length &&
      (i === a.length || table[i]![j + 1]! >= table[i + 1]![j]!)
    )
      push('added', b[j++]!);
    else push('removed', a[i++]!);
  }
  return out;
}
