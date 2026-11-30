/** Sets aria-labelledby when every referenced ID is in the target's shadow root. */
export function labelWithinShadowRoot(
  target: Element,
  labels: readonly Element[],
): void {
  const root = target.getRootNode();
  if (!(root instanceof ShadowRoot))
    throw new TypeError('Target must be in a shadow root');
  for (const label of labels) {
    if (
      !label.id ||
      /\s/.test(label.id) ||
      label.getRootNode() !== root ||
      root.getElementById(label.id) !== label
    ) {
      throw new TypeError(
        'Label must have a resolvable ID in the target shadow root',
      );
    }
  }
  if (!labels.length) target.removeAttribute('aria-labelledby');
  else
    target.setAttribute(
      'aria-labelledby',
      [...new Set(labels.map((label) => label.id))].join(' '),
    );
}
