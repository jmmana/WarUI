import { afterEach, describe, expect, it, vi } from 'vitest';
import { createDesigner, handlePress } from './editing-test-setup.js';
import { canReconnect, isReconnectable } from './edge-commands.js';

afterEach(() => document.body.replaceChildren());

type Designer = Awaited<ReturnType<typeof createDesigner>>;

const step = (designer: Designer, id: string) =>
  designer.value.steps.find((item) => item.id === id)!;

describe('war-workflow-designer manipulation', () => {
  it('brings back with undo what was selected', async () => {
    const designer = await createDesigner();
    await designer.select('a');
    await designer.moveSelection({ x: 40, y: 0 });
    await designer.select('e');
    await designer.undo();
    expect(designer.getSelection()).toEqual(['a']);
  });

  it('keeps one entry per nudge when joining is off', async () => {
    const options = { history: { coalesceNudges: false } };
    const designer = await createDesigner(options);
    await designer.select('a');
    await designer.nudge('right');
    await designer.nudge('right');
    expect(designer.getHistory()).toHaveLength(2);
  });

  it('adds, moves with the keys and removes a bend point', async () => {
    const designer = await createDesigner();
    const [link] = designer.value.connections;
    const changed = vi.fn();
    designer.addEventListener('war-edge-route-change', changed);
    const points = () => designer.value.connections[0]!.waypoints;
    await designer.addWaypoint(link!.id, { x: 10.4, y: 20 });
    expect(points()).toEqual([{ x: 10, y: 20 }]);
    await designer.select(link!.id);
    await designer.moveSelection({ x: 5, y: 5 });
    expect(points()).toEqual([{ x: 15, y: 25 }]);
    await designer.removeWaypoint(link!.id, 0);
    expect(points()).toBeUndefined();
    expect(changed).toHaveBeenCalledTimes(2);
  });

  it('resizes with the keyboard within the limits', async () => {
    const maxSize = { width: 228, height: 200 };
    const designer = await createDesigner({ resizable: true, maxSize });
    await designer.select('a');
    await designer.updateComplete;
    const main = designer.shadowRoot!.querySelector<HTMLElement>('.main')!;
    for (const key of ['r', 'ArrowRight', 'ArrowRight', 'ArrowRight'])
      handlePress(main, key);
    await designer.updateComplete;
    expect(step(designer, 'a').size?.width).toBe(228);
    handlePress(main, 'Escape');
    expect(designer.getSelection()).toEqual(['a']);
  });

  it('refuses to delete a fully locked step and keeps it in place', async () => {
    const designer = await createDesigner({ lockMode: 'full' });
    await designer.lock('a');
    const before = step(designer, 'a').position;
    await designer.moveStep('a', { x: 500, y: 500 });
    await designer.deleteElements(['a']);
    expect(step(designer, 'a').position).toEqual(before);
  });

  it('has nothing to cancel without a gesture', async () => {
    const designer = await createDesigner();
    expect(await designer.cancelManipulation()).toBe(false);
  });

  it('keeps the ends of a connection away from a fully locked step', async () => {
    const options = { reconnectable: true, lockMode: 'full' as const };
    const designer = await createDesigner(options);
    const link = designer.value.connections[0]!;
    await designer.lock([link.from!, 'e']);
    expect(isReconnectable(designer, link, 'from')).toBe(false);
    expect(isReconnectable(designer, link, 'to')).toBe(true);
    expect(canReconnect(designer, link, 'to', 'e')).toBe(false);
  });

  it('says why a locked step was not nudged', async () => {
    const designer = await createDesigner();
    await designer.lock('a');
    await designer.select('a');
    await designer.nudge('right');
    await vi.waitFor(() =>
      expect(document.body.textContent).toContain('is locked'),
    );
  });
});
