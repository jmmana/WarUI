/** Registers a copy under `<prefix>-tabs` for a micro-frontend. */
export async function registerTabsAs(
  prefix: string,
  registry: CustomElementRegistry = customElements,
): Promise<string> {
  const tag = `${prefix}-tabs`;
  if (!registry.get(tag)) {
    const { WarTabs } = await import('./war-tabs.js');
    if (!registry.get(tag)) registry.define(tag, class extends WarTabs {});
  }
  return tag;
}
