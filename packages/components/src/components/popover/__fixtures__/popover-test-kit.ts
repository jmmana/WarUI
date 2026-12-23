import '../war-popover.js';
import type { WarPopover } from '../war-popover.js';

/** Waits a few milliseconds for async work to finish. */
export const wait = (ms = 5): Promise<void> =>
  new Promise((done) => setTimeout(done, ms));

/** Creates a connected popover with a button in the trigger slot. */
export async function makePopover(props: Partial<WarPopover> = {}) {
  const pop = document.createElement('war-popover') as WarPopover;
  Object.assign(
    pop,
    { transition: 'none', openDelay: 0, closeDelay: 0 },
    props,
  );
  const anchor = document.createElement('button');
  anchor.slot = 'trigger';
  anchor.textContent = 'Open';
  pop.append(anchor);
  document.body.append(pop);
  await pop.updateComplete;
  await Promise.resolve();
  const $ = (selector: string) =>
    pop.shadowRoot!.querySelector<HTMLElement>(selector)!;
  return { pop, anchor, $ };
}

/** Builds a pointer event with the fields the popover reads. */
export function pointer(type: string, x = 0, y = 0, pointerType = 'mouse') {
  return new PointerEvent(type, {
    bubbles: true,
    clientX: x,
    clientY: y,
    pointerType,
    pointerId: 1,
  });
}
