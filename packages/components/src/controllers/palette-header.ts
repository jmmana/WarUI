/** Minimal node shape so slot checks work without a DOM global. */
export interface SlotNodeLike {
  readonly nodeType: number;
  readonly textContent: string | null;
}

const ELEMENT_NODE = 1;
const TEXT_NODE = 3;

/** Header content may use at most this share of the palette's maxHeight before it scrolls itself. */
export const HEADER_MAX_HEIGHT_RATIO = 0.4;

export type PaletteRegion = 'header' | 'input' | 'list' | 'preview' | 'footer';

/**
 * Returns true when assigned slot nodes contain real content. Whitespace-only
 * text and comments are treated as absent, so an empty slot renders no region.
 */
export function hasSlotContent(nodes: readonly SlotNodeLike[]): boolean {
  return nodes.some(
    (node) =>
      node.nodeType === ELEMENT_NODE ||
      (node.nodeType === TEXT_NODE && (node.textContent ?? '').trim() !== ''),
  );
}

/** Maximum height in pixels for the header region; taller content scrolls within the header. */
export function headerMaxHeight(maxHeight: number): number {
  if (!Number.isFinite(maxHeight) || maxHeight <= 0)
    throw new RangeError('maxHeight must be a positive number');
  return Math.floor(maxHeight * HEADER_MAX_HEIGHT_RATIO);
}

/**
 * Returns the ID the dialog's aria-labelledby should reference, or undefined
 * when the header must not label the dialog.
 */
export function headerLabelledBy(options: {
  labelledByHeader: boolean;
  hasHeader: boolean;
  titleId?: string;
}): string | undefined {
  const { labelledByHeader, hasHeader, titleId } = options;
  if (!labelledByHeader || !hasHeader || !titleId) return undefined;
  if (/\s/.test(titleId))
    throw new TypeError('Header title ID must not contain whitespace');
  return titleId;
}

/** Sets or removes aria-labelledby on the dialog according to headerLabelledBy. */
export function applyHeaderLabelling(
  dialog: Pick<Element, 'setAttribute' | 'removeAttribute'>,
  options: { labelledByHeader: boolean; hasHeader: boolean; titleId?: string },
): void {
  const id = headerLabelledBy(options);
  if (id) dialog.setAttribute('aria-labelledby', id);
  else dialog.removeAttribute('aria-labelledby');
}

/**
 * DOM (and therefore tab) order of the palette regions. The header always sits
 * before the input; absent regions are omitted. The preview is not a tab stop
 * by default but keeps its place in reading order.
 */
export function paletteRegionOrder(present: {
  header?: boolean;
  preview?: boolean;
  footer?: boolean;
}): PaletteRegion[] {
  return [
    ...(present.header ? (['header'] as const) : []),
    'input',
    'list',
    ...(present.preview ? (['preview'] as const) : []),
    ...(present.footer ? (['footer'] as const) : []),
  ];
}