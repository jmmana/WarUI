import type { MaskedInputHost } from './masked-input-host.js';
import type { WarMaskedInput } from './war-masked-input.js';

/** Executes place for WarMaskedInput. */
export function place(self: MaskedInputHost, input: HTMLInputElement): void {
  const overlay =
    self.renderRoot.querySelector<HTMLElement>('.ghost, .boxes');
  if (!overlay) return;
  const host = self.getBoundingClientRect();
  const box = input.getBoundingClientRect();
  const style = getComputedStyle(input);
  overlay.style.left = `${box.left - host.left + parseFloat(style.paddingLeft || '0')}px`;
  overlay.style.top = `${box.top - host.top}px`;
  overlay.style.height = `${box.height}px`;
  overlay.style.lineHeight = `${box.height}px`;
  overlay.style.fontSize = style.fontSize;
}
