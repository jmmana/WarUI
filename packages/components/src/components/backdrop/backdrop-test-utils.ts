import { vi } from 'vitest';
import { WarBackdrop, type WarBackdropEventDetail } from './war-backdrop.js';

export async function add(
  attributes: Record<string, string> = {},
  parent: HTMLElement | ShadowRoot = document.body,
): Promise<WarBackdrop> {
  const el = new WarBackdrop();
  for (const [name, value] of Object.entries(attributes))
    el.setAttribute(name, value);
  parent.append(el);
  await el.updateComplete;
  return el;
}

export const part = (el: WarBackdrop, name: string): HTMLElement =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`)!;
export const prop = (el: WarBackdrop, name: string): string =>
  part(el, 'base').style.getPropertyValue(name);

export function record(el: HTMLElement): string[] {
  const log: string[] = [];
  for (const name of ['show', 'shown', 'hide', 'hidden'])
    el.addEventListener(`war-${name}`, (event) => {
      log.push(
        `${name}:${(event as CustomEvent<WarBackdropEventDetail>).detail.cause}`,
      );
    });
  return log;
}

export function reduceMotion(): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('prefers-reduced-motion'),
    addEventListener() {},
    removeEventListener() {},
  }));
  window.matchMedia = globalThis.matchMedia;
}
