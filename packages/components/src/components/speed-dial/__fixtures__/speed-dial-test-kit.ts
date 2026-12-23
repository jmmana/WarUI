import '../war-speed-dial.js';
import type { WarSpeedDial } from '../war-speed-dial.js';

/** Mounts a speed dial with two sample actions and waits for its first render. */
export async function mountSpeedDial(
  props: Partial<WarSpeedDial> = {},
): Promise<WarSpeedDial> {
  const el = document.createElement('war-speed-dial') as WarSpeedDial;
  Object.assign(el, {
    label: 'Create',
    actions: [
      { id: 'a', label: 'Alpha' },
      { id: 'b', label: 'Beta' },
    ],
    ...props,
  });
  document.body.append(el);
  await el.updateComplete;
  return el;
}
