/** Flips the actions popup above the chip, or aligns it to the other edge, when it would leave the viewport. */
import type { WarChip } from '../war-chip.js';

export {
  handleChipOutsideClick,
  handleChipMenuButtonClick,
  handleChipMenuButtonKeydown,
  handleChipMenuKeydown,
  handleChipMenuClick,
} from '../chip-menu-actions.js';

export function positionMenu(host: WarChip): void {
  const root = host.shadowRoot;
  const menu = root?.querySelector<HTMLElement>('[part="menu"]');
  const base = root?.querySelector<HTMLElement>('[part="base"]');
  const view = host.ownerDocument.defaultView;
  if (!menu || !base || !view) return;
  const popup = menu.getBoundingClientRect();
  const anchor = base.getBoundingClientRect();
  const below = view.innerHeight - anchor.bottom;
  const flipUp = popup.height > below && anchor.top > below;
  const dir = (host as unknown as { direction: string }).direction;
  const overflowEnd = dir === 'rtl' ? popup.left < 0 : popup.right > view.innerWidth;
  if (flipUp) menu.setAttribute('data-placement', 'top');
  else menu.removeAttribute('data-placement');
  if (overflowEnd) menu.setAttribute('data-align', 'end');
  else menu.removeAttribute('data-align');
}
