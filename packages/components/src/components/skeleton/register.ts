import { WarSkeleton } from './war-skeleton.js';

const TAG = /^[a-z][a-z0-9._]*-[a-z0-9._-]*$/;

/**
 * Registers `<war-skeleton>` under a custom tag name so several WarUI versions
 * can live side by side (micro-frontends). Safe to call many times: the same
 * tag always resolves to the same constructor and never throws on repeats.
 * Returns the constructor registered for the tag, or `undefined` outside a
 * browser (no `customElements`).
 * @throws when the tag is not a valid custom element name or belongs to a foreign element.
 */
export function registerWarSkeleton(
  tagName = 'war-skeleton',
  registry: CustomElementRegistry | undefined = globalThis.customElements,
): CustomElementConstructor | undefined {
  if (!TAG.test(tagName))
    throw new Error(`"${tagName}" is not a valid custom element name`);
  if (!registry) return undefined;
  const existing = registry.get(tagName);
  if (existing) {
    if (existing === WarSkeleton || existing.prototype instanceof WarSkeleton)
      return existing;
    throw new Error(`Custom element ${tagName} is already registered`);
  }
  // A constructor can be defined only once, so every extra tag gets a subclass.
  const constructor =
    tagName === 'war-skeleton' ? WarSkeleton : class extends WarSkeleton {};
  registry.define(tagName, constructor);
  return constructor;
}
