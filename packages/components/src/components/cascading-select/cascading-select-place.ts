// Where the popup opens; part of the popup code.
import type { CascadingSelectHost } from './cascading-select-host.js';
import { getCascadingSelectInternals } from './cascading-select-internals.js';

/** Sets the side and alignment of the popup from the room around the field. */
export function setPopupPlacement(self: CascadingSelectHost): void {
  const internals = getCascadingSelectInternals(self);
  const popup = self.renderRoot.querySelector<HTMLElement>('.popup');
  if (!popup || self.inline) return;
  const [v, a] = self.placement.split('-');
  let vertical = v === 'top' ? 'top' : 'bottom';
  if (self.flip) {
    const host = self.getBoundingClientRect();
    const need = popup.getBoundingClientRect().height + self.offset;
    const room = self.ownerDocument.defaultView?.innerHeight ?? 0;
    const below = room - host.bottom;
    const above = host.top;
    if (vertical === 'bottom' && below < need && above > below)
      vertical = 'top';
    else if (vertical === 'top' && above < need && below > above)
      vertical = 'bottom';
  }
  const align = a === 'end' ? 'end' : 'start';
  if (vertical !== internals.vertical || align !== internals.align) {
    internals.vertical = vertical;
    internals.align = align;
    self.requestUpdate();
  }
}

export { setPopupPlacement as place };
