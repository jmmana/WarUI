import { afterEach, expect, test, vi } from 'vitest';

const load = () => import('./floating-loader.js');

afterEach(() => {
  vi.useRealTimers();
  vi.doUnmock('./floating-library.js');
  vi.resetModules();
  document.body.replaceChildren();
});

/** An anchor and a panel with fixed boxes. */
function mount() {
  const anchor = document.createElement('button');
  const panel = document.createElement('div');
  document.body.append(anchor, panel);
  vi.spyOn(anchor, 'getBoundingClientRect').mockReturnValue(
    DOMRect.fromRect({ x: 40, y: 50, width: 80, height: 20 }),
  );
  Object.defineProperty(panel, 'offsetWidth', { value: 100 });
  Object.defineProperty(panel, 'offsetHeight', { value: 60 });
  return { anchor, panel };
}

test('a panel is held only until the library is there', async () => {
  const { loadFloatingLibrary, applyPanelHold, applyPanelRelease } =
    await load();
  const { panel } = mount();
  applyPanelHold(panel);
  expect(panel.style.clipPath).toBe('inset(100%)');
  await loadFloatingLibrary();
  applyPanelRelease(panel);
  applyPanelHold(panel);
  expect(panel.style.clipPath).toBe('');
});

test('a failed download places the panel below its anchor', async () => {
  vi.doMock('./floating-library.js', () => {
    throw new Error('offline');
  });
  const { loadFloatingLibrary } = await load();
  const { anchor, panel } = mount();
  const library = await loadFloatingLibrary();
  const result = await library.computePosition(anchor, panel, {
    placement: 'bottom-start',
    middleware: [library.offset(6)],
  });
  expect([result.x, result.y, result.placement]).toEqual([
    40,
    76,
    'bottom-start',
  ]);
});

test('a download that never ends falls back after the timeout', async () => {
  vi.useFakeTimers();
  vi.doMock('./floating-library.js', () => new Promise(() => {}));
  const { loadFloatingLibrary, syncWithAnchor } = await load();
  const { anchor, panel } = mount();
  const update = vi.fn();
  const stop = syncWithAnchor(anchor, panel, update);
  expect(update).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(4000);
  expect(update).toHaveBeenCalledTimes(2);
  expect(await loadFloatingLibrary()).toBeDefined();
  stop();
});

test('nothing is tracked when the panel closes before the library arrives', async () => {
  const { loadFloatingLibrary, syncWithAnchor } = await load();
  const { anchor, panel } = mount();
  const update = vi.fn();
  syncWithAnchor(anchor, panel, update)();
  await loadFloatingLibrary();
  expect(update).toHaveBeenCalledTimes(1);
});

test('a controller with position false neither hides its panel nor downloads', async () => {
  const download = vi.fn();
  vi.doMock('./floating-library.js', () => {
    download();
    return {};
  });
  const { OverlayController } = await import('./overlay-controller.js');
  const host = Object.assign(document.createElement('div'), {
    addController: () => undefined,
    removeController: () => undefined,
    requestUpdate: () => undefined,
    updateComplete: Promise.resolve(true),
  });
  const panel = document.createElement('section');
  host.append(panel);
  document.body.append(host);
  const controller = new OverlayController(host, {
    mode: 'popover',
    position: false,
    anchor: () => host,
    panel: () => panel,
  });
  host.dispatchEvent(new Event('pointerover'));
  controller.open();
  controller.update();
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(panel.style.clipPath).toBe('');
  expect(download).not.toHaveBeenCalled();
  controller.close();
});

test('a panel closed before the library arrives is not left hidden', async () => {
  vi.doMock('./floating-library.js', () => new Promise(() => {}));
  const { applyPanelHold, syncWithAnchor } = await load();
  const { anchor, panel } = mount();
  applyPanelHold(panel);
  syncWithAnchor(anchor, panel, () => undefined)();
  expect(panel.style.clipPath).toBe('');
});
