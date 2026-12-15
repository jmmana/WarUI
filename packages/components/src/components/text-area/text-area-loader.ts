/** Lazily imports and registers `<war-text-area>` (or `<prefix>-text-area`) on demand. */
export async function loadWarTextArea(options?: {
  prefix?: string;
  registry?: CustomElementRegistry;
}): Promise<string> {
  const mod = await import('./war-text-area.js');
  return mod.registerWarTextArea(options);
}
