/** Slot names of the regions of a card. */
export const CARD_REGION_SLOTS = [
  'header',
  'media',
  'media-replacement',
  'leading',
  'body',
  'footer',
  'actions',
  'badge',
  'empty',
  'skeleton',
  'context-menu',
  'overlay-top-start',
  'overlay-top-end',
  'overlay-bottom-start',
  'overlay-bottom-end',
] as const;

export type CardSlotName = (typeof CARD_REGION_SLOTS)[number] | 'default';

function meaningful(node: Node): boolean {
  if (node.nodeType === 1) return true;
  return node.nodeType === 3 && (node.textContent ?? '').trim() !== '';
}

/** Which slots of the host hold meaningful light DOM content. */
export function scanSlots(host: Element): ReadonlySet<CardSlotName> {
  const found = new Set<CardSlotName>();
  for (const node of host.childNodes) {
    const name =
      node.nodeType === 1
        ? (node as Element).getAttribute('slot') || 'default'
        : 'default';
    if (meaningful(node)) found.add(name as CardSlotName);
  }
  return found;
}

export function parseRatio(value: string | undefined): string | undefined {
  const match = /^\s*(\d+(?:\.\d+)?)\s*[/:]\s*(\d+(?:\.\d+)?)\s*$/.exec(
    value ?? '',
  );
  return match && Number(match[1]) > 0 && Number(match[2]) > 0
    ? `${match[1]} / ${match[2]}`
    : undefined;
}
