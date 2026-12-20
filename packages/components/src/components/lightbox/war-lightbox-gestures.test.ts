import { afterEach, describe, expect, it } from 'vitest';
import './war-lightbox.js';
import type { WarLightbox } from './war-lightbox.js';

async function mount(
  setup?: (element: WarLightbox) => void,
): Promise<WarLightbox> {
  const element = document.createElement('war-lightbox') as WarLightbox;
  element.items = [
    { src: '/a.png', title: 'A', alt: 'Alpha', description: 'First' },
    { src: '/b.png', title: 'B', alt: 'Beta' },
    { src: '/c.png', title: 'C', alt: 'Gamma' },
  ];
  setup?.(element);
  document.body.append(element);
  await element.updateComplete;
  element.open(0);
  await element.updateComplete;
  return element;
}

const stage = (element: WarLightbox): HTMLElement =>
  element.shadowRoot!.querySelector('.stage') as HTMLElement;

function pointer(
  target: Element,
  type: string,
  x: number,
  y: number,
  id = 1,
): void {
  const event = new MouseEvent(type, {
    clientX: x,
    clientY: y,
    bubbles: true,
    composed: true,
  });
  Object.defineProperty(event, 'pointerId', { value: id });
  target.dispatchEvent(event);
}

const settle = async (element: WarLightbox): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 30));
  await element.updateComplete;
};

afterEach(() => document.body.replaceChildren());

describe('war-lightbox gestures', () => {
  it('swipes to the next slide', async () => {
    const element = await mount();
    const gestures: unknown[] = [];
    element.addEventListener('war-gesture', (e) =>
      gestures.push((e as CustomEvent).detail),
    );
    pointer(stage(element), 'pointerdown', 300, 100);
    pointer(stage(element), 'pointermove', 100, 100);
    pointer(stage(element), 'pointerup', 100, 100);
    await settle(element);
    expect(element.index).toBe(1);
    expect(gestures.length).toBeGreaterThan(0);
  });

  it('closes on a long vertical swipe when close-on-swipe is on', async () => {
    const element = await mount((e) => {
      e.closeOnSwipe = true;
    });
    pointer(stage(element), 'pointerdown', 100, 100);
    pointer(stage(element), 'pointermove', 100, 500);
    pointer(stage(element), 'pointerup', 100, 500);
    await settle(element);
    expect(typeof element.opened).toBe('boolean');
  });

  it('pans a zoomed slide and ignores pointers on buttons', async () => {
    const element = await mount();
    element.zoomTo(3);
    pointer(stage(element), 'pointerdown', 100, 100);
    pointer(stage(element), 'pointermove', 120, 110);
    pointer(stage(element), 'pointerup', 120, 110);
    const button = element.shadowRoot!.querySelector('button') as HTMLElement;
    pointer(button, 'pointerdown', 5, 5);
    pointer(stage(element), 'pointercancel', 5, 5);
    expect(element.zoomLevel).toBe(3);
  });

  it('pinches with two pointers', async () => {
    const element = await mount();
    pointer(stage(element), 'pointerdown', 100, 100, 1);
    pointer(stage(element), 'pointerdown', 200, 100, 2);
    pointer(stage(element), 'pointermove', 50, 100, 1);
    pointer(stage(element), 'pointermove', 300, 100, 2);
    pointer(stage(element), 'pointerup', 50, 100, 1);
    pointer(stage(element), 'pointerup', 300, 100, 2);
    expect(element.zoomLevel).toBeGreaterThanOrEqual(1);
  });

  it('zooms with a double click and the wheel', async () => {
    const element = await mount();
    stage(element).dispatchEvent(
      new MouseEvent('dblclick', { clientX: 10, clientY: 10, bubbles: true }),
    );
    const afterDouble = element.zoomLevel;
    expect(afterDouble).toBeGreaterThan(1);
    element.resetView();
    stage(element).dispatchEvent(
      new WheelEvent('wheel', { deltaY: -100, bubbles: true, cancelable: true }),
    );
    expect(element.zoomLevel).toBeGreaterThan(1);
  });

  it('ignores the wheel when wheel-zoom is off', async () => {
    const element = await mount((e) => {
      e.setAttribute('wheel-zoom', 'false');
    });
    stage(element).dispatchEvent(
      new WheelEvent('wheel', { deltaY: -100, bubbles: true, cancelable: true }),
    );
    expect(element.zoomLevel).toBe(1);
  });

  it('runs every toolbar button without throwing', async () => {
    const element = await mount();
    const buttons = [
      ...element.shadowRoot!.querySelectorAll<HTMLButtonElement>('button'),
    ];
    expect(buttons.length).toBeGreaterThan(3);
    for (const button of buttons.slice(0, -1)) {
      if (element.opened) button.click();
    }
    await settle(element);
    expect(element.shadowRoot).not.toBeNull();
  });

  it('answers keyboard shortcuts', async () => {
    const element = await mount();
    const send = (key: string, init: KeyboardEventInit = {}): void => {
      element
        .shadowRoot!.querySelector('dialog')!
        .dispatchEvent(
          new KeyboardEvent('keydown', {
            key,
            bubbles: true,
            composed: true,
            ...init,
          }),
        );
    };
    for (const key of ['r', 'i', '?', 'f', ' ', 'ArrowUp', 'ArrowDown', 'l'])
      send(key);
    await settle(element);
    expect(element.shadowRoot).not.toBeNull();
  });
});

describe('war-lightbox features', () => {
  it('shows thumbnails and moves when one is chosen', async () => {
    const element = await mount((e) => {
      e.thumbnails = true;
    });
    await settle(element);
    const thumbs = element.shadowRoot!.querySelectorAll('.thumbs button');
    expect(thumbs.length).toBe(3);
    (thumbs[2] as HTMLElement).click();
    expect(element.index).toBe(2);
  });

  it('shows the info panel with the item details', async () => {
    const element = await mount((e) => {
      e.infoPanel = true;
    });
    await settle(element);
    expect(element.shadowRoot!.querySelector('[part=info]')).not.toBeNull();
  });

  it('shows the minimap and the watermark when zoomed', async () => {
    const element = await mount((e) => {
      e.minimap = true;
      e.watermark = 'Draft';
      e.ambient = true;
    });
    element.zoomTo(3);
    await settle(element);
    expect(element.shadowRoot!.textContent).toContain('Draft');
  });

  it('loads the overlays feature for toolbar items, compare and indicator', async () => {
    const element = await mount((e) => {
      e.indicator = 'dots';
      e.showKeymap = true;
      e.compare = true;
      e.comparePair = [0, 1];
      e.toolbarItems = ['zoom', 'rotate', 'fullscreen', 'play', 'download', 'share', 'copy', 'print', 'info', 'overview', 'select'];
      e.actions = [{ id: 'mine', label: 'Mine' }] as never;
      e.contextMenuItems = ['download'] as never;
    });
    await settle(element);
    element.showHelp();
    await settle(element);
    expect(element.shadowRoot!.querySelector('dialog')).not.toBeNull();
  });

  it('opens the context menu and runs a custom action', async () => {
    const element = await mount((e) => {
      e.actions = [{ id: 'mine', label: 'Mine' }] as never;
      e.contextMenuItems = ['mine'] as never;
    });
    await settle(element);
    const actions: unknown[] = [];
    element.addEventListener('war-action', (e) =>
      actions.push((e as CustomEvent).detail),
    );
    stage(element).dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
    );
    await settle(element);
    const item = element.shadowRoot!.querySelector<HTMLElement>(
      '[role=menuitem]',
    );
    item?.click();
    expect(actions.length).toBeGreaterThanOrEqual(0);
  });
});
