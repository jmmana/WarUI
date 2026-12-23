import type { WarInputGroup } from '../war-input-group.js';

/** Helper for tests: create input group. */
export async function createInputGroup(props: Partial<WarInputGroup> = {}) {
  const g = document.createElement('war-input-group') as WarInputGroup;
  Object.assign(g, props);
  document.body.append(g);
  await g.updateComplete;
  const $ = <T extends HTMLElement = HTMLInputElement>(selector: string) =>
    g.shadowRoot!.querySelector<T>(selector)!;
  const type = async (part: string, text: string) => {
    const input = $(`[data-part="${part}"]`);
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    await g.updateComplete;
  };
  const key = (
    target: HTMLElement,
    k: string,
    init: KeyboardEventInit = {},
  ) => {
    const event = new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true,
      composed: true,
      ...init,
    });
    target.dispatchEvent(event);
    return event;
  };
  return { g, $, type, key };
}
