/** Registers a group of custom elements under a configurable prefix. */
export function defineWarElement(
  name: string,
  constructor: CustomElementConstructor,
  options: { prefix?: string; registry?: CustomElementRegistry } = {},
): string {
  const tag = `${options.prefix ?? 'war'}-${name}`;
  const registry = options.registry ?? globalThis.customElements;
  if (!registry) return tag;
  const existing = registry.get(tag);
  // A server build can load a module twice (two Next.js routers in one
  // process); only a browser page must not hold two copies.
  if (existing && existing !== constructor && globalThis.window)
    throw new Error(`Custom element ${tag} is already registered`);
  if (!existing) registry.define(tag, constructor);
  return tag;
}
