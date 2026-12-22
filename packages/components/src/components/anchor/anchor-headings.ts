/** Heading nesting of `auto-discover`; re-exported by `anchor-model.js`. */
import type { WarAnchorItem } from './anchor-model.js';

/** Nests a flat heading list by heading level. @exception sync-public-contract */
export function nestAnchorHeadings(
  headings: readonly { id: string; label: string; level: number }[],
): WarAnchorItem[] {
  const root: WarAnchorItem[] = [];
  const stack: { level: number; children: WarAnchorItem[] }[] = [
    { level: 0, children: root },
  ];
  for (const { id, label, level } of headings) {
    while (stack.length > 1 && stack.at(-1)!.level >= level) stack.pop();
    const children: WarAnchorItem[] = [];
    stack.at(-1)!.children.push({ id, label, children });
    stack.push({ level, children });
  }
  return root;
}
