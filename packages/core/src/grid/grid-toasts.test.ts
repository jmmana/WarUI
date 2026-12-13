import { describe, expect, it } from 'vitest';
import { createGridToasts } from './grid-toasts.js';

describe('GRID-A22-F27 toasts', () => {
  it('shows toasts in order up to the maximum and queues the rest', () => {
    const t = createGridToasts({ maxVisible: 2 });
    const ids = [1, 2, 3, 4].map((n) => t.toast({ message: `m${n}` }));
    expect(t.visible().map((x) => x.id)).toEqual([ids[0], ids[1]]);
    expect(t.waiting()).toBe(2);
    t.dismissToast(ids[0]!);
    expect(t.visible().map((x) => x.id)).toEqual([ids[1], ids[2]]);
  });
  it('auto-dismisses and pauses the timer while held', () => {
    const gone: [number, string][] = [];
    const t = createGridToasts({
      onDismissed: (id, why) => gone.push([id, why]),
    });
    const a = t.toast({ message: 'a', timeout: 1000 });
    const b = t.toast({ message: 'b', timeout: 1000 });
    t.setHold(b, true);
    t.tick(1000);
    expect(gone).toEqual([[a, 'timeout']]);
    t.setHold(b, false);
    t.tick(1000);
    expect(t.visible()).toEqual([]);
    const sticky = t.toast({ message: 's', timeout: 0 });
    t.tick(60000);
    expect(t.visible().map((x) => x.id)).toEqual([sticky]);
  });
  it('runs actions and closes unless told otherwise', () => {
    const t = createGridToasts();
    let undone = 0;
    const id = t.toast({
      message: 'Deleted',
      actions: [
        { id: 'undo', label: 'Undo', run: () => undone++ },
        { id: 'more', label: 'More', keepOpen: true },
      ],
    });
    t.runAction(id, 'more');
    expect(t.visible()).toHaveLength(1);
    t.runAction(id, 'undo');
    expect(undone).toBe(1);
    expect(t.visible()).toHaveLength(0);
  });
});
