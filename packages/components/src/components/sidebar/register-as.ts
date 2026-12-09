/** Registers a copy under `<prefix>-sidebar` for a micro-frontend. */
export async function registerSidebarAs(
  prefix: string,
  registry: CustomElementRegistry = customElements,
): Promise<string> {
  const tag = `${prefix}-sidebar`;
  if (!registry.get(tag)) {
    const { WarSidebar } = await import('./war-sidebar.js');
    if (!registry.get(tag)) registry.define(tag, class extends WarSidebar {});
  }
  return tag;
}
