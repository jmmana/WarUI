import { afterEach, describe, expect, it } from 'vitest';
import { mountZoom } from './__fixtures__/zoom-mount.js';

afterEach(() => document.body.replaceChildren());

describe('LINE-A10-F09 zoom toolbar', () => {
  it('zooms, switches the drag mode and moves with the arrows', async () => {
    const chart = await mountZoom({ toolbar: {} });
    const bar = chart.shadowRoot!.querySelector('[role="toolbar"]')!;
    const get = (item: string) =>
      bar.querySelector<HTMLButtonElement>(`[data-item="${item}"]`)!;
    expect(get('zoomOut').getAttribute('aria-disabled')).toBe('true');
    get('zoomIn').click();
    const [from, to] = chart.getViewport()!.x;
    expect(to - from).toBeCloseTo(75.75);
    get('mode').click();
    expect(get('mode').getAttribute('aria-pressed')).toBe('true');
    get('zoomIn').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    expect(get('zoomOut').tabIndex).toBe(0);
    expect(get('zoomIn').tabIndex).toBe(-1);
  });
});
