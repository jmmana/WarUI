/** Lazy loading and scoped registration of WarTextBox. */

/** Loads and registers WarTextBox on demand, so bundlers can split it out. */
export async function loadTextBox(): Promise<CustomElementConstructor> {
  await import('./war-text-box.js');
  return customElements.get('war-text-box') as CustomElementConstructor;
}

/**
 * Registers an independent copy of the element under `<prefix>-text-box`, so a
 * micro-frontend can use its own tag. Safe to call more than once.
 */
export async function registerTextBoxAs(
  prefix: string,
  registry: CustomElementRegistry = customElements,
): Promise<string> {
  const tag = `${prefix}-text-box`;
  if (!registry.get(tag)) {
    const { WarTextBox } = await import('./war-text-box.js');
    if (!registry.get(tag)) registry.define(tag, class extends WarTextBox {});
  }
  return tag;
}
