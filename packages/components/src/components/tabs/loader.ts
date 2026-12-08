/** Loads and registers WarTabs on demand, so bundlers can split it out. */
export async function loadTabs(): Promise<CustomElementConstructor> {
  await import('./war-tabs.js');
  return customElements.get('war-tabs') as CustomElementConstructor;
}
