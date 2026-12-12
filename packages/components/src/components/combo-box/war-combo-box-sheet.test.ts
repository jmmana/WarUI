import { afterEach, expect, it } from 'vitest';
import './war-combo-box.js';
import type { WarComboBox } from './war-combo-box.js';
import { SheetDrag, cleanSnaps, releaseSheet } from './combo-sheet.js';

afterEach(() => document.body.replaceChildren());

it('snaps to the nearest point, follows fast swipes and dismisses low drops', () => {
  const snaps = [0.5, 0.95];
  expect(cleanSnaps([0.95, 0.5, 2, -1])).toEqual([0.5, 0.95, 1]);
  expect(releaseSheet(snaps, 0.6, 0, true)).toEqual({ snap: 0.5 });
  expect(releaseSheet(snaps, 0.8, 0, true)).toEqual({ snap: 0.95 });
  expect(releaseSheet(snaps, 0.55, 1.2, true)).toEqual({ snap: 0.95 });
  expect(releaseSheet(snaps, 0.2, 0, true)).toEqual({ dismiss: true });
  expect(releaseSheet(snaps, 0.2, 0, false)).toEqual({ snap: 0.5 });
  const drag = new SheetDrag(() => 1000);
  drag.start(800, 0.5, 0);
  expect(drag.move(600, 100)).toBeCloseTo(0.7);
  expect(drag.velocity).toBeGreaterThan(1);
});

async function open(): Promise<WarComboBox> {
  const box = document.createElement('war-combo-box') as WarComboBox;
  box.popupMode = 'bottomSheet';
  box.options = ['Alpha', 'Beta'];
  document.body.append(box);
  await box.updateComplete;
  box.show();
  await box.updateComplete;
  return box;
}

function pointer(type: string, y: number, time: number): PointerEvent {
  const e = new Event(type, { bubbles: true }) as PointerEvent;
  Object.defineProperties(e, {
    clientY: { value: y },
    buttons: { value: 1 },
    timeStamp: { value: time },
    pointerId: { value: 1 },
  });
  return e;
}

it('COMB-A06-F19 opens at the initial snap with a handle and backdrop, snaps and dismisses', async () => {
  const box = await open();
  const snaps: number[] = [];
  box.addEventListener('war-sheet-snap-change', (e) =>
    snaps.push((e as CustomEvent<{ snap: number }>).detail.snap),
  );
  const root = box.shadowRoot!;
  expect(box.sheetSnap).toBe(0.5);
  expect(root.querySelector('[part=sheet-backdrop]')).not.toBeNull();
  const list = root.querySelector<HTMLElement>('[part=listbox]')!;
  expect(list.getAttribute('style')).toContain('bottom: 0');
  const handle = root.querySelector('[part=sheet-handle]')!;
  const height = window.innerHeight;
  handle.dispatchEvent(pointer('pointerdown', height, 0));
  handle.dispatchEvent(pointer('pointermove', height * 0.55, 400));
  handle.dispatchEvent(pointer('pointerup', height * 0.55, 450));
  await box.updateComplete;
  expect(snaps.at(-1)).toBe(0.95);
  expect(box.sheetSnap).toBe(0.95);
  handle.dispatchEvent(pointer('pointerdown', 0, 500));
  handle.dispatchEvent(pointer('pointermove', height * 0.9, 900));
  handle.dispatchEvent(pointer('pointerup', height * 0.9, 950));
  await box.updateComplete;
  expect(snaps.at(-1)).toBe(0);
  expect(root.querySelector('[part=sheet-backdrop]')).toBeNull();
});

it('COMB-A06-F19 the backdrop closes the sheet', async () => {
  const box = await open();
  box.shadowRoot!.querySelector<HTMLElement>('[part=sheet-backdrop]')!.click();
  await box.updateComplete;
  expect(box.shadowRoot!.querySelector('[part=sheet-backdrop]')).toBeNull();
});
