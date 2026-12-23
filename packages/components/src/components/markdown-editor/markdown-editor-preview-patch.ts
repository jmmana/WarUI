/** Puts new preview markup in place, keeping the blocks that did not change. */

/** The source lines of a block, 1-based and both included. */
export interface WarMarkdownEditorChangedBlock {
  startLine: number;
  endLine: number;
}

/** Attributes that only say where a block is in the source. */
const POSITIONS = [
  'data-line',
  'data-end',
  'data-sourcepos',
  'data-task-line',
];
const POSITION_PATTERN = / data-(?:line|end|sourcepos|task-line)="[^"]*"/g;

const getKey = (block: Element): string =>
  block.outerHTML.replace(POSITION_PATTERN, '');

const getParts = (block: Element): Element[] => [
  block,
  ...block.querySelectorAll('*'),
];

/** Moves the positions of a new block onto the equal one that stays. */
function applyPositions(kept: Element, next: Element): void {
  const parts = getParts(kept);
  getParts(next).forEach((part, i) => {
    for (const name of POSITIONS) {
      const value = part.getAttribute(name);
      if (value === null) parts[i]!.removeAttribute(name);
      else if (parts[i]!.getAttribute(name) !== value)
        parts[i]!.setAttribute(name, value);
    }
  });
}

function getLines(block: Element): WarMarkdownEditorChangedBlock | undefined {
  const start = block.getAttribute('data-line');
  if (start === null) return undefined;
  const end = Number(block.getAttribute('data-end'));
  return {
    startLine: Number(start) + 1,
    endLine: Math.max(end, Number(start) + 1),
  };
}

/**
 * Replaces only the blocks whose markup changed. Blocks are matched by what
 * they hold, so an insertion does not rebuild the ones after it, and a kept
 * block never moves, so it keeps its focus, scroll and loaded media.
 */
export function applyPreviewPatch(
  _editor: unknown,
  host: HTMLElement,
  htmlText: string,
  incremental: boolean,
): {
  total: number;
  reused: number;
  rendered: number;
  changedBlocks: WarMarkdownEditorChangedBlock[];
} {
  const tpl = document.createElement('template');
  tpl.innerHTML = htmlText;
  const next = [...tpl.content.children];
  const old = incremental ? [...host.children] : [];
  const places = new Map<string, number[]>();
  old.forEach((block, i) => {
    const key = getKey(block);
    const list = places.get(key);
    if (list) list.push(i);
    else places.set(key, [i]);
  });
  if (!incremental) host.replaceChildren();
  const added: Element[] = [];
  let at = 0;
  for (const block of next) {
    const list = places.get(getKey(block));
    while (list?.length && list[0]! < at) list.shift();
    const found = list?.shift();
    if (found === undefined) {
      host.insertBefore(block, old[at] ?? null);
      added.push(block);
      continue;
    }
    for (; at < found; at++) old[at]!.remove();
    applyPositions(old[found]!, block);
    at = found + 1;
  }
  for (const block of old.slice(at)) block.remove();
  return {
    total: next.length,
    reused: next.length - added.length,
    rendered: added.length,
    changedBlocks: added.flatMap((block) => getLines(block) ?? []),
  };
}
