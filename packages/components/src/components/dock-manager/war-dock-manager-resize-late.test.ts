import { afterEach, expect, it, vi } from 'vitest';
import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import type { WarFeature } from '../../base/features.js';
import { setDevMode } from '../../base/dev-warn.js';
import { WarDockManager } from './war-dock-manager.js';

afterEach(() => {
  setDevMode(false);
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

const group = (id: string) => ({
  type: 'tabs',
  id,
  activePaneId: `${id}-1`,
  panes: [{ id: `${id}-1`, kind: 'tool', title: id }],
});

it('keeps the splitter usable while its code fails, then takes over', async () => {
  setDevMode(true);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const feature = (WarDockManager.features as Record<string, WarFeature>)[
    'resize'
  ]!;
  const real = feature.load;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  vi.spyOn(feature, 'load')
    .mockRejectedValueOnce(new Error('blocked'))
    .mockImplementation(() => gate.then(real));

  const dock = document.createElement('war-dock-manager');
  dock.layout = {
    root: {
      type: 'split',
      id: 'root',
      orientation: 'horizontal',
      sizes: [0.5, 0.5],
      children: [group('a'), group('b')],
    },
  } as unknown as DockLayout;
  document.body.append(dock);
  await vi.waitFor(() =>
    expect(warn.mock.calls.join()).toContain('failed to load'),
  );
  const press = () =>
    dock
      .shadowRoot!.querySelector('[role=separator]')!
      .dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
      );
  press();
  const sizes = () => dock.getLayout()!.root['sizes'] as number[];
  expect(sizes()[0]).toBeCloseTo(0.51);

  const moved = vi.fn();
  dock.addEventListener('war-resize-end', moved);
  const applied = dock.setSizes('root', [1, 1]);
  release();
  await expect(applied).resolves.toEqual([0.5, 0.5]);
  expect(moved).toHaveBeenCalledTimes(1);
});
