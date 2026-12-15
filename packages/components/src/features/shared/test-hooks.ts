/** No motion in test mode, and `data-testid` on every part (`<id>-<last part name>`). */
export function apply(host: {
  testMode?: boolean;
  testId?: string | null;
  style: CSSStyleDeclaration;
  renderRoot: ParentNode;
}): void {
  if (host.testMode) host.style.setProperty('--war-motion-scale', '0');
  if (host.testId)
    for (const node of host.renderRoot.querySelectorAll('[part]'))
      node.setAttribute(
        'data-testid',
        `${host.testId}-${node.getAttribute('part')!.split(' ').pop()}`,
      );
}

/** The `data-testid` value for one named element, or undefined. */
export function testIdFor(
  testId: string | null | undefined,
  name: string,
): string | undefined {
  return testId ? `${testId}-${name}` : undefined;
}
