import type { WarResizableBox } from '@warlockcode/warui';
import { defineKitExample, type KitDemo } from './kit-example.js';

export const warResizableBoxExample = defineKitExample<WarResizableBox>({
  tag: 'war-resizable-box',
  react: 'WarResizableBox',
  events: [
    'war-resize-start',
    'war-resize',
    'war-resize-end',
    'war-resize-cancel',
    'war-error',
  ],
  prepare(box, { el }) {
    box.setAttribute('label', 'Notes');
    for (const [name, value] of [
      ['width', '320'],
      ['height', '200'],
      ['min-width', '120'],
      ['min-height', '80'],
    ] as const)
      if (!box.hasAttribute(name)) box.setAttribute(name, value);
    box.append(el('p', 'Drag a handle, or focus one and use the arrow keys.'));
  },
  show: (box) => box.resetSize(),
  showLabel: 'Reset size',
});

/** Drags a handle with real pointer events. */
export async function drag(
  s: WarResizableBox,
  handle: string,
  dx: number,
  dy: number,
  type: 'mouse' | 'touch' | 'pen' = 'mouse',
): Promise<void> {
  await s.updateComplete;
  const el = s.shadowRoot!.querySelector<HTMLElement>(`.handle.${handle}`);
  if (!el) throw new Error(`No ${handle} handle`);
  const r = el.getBoundingClientRect();
  const x = r.x + r.width / 2;
  const y = r.y + r.height / 2;
  const at = (clientX: number, clientY: number) => ({
    pointerId: 7,
    pointerType: type,
    button: 0,
    clientX,
    clientY,
    bubbles: true,
    composed: true,
    isPrimary: true,
  });
  el.dispatchEvent(new PointerEvent('pointerdown', at(x, y)));
  el.dispatchEvent(new PointerEvent('pointermove', at(x + dx / 2, y + dy / 2)));
  el.dispatchEvent(new PointerEvent('pointermove', at(x + dx, y + dy)));
  await s.updateComplete;
  el.dispatchEvent(new PointerEvent('pointerup', at(x + dx, y + dy)));
  await s.updateComplete;
}

/** Presses a key on a handle. */
export async function press(
  s: WarResizableBox,
  handle: string,
  key: string,
  shiftKey = false,
): Promise<void> {
  await s.updateComplete;
  const el = s.shadowRoot!.querySelector<HTMLElement>(`.handle.${handle}`);
  if (!el) throw new Error(`No ${handle} handle`);
  el.focus();
  el.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      shiftKey,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
  await s.updateComplete;
}

export function size(s: WarResizableBox): string {
  const { width, height } = s.getSize();
  return `${Math.round(width)} x ${Math.round(height)}`;
}

/** A range input in the button bar of the example. */
export function slider(
  demo: Pick<KitDemo<WarResizableBox>, 'stage' | 'doc'>,
  label: string,
  min: number,
  max: number,
  value: number,
  onInput: (value: number) => void,
): HTMLInputElement {
  const wrap = demo.doc.createElement('label');
  wrap.textContent = `${label} `;
  const input = demo.doc.createElement('input');
  input.type = 'range';
  input.min = String(min);
  input.max = String(max);
  input.value = String(value);
  input.addEventListener('input', () => onInput(Number(input.value)));
  wrap.append(input);
  demo.stage.firstElementChild?.append(wrap);
  return input;
}
