import type { WarTextArea } from './war-text-area.js';

/** Defines an isolated subclass of the text area under a custom tag name, or returns the one already registered. */
export function registerScopedTextArea(
  Base: typeof WarTextArea,
  tagName: string,
  registry: CustomElementRegistry,
): typeof WarTextArea {
  if (!/^[a-z][.0-9_a-z-]*-[.0-9_a-z-]*$/.test(tagName)) {
    throw new TypeError(`Invalid custom element name: ${tagName}`);
  }
  const existing = registry.get(tagName);
  if (existing) {
    if (existing !== Base && !(existing.prototype instanceof Base)) {
      throw new DOMException(
        `Custom element already defined: ${tagName}`,
        'NotSupportedError',
      );
    }
    return existing as typeof WarTextArea;
  }
  const inferredPrefix = tagName.endsWith('-text-area')
    ? tagName.slice(0, -'-text-area'.length)
    : '';
  class ScopedWarTextArea extends Base {
    override connectedCallback(): void {
      if (inferredPrefix && !this.tagPrefix && !this.hasAttribute('tag-prefix')) {
        this.tagPrefix = inferredPrefix;
      }
      super.connectedCallback();
    }
  }
  registry.define(tagName, ScopedWarTextArea);
  return ScopedWarTextArea;
}
