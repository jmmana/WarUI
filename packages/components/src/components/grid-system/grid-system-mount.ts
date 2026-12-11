import { WarGridSystem } from './war-grid-system.js';

const registrations = new WeakMap<
  CustomElementRegistry,
  Map<string, CustomElementConstructor>
>();

/** Mount an isolated grid in an application-owned element or shadow root.
 * Disposal removes only this grid; the caller retains ownership of the container.
 */
export function mountGridSystem(
  container: HTMLElement | ShadowRoot,
  options: {
    tagPrefix?: string;
    properties?: Partial<WarGridSystem>;
  } = {},
): { element: WarGridSystem; dispose(): void } {
  const registry = container.ownerDocument.defaultView?.customElements;
  if (!registry)
    throw new Error('A browser custom element registry is required');
  const prefix = options.tagPrefix ?? 'war';
  if (!/^[a-z][a-z0-9-]*$/.test(prefix))
    throw new TypeError('Invalid grid tag prefix');
  const tag = `${prefix}-grid-system`;
  let known = registrations.get(registry);
  if (!known)
    registrations.set(
      registry,
      (known = new Map<string, CustomElementConstructor>()),
    );
  if (prefix !== 'war' && !known.has(tag)) {
    WarGridSystem.registerAs(prefix, registry);
    known.set(tag, registry.get(tag)!);
  }
  if (known.has(tag) && registry.get(tag) !== known.get(tag))
    throw new Error(`Conflicting registration for ${tag}`);
  const element = container.ownerDocument.createElement(tag) as WarGridSystem;
  Object.assign(element, options.properties);
  container.append(element);
  return { element, dispose: () => element.remove() };
}
