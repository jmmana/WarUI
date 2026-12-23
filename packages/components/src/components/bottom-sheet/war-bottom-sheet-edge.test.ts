import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import {
  enableInstantTransitions,
  makeSheet,
  settle,
} from './__fixtures__/bottom-sheet-test-kit.js';

beforeAll(enableInstantTransitions);
afterEach(() => document.body.replaceChildren());

function pointer(type: string, y: number): PointerEvent {
  return new PointerEvent(type, { pointerId: 1, button: 0, clientY: y });
}

describe('war-bottom-sheet edge reveal', () => {
  it('opens when the edge is dragged far enough', async () => {
    const sheet = await makeSheet({ edgeReveal: true, edgeSize: 20 });
    const edge = sheet.shadowRoot!.querySelector<HTMLElement>('[part="edge"]')!;
    edge.dispatchEvent(pointer('pointerdown', 500));
    edge.dispatchEvent(pointer('pointermove', 440));
    expect(edge.style.height).toBe('80px');
    edge.dispatchEvent(pointer('pointerup', 440));
    await settle(sheet);
    expect(sheet.open).toBe(true);
  });

  it('stays closed after a short drag or a cancel', async () => {
    const sheet = await makeSheet({ edgeReveal: true, edgeSize: 20 });
    const edge = sheet.shadowRoot!.querySelector<HTMLElement>('[part="edge"]')!;
    edge.dispatchEvent(pointer('pointerdown', 500));
    edge.dispatchEvent(pointer('pointermove', 490));
    edge.dispatchEvent(pointer('pointerup', 490));
    edge.dispatchEvent(pointer('pointerdown', 500));
    edge.dispatchEvent(pointer('pointermove', 400));
    edge.dispatchEvent(pointer('pointercancel', 400));
    await settle(sheet);
    expect(sheet.open).toBe(false);
  });
});
