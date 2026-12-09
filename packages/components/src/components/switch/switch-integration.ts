import { WarSwitch } from './war-switch.js';

/** Drives a switch from tests without internal selectors. */
export const warSwitchTestUtils = {
  async setData(element: WarSwitch, data: unknown): Promise<void> {
    element.fromData(data);
    await element.updateComplete;
  },
  /** Performs a user interaction, so `war-change` stays cancelable. */
  async interact(element: WarSwitch, action: 'click' | 'focus'): Promise<void> {
    await element.updateComplete;
    const button = element.shadowRoot?.querySelector('button');
    if (action === 'click') button?.click();
    else button?.focus();
    await element.updateComplete;
  },
};

const escape = (text: string) =>
  text.replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c,
  );

/**
 * Server markup that works without scripts (a native checkbox) and upgrades in
 * place with `progressive`. It uses no browser APIs, so server and client match.
 */
export function renderStaticWarSwitch(props: {
  label: string;
  name?: string;
  checked?: boolean;
  disabled?: boolean;
}): string {
  const flags = `${props.checked ? ' checked' : ''}${props.disabled ? ' disabled' : ''}`;
  const name = props.name ? ` name="${escape(props.name)}"` : '';
  return `<war-switch progressive ssr${name}${flags}><input type="checkbox" data-fallback${name}${flags}>${escape(props.label)}</war-switch>`;
}

/**
 * Registers a second, independent copy of the element under another prefix,
 * optionally in a scoped registry, for micro-frontends. Returns the tag name.
 */
export function registerWarSwitch(
  options: { prefix?: string; registry?: CustomElementRegistry } = {},
): string {
  const tag = `${options.prefix ?? 'war'}-switch`;
  const registry = options.registry ?? globalThis.customElements;
  if (registry && !registry.get(tag))
    registry.define(tag, class extends WarSwitch {});
  return tag;
}
