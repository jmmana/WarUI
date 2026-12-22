/** `auto-discover`: the list built from the headings of the content. */
import type { AnchorHost } from '../anchor-host.js';
import { nestAnchorHeadings } from '../anchor-headings.js';

/** The id of a heading, made from its label when it has none. */
function getId(heading: HTMLElement, label: string, index: number): string {
  heading.id ||= `${
    label
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-|-$/g, '') || 'section'
  }-${index + 1}`;
  return heading.id;
}

/** Reads the headings that match `selector`; keeps the list when nothing changed. */
export function applyDiscover(host: AnchorHost): void {
  const root = host.scroller ?? host.ownerDocument.body;
  const headings = [...root.querySelectorAll<HTMLElement>(host.selector)]
    .filter((heading) => !host.contains(heading))
    .map((heading, index) => {
      const label =
        heading.dataset['anchorLabel'] ?? heading.textContent?.trim() ?? '';
      return {
        id: getId(heading, label, index),
        label,
        level: Number(/^H(\d)$/.exec(heading.tagName)?.[1] ?? 1),
      };
    });
  const next = nestAnchorHeadings(headings);
  if (JSON.stringify(next) !== JSON.stringify(host.discovered))
    host.discovered = next;
}
