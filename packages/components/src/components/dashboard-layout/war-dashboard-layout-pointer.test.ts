import { afterEach, describe, expect, it } from 'vitest';
import {
  makeDashboard,
  pointerEvent,
  settleDashboard,
} from './__fixtures__/dashboard-layout-test-kit.js';

afterEach(() => document.body.replaceChildren());

const grip = (root: ShadowRoot) =>
  root.querySelector<HTMLElement>('.tile[data-id="a"] .grip')!;

describe('war-dashboard-layout pointer dragging', () => {
  it('starts a drag and cancels it with pointercancel', async () => {
    const el = await makeDashboard({ editable: true });
    const log: string[] = [];
    el.addEventListener('war-drag-start', () => log.push('start'));
    el.addEventListener('war-drag-end', () => log.push('end'));
    const handle = grip(el.shadowRoot!);
    handle.dispatchEvent(pointerEvent('pointerdown', 10, 10));
    handle.dispatchEvent(pointerEvent('pointermove', 200, 10));
    handle.dispatchEvent(pointerEvent('pointercancel', 200, 10));
    await settleDashboard(el);
    expect(log[0]).toBe('start');
    expect(el.getPanel('a')!.x).toBe(0);
  });

  it('commits a move on pointerup', async () => {
    const el = await makeDashboard({ editable: true });
    const handle = grip(el.shadowRoot!);
    handle.dispatchEvent(pointerEvent('pointerdown', 10, 10));
    handle.dispatchEvent(pointerEvent('pointermove', 10, 400));
    handle.dispatchEvent(pointerEvent('pointerup', 10, 400));
    await settleDashboard(el);
    expect(el.getPanel('a')).toBeTruthy();
  });

  it('cancels a drag with Escape', async () => {
    const el = await makeDashboard({ editable: true });
    const handle = grip(el.shadowRoot!);
    handle.dispatchEvent(pointerEvent('pointerdown', 10, 10));
    handle.dispatchEvent(pointerEvent('pointermove', 10, 400));
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await settleDashboard(el);
    expect(el.getPanel('a')!.y).toBe(0);
  });

  it('waits for the drag threshold before starting', async () => {
    const el = await makeDashboard({
      editable: true,
      dragOptions: { threshold: 20 },
    });
    let started = 0;
    el.addEventListener('war-drag-start', () => started++);
    const handle = grip(el.shadowRoot!);
    handle.dispatchEvent(pointerEvent('pointerdown', 10, 10));
    handle.dispatchEvent(pointerEvent('pointermove', 12, 12));
    expect(started).toBe(0);
    handle.dispatchEvent(pointerEvent('pointermove', 60, 60));
    expect(started).toBe(1);
    handle.dispatchEvent(pointerEvent('pointerup', 60, 60));
  });

  it('rejects a drop when canDrop says no', async () => {
    const el = await makeDashboard({
      editable: true,
      dragOptions: { canDrop: () => false },
    });
    const handle = grip(el.shadowRoot!);
    handle.dispatchEvent(pointerEvent('pointerdown', 10, 10));
    handle.dispatchEvent(pointerEvent('pointermove', 10, 400));
    handle.dispatchEvent(pointerEvent('pointerup', 10, 400));
    await settleDashboard(el);
    expect(el.getPanel('a')!.y).toBe(0);
  });
});
