/**
 * Where the screen selection is, also when it lives inside a shadow root.
 * Used by the rich text editor, the copy button and the chat quote button.
 */

/** The two ends of a selection: `anchor` is where it started, `focus` where it ends. */
export interface SurfaceSelection {
  anchorNode: Node;
  anchorOffset: number;
  focusNode: Node;
  focusOffset: number;
}

type ComposedRangesReader = (...roots: unknown[]) => StaticRange[];

/** The selection range inside `root`. Safari 17 takes the roots as plain arguments. */
function getShadowRange(selection: Selection, root: ShadowRoot): StaticRange | undefined {
  const read = (selection as unknown as { getComposedRanges?: ComposedRangesReader })
    .getComposedRanges;
  if (!read) return undefined;
  for (const argument of [{ shadowRoots: [root] }, root]) {
    try {
      const range = read.call(selection, argument)[0];
      if (range && root.contains(range.startContainer)) return range;
    } catch {
      // the other signature
    }
  }
  return undefined;
}

/**
 * Reads the selection seen from `root`. Chromium has `root.getSelection()`,
 * Firefox shows the nodes on the document selection, and Safari only gives them
 * through `getComposedRanges`.
 */
export function getSurfaceSelection(
  root: Document | ShadowRoot,
): SurfaceSelection | undefined {
  const scoped = (root as { getSelection?: () => Selection | null }).getSelection?.();
  const selection = scoped ?? (root.ownerDocument ?? root).getSelection?.();
  if (!selection) return undefined;
  const range = scoped ? undefined : getShadowRange(selection, root as ShadowRoot);
  if (range) {
    const isBackward = (selection as { direction?: string }).direction === 'backward';
    const start = { node: range.startContainer, offset: range.startOffset };
    const end = { node: range.endContainer, offset: range.endOffset };
    const [anchor, focus] = isBackward ? [end, start] : [start, end];
    return {
      anchorNode: anchor.node,
      anchorOffset: anchor.offset,
      focusNode: focus.node,
      focusOffset: focus.offset,
    };
  }
  const { anchorNode, anchorOffset, focusNode, focusOffset } = selection;
  if (!anchorNode || !focusNode) return undefined;
  return { anchorNode, anchorOffset, focusNode, focusOffset };
}
