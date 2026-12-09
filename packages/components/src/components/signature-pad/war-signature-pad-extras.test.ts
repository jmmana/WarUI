import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import { signaturePadStaticMarkup, isDoubleTap } from './signature-extras.js';
import { warSignaturePadTestUtils } from './testing.js';
import { WarSignaturePad } from './war-signature-pad.js';
import './war-signature-pad.js';

const line = [
  [10, 10],
  [120, 60],
  [220, 30],
] as const;

async function mount(props: Partial<WarSignaturePad> = {}) {
  const pad = document.createElement('war-signature-pad');
  Object.assign(pad, props);
  document.body.append(pad);
  await pad.updateComplete;
  return pad;
}
const surface = (pad: WarSignaturePad) =>
  pad.shadowRoot!.querySelector('svg[role="application"]')!;
const press = (pad: WarSignaturePad, init: PointerEventInit) => {
  surface(pad).dispatchEvent(
    new PointerEvent('pointerdown', {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      ...init,
    }),
  );
  surface(pad).dispatchEvent(
    new PointerEvent('pointerup', { bubbles: true, pointerId: 1 }),
  );
};
afterEach(() => {
  document.body.replaceChildren();
  setDevMode(false);
});

describe('stylus buttons and gestures (A06-F07)', () => {
  it('erases with the side button by default', async () => {
    const pad = await mount();
    pad.addStroke([
      [0, 0],
      [1, 1],
    ]);
    press(pad, { button: 2, pointerType: 'pen', clientX: 0, clientY: 0 });
    expect(pad.isEmpty()).toBe(true);
  });
  it('maps a button to undo and reports it', async () => {
    const pad = await mount({ stylusButtons: { barrel: 'undo' } });
    pad.addStroke([...line]);
    const seen = vi.fn();
    pad.addEventListener('war-stylus', seen);
    press(pad, { button: 2, pointerType: 'pen' });
    expect(pad.isEmpty()).toBe(true);
    expect((seen.mock.calls[0]![0] as CustomEvent).detail).toEqual({
      action: 'undo',
    });
  });
  it('ignores a button mapped to none and draws when mapping is off', async () => {
    const pad = await mount({ stylusButtons: { barrel: 'none' } });
    press(pad, { button: 2, pointerType: 'pen' });
    expect(pad.isEmpty()).toBe(true);
    pad.noStylusButtons = true;
    await pad.updateComplete;
    press(pad, { button: 2, pointerType: 'pen' });
    expect(pad.getStrokes().length).toBe(1);
  });
  it('runs the double tap action and drops the dot of the first tap', async () => {
    const pad = await mount({ stylusButtons: { double: 'undo' } });
    pad.addStroke([...line]);
    press(pad, { button: 0, pointerType: 'pen', clientX: 5, clientY: 5 });
    expect(pad.getStrokes()).toHaveLength(2);
    press(pad, { button: 0, pointerType: 'pen', clientX: 6, clientY: 5 });
    expect(pad.getStrokes()).toHaveLength(0);
  });
  it('shows what the buttons do and the double tap test is exact', async () => {
    const pad = await mount({
      stylusHint: true,
      stylusButtons: { double: 'redo' },
    });
    const hint = pad.shadowRoot!.querySelector('[part="stylus-hint"]')!;
    expect(hint.textContent).toMatch(/side button erase.*double tap redo/);
    expect(isDoubleTap({ x: 0, y: 0, at: 0 }, { x: 5, y: 0, at: 300 })).toBe(
      true,
    );
    expect(isDoubleTap({ x: 0, y: 0, at: 0 }, { x: 5, y: 0, at: 400 })).toBe(
      false,
    );
    expect(isDoubleTap(null, { x: 0, y: 0, at: 0 })).toBe(false);
  });
});

describe('assisted signing (A06-F08)', () => {
  it('shows the statement and keeps an audit note', async () => {
    const pad = await mount({ assisted: true, clock: () => 0 });
    expect(
      pad.shadowRoot!.querySelector('[part="statement"]')!.textContent,
    ).toMatch(/counts as my signature/);
    pad.assist('Ada Lovelace');
    await pad.updateComplete;
    expect(pad.mode).toBe('type');
    expect(pad.value).toBe('Ada Lovelace');
    expect(pad.assistedNote).toMatchObject({
      method: 'typed',
      name: 'Ada Lovelace',
      at: '1970-01-01T00:00:00.000Z',
    });
    expect(
      pad.shadowRoot!.querySelector('[part="audit"]')!.textContent,
    ).toMatch(/typed/);
  });
  it('rejects speech when the browser has none and uses it when present', async () => {
    const pad = await mount({ assisted: true });
    expect(pad.canListen).toBe(false);
    await expect(pad.listen()).rejects.toThrow(/cannot recognise speech/);
    class Fake {
      lang = '';
      onresult: ((e: unknown) => void) | null = null;
      onerror: ((e: { error: string }) => void) | null = null;
      start() {
        this.onresult?.({ results: [[{ transcript: ' Grace Hopper ' }]] });
      }
    }
    vi.stubGlobal('SpeechRecognition', Fake);
    expect(pad.canListen).toBe(true);
    await expect(pad.listen()).resolves.toBe('Grace Hopper');
    expect(pad.assistedNote?.method).toBe('voice');
    vi.unstubAllGlobals();
  });
});

describe('hand-off to another device (A06-F12)', () => {
  it('waits, shows the code and receives the signature', async () => {
    let finish!: (value: string) => void;
    const pad = await mount({
      handoff: (context) => {
        context.offer('K7-42');
        return new Promise((resolve) => (finish = resolve));
      },
    });
    const done = pad.startHandoff();
    await pad.updateComplete;
    expect(pad.handoffState).toBe('waiting');
    expect(
      pad.shadowRoot!.querySelector('[part="handoff"] [role="status"]')!
        .textContent,
    ).toContain('K7-42');
    finish(
      JSON.stringify([
        {
          color: 'currentColor',
          width: 2,
          points: [
            [1, 1, 0.5, 0],
            [9, 9, 0.5, 16],
          ],
        },
      ]),
    );
    await expect(done).resolves.toBe(true);
    expect(pad.handoffState).toBe('done');
    expect(pad.getStrokes()).toHaveLength(1);
  });
  it('can be cancelled, times out and reports failures', async () => {
    const never = () => new Promise<string>(() => undefined);
    const pad = await mount({ handoff: never });
    const cancelled = pad.startHandoff();
    pad.cancelHandoff();
    await expect(cancelled).resolves.toBe(false);
    expect(pad.handoffState).toBe('cancelled');
    pad.handoffTimeout = 10;
    await expect(pad.startHandoff()).resolves.toBe(false);
    expect(pad.handoffState).toBe('timeout');
    pad.handoff = () => Promise.reject(new Error('offline'));
    await pad.startHandoff();
    expect(pad.handoffState).toBe('error');
    pad.handoff = () => Promise.resolve('not json');
    await pad.startHandoff();
    expect(pad.handoffState).toBe('error');
    await pad.updateComplete;
    expect(
      pad.shadowRoot!.querySelector('[part="handoff"] [role="status"]')!
        .textContent,
    ).toMatch(/failed/);
  });
});

describe('server rendering and hydration (A05-F09, A10-F07)', () => {
  const value = JSON.stringify([
    {
      color: 'currentColor',
      width: 3,
      points: [
        [10, 10, 0.5, 0],
        [200, 80, 0.5, 16],
      ],
    },
  ]);
  it('builds a readable picture without any browser API', () => {
    const html = signaturePadStaticMarkup({
      value,
      label: 'Saved "signature"',
    });
    expect(html).toContain('<svg slot="static"');
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Saved &#34;signature&#34;"');
    expect(html).toContain('<path');
    expect(
      signaturePadStaticMarkup({ value: 'data:image/png;base64,AAAA' }),
    ).toContain('<img slot="static"');
    expect(signaturePadStaticMarkup({ value: '{broken' })).toContain(
      '<svg slot="static"',
    );
  });
  it('removes the picture and draws the same ink when it upgrades', async () => {
    const host = document.createElement('div');
    host.innerHTML = signaturePadStaticMarkup({ value });
    document.body.append(host);
    const pad = host.querySelector('war-signature-pad')!;
    await customElements.whenDefined('war-signature-pad');
    await pad.updateComplete;
    expect(pad.querySelector('[slot="static"]')).toBeNull();
    expect(pad.getStrokes()).toHaveLength(1);
    expect(
      pad.shadowRoot!.querySelectorAll('[part="ink"] path').length,
    ).toBeGreaterThan(0);
  });
});

describe('test utilities (A10-F12)', () => {
  it.each(['html', 'react', 'angular', 'vue', 'blazor'] as const)(
    'drive the pad from a %s handle',
    async (framework) => {
      const pad = await mount();
      const handle = {
        html: pad,
        react: { current: pad },
        angular: { nativeElement: pad },
        vue: { value: { $el: pad } },
        blazor: { element: pad },
      }[framework];
      const utils = warSignaturePadTestUtils(framework);
      await utils.interact(handle, 'draw');
      expect(utils.read(handle).strokes).toBe(1);
      await utils.interact(handle, 'undo');
      expect(utils.read(handle).empty).toBe(true);
      await utils.interact(handle, 'redo');
      await utils.setData(handle, [
        {
          color: 'currentColor',
          width: 2,
          points: [
            [1, 1, 0.5, 0],
            [5, 5, 0.5, 8],
          ],
        },
      ]);
      expect(utils.read(handle).value).toContain('"points"');
      await utils.interact(handle, 'clear');
      expect(utils.read(handle).empty).toBe(true);
    },
  );
  it('rejects a handle without a pad', () => {
    expect(() => warSignaturePadTestUtils().read({ current: null })).toThrow(
      /does not hold/,
    );
  });
});

describe('reference states and diagnostics (A11-F12)', () => {
  it('lists reference states that all render', async () => {
    expect(WarSignaturePad.referenceStates.length).toBeGreaterThan(5);
    for (const state of WarSignaturePad.referenceStates) {
      const pad = document.createElement('war-signature-pad');
      for (const [name, value] of Object.entries(state))
        pad.setAttribute(name, value);
      document.body.append(pad);
      await pad.updateComplete;
      expect(pad.shadowRoot!.children.length).toBeGreaterThan(0);
    }
  });
  it('reports timings, warnings and a seed that restores the ink', async () => {
    const pad = await mount();
    pad.addStroke([...line]);
    const info = pad.diagnostics();
    expect(info.warnings).toContain('no accessible label');
    expect(info.strokes).toBe(1);
    expect(info.points).toBe(3);
    pad.clear();
    pad.applySeed(info.seed);
    expect(pad.getStrokes()).toHaveLength(1);
    pad.applySeed('');
    expect(pad.isEmpty()).toBe(true);
  });
  it('keeps the panel off unless asked and off outside development mode', async () => {
    const pad = await mount({ diagnosticsPanel: true });
    expect(pad.shadowRoot!.querySelector('[part="diagnostics"]')).toBeNull();
    setDevMode(true);
    pad.requestUpdate();
    await pad.updateComplete;
    const panel = pad.shadowRoot!.querySelector('[part="diagnostics"]');
    expect(panel).not.toBeNull();
    pad.diagnosticsPanel = false;
    await pad.updateComplete;
    expect(pad.shadowRoot!.querySelector('[part="diagnostics"]')).toBeNull();
  });
});
