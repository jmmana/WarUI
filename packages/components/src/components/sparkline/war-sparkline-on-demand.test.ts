import { afterEach, describe, expect, it, vi } from 'vitest';
import { featureModule } from '../../base/features.js';
import { countIn, makeSparkline } from './__fixtures__/sparkline-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

const data = [3, 7, 2, 9, 4];

describe('war-sparkline code loaded on demand', () => {
  it('asks for no tooltip or canvas code until it is used', async () => {
    const el = await makeSparkline({ data, interactive: true });
    expect(featureModule(el, 'tooltip')).toBeUndefined();
    expect(featureModule(el, 'renderer')).toBeUndefined();
  });

  it('paints the canvas once the canvas code has loaded', async () => {
    const painted = vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockReturnValue(null);
    const el = await makeSparkline({ data, renderer: 'canvas' });
    expect(countIn(el, 'canvas')).toBe(1);
    await vi.waitFor(() => expect(painted).toHaveBeenCalled());
    painted.mockRestore();
  });

  it('shows the tooltip of the first activated point once it has loaded', async () => {
    const el = await makeSparkline({ data, interactive: true });
    expect(countIn(el, '[part="tooltip"]')).toBe(0);
    el.setActive(1);
    await vi.waitFor(() => expect(countIn(el, '[part="tooltip"]')).toBe(1));
  });

  it('plays no tone when stopped before the sound code arrives', async () => {
    const started = vi.fn();
    vi.stubGlobal(
      'AudioContext',
      class {
        readonly resume = () => Promise.resolve();
        readonly close = () => Promise.resolve();
        readonly createOscillator = started;
      },
    );
    const el = await makeSparkline({ data });
    const played = el.play();
    el.stop();
    expect(await played).toBe(data.length);
    expect(started).not.toHaveBeenCalled();
  });
});
