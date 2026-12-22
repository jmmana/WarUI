/** Drag and keyboard reordering, loaded while `reorderable` is set. */
import { WarAccordionDrag } from '../accordion-list-drag.js';
import { WarAccordionGrab } from '../accordion-list-grab.js';
import type { AccordionReorderHost } from '../accordion-list-reorder-host.js';
import type { WarAccordionItem } from '../war-accordion-item.js';

const drags = new WeakMap<object, WarAccordionDrag>();
const grabs = new WeakMap<object, WarAccordionGrab>();

/** Starts a pointer drag on the accordion. */
export function handlePointerDown(host: object, event: PointerEvent): void {
  let drag = drags.get(host);
  if (!drag)
    drags.set(
      host,
      (drag = new WarAccordionDrag(host as AccordionReorderHost)),
    );
  drag.handlePointerDown(event);
}

/** Applies a key pressed on a drag handle. */
export function handleGrabKey(
  host: object,
  item: WarAccordionItem,
  key: string,
): void {
  let grab = grabs.get(host);
  if (!grab)
    grabs.set(
      host,
      (grab = new WarAccordionGrab(host as AccordionReorderHost)),
    );
  grab.handleGrabKey(item, key);
}
