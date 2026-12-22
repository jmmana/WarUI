/** Sticky item and section headings, loaded while a sticky prop is set. */
import type { PropertyValues } from 'lit';
import {
  AccordionStickyHeaders,
  type AccordionStickyHost,
} from '../accordion-list-sticky-headers.js';

const states = new WeakMap<object, AccordionStickyHeaders>();

/** Re-pins headings and listeners for the properties that changed. */
export function sync(host: object, changed: PropertyValues): void {
  let state = states.get(host);
  if (!state)
    states.set(
      host,
      (state = new AccordionStickyHeaders(host as AccordionStickyHost)),
    );
  state.syncListeners(changed);
  state.syncSections(changed);
}

/** Drops the scroll listener and observer of a disconnected accordion. */
export function closeSticky(host: object): void {
  states.get(host)?.release();
}
