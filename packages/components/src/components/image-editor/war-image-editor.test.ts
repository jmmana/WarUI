import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import '../../locales/es.js';
import type { WarImageEditor } from './war-image-editor.js';

/** happy-dom draws nothing: a context that accepts every call. */
const context = () => {
  const made: Record<string | symbol, unknown> = {
    measureText: () => ({ width: 40 }),
    getImageData: (_x: number, _y: number, width: number, height: number) => ({
      width,
      height,
      data: new Uint8ClampedArray(width * height * 4),
    }),
  };
  return new Proxy(made, {
    get: (target, key) => (key in target ? target[key] : () => undefined),
    set: (target, key, value) => ((target[key] = value), true),
  });
};

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    context as never,
  );
  vi.stubGlobal('createImageBitmap', (blob: Blob) =>
    blob.type === 'text/plain'
      ? Promise.reject(new Error('not an image'))
      : Promise.resolve({ width: 800, height: 600 }),
  );
  vi.stubGlobal(
    'Image',
    class {
      set src(_url: string) {
        queueMicrotask(() => (this as { onerror?: () => void }).onerror?.());
      }
    },
  );
});

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const png = () => new Blob(['x'], { type: 'image/png' });

async function settle(el: WarImageEditor): Promise<void> {
  for (let i = 0; i < 3; i++) {
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve));
  }
}

async function mount(props: Partial<WarImageEditor> = {}) {
  const el = document.createElement('war-image-editor');
  Object.assign(el, props);
  document.body.append(el);
  await settle(el);
  return el;
}

async function opened(props: Partial<WarImageEditor> = {}) {
  const el = await mount(props);
  expect(await el.load(png())).toBe(true);
  await settle(el);
  return el;
}

const root = (el: WarImageEditor) => el.shadowRoot!;
const button = (el: WarImageEditor, text: string) =>
  [...root(el).querySelectorAll('button')].find(
    (b) => b.textContent.trim() === text,
  )!;

function press(target: Element, key: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}

async function click(el: WarImageEditor, text: string) {
  button(el, text).click();
  await settle(el);
}

describe('war-image-editor', () => {
  it('opens an image and reports its size', async () => {
    const loads: unknown[] = [];
    const el = await mount();
    el.addEventListener('war-load', (e) =>
      loads.push((e as CustomEvent).detail),
    );
    await el.load(png());
    expect(loads).toEqual([{ width: 800, height: 600 }]);
    expect(await el.getState()).toMatchObject({ version: 1, crop: null });
  });

  it.each([
    ['decode', new Blob(['x'], { type: 'text/plain' }), {}],
    ['file-size', png(), { maxFileSize: 0 }],
    ['pixels', png(), { maxPixels: 10 }],
    ['load', 'https://example.invalid/a.png', {}],
  ])('reports the %s error', async (code, source, props) => {
    const el = await mount(props);
    const codes: string[] = [];
    el.addEventListener('war-error', (e) =>
      codes.push((e as unknown as CustomEvent<{ code: string }>).detail.code),
    );
    expect(await el.load(source as Blob)).toBe(false);
    await settle(el);
    expect(codes).toEqual([code]);
    expect(root(el).querySelector('[role=alert]')).toBeTruthy();
  });

  it('offers only the tools asked for, with one tab stop', async () => {
    const el = await opened({ tools: ['crop', 'export'] });
    const tools = [...root(el).querySelectorAll('[aria-pressed]')];
    expect(tools.map((b) => b.textContent.trim())).toEqual([
      'Crop and rotate',
      'Export',
    ]);
    const stops = root(el).querySelectorAll('[part=tool][tabindex="0"]');
    expect(stops).toHaveLength(1);
    (stops[0] as HTMLElement).focus();
    press(stops[0]!, 'ArrowRight');
    expect(root(el).activeElement!.textContent.trim()).toBe('Export');
  });

  it('moves and resizes the crop with the arrows, and undoes it', async () => {
    const el = await opened({ aspect: '1:1' });
    await click(el, 'Crop and rotate');
    const box = root(el).querySelector('.crop-box')!;
    expect((await el.getState())!.crop).toMatchObject({ x: 100, width: 600 });
    press(box, 'ArrowRight', { shiftKey: true });
    expect((await el.getState())!.crop!.x).toBe(116);
    press(root(el).querySelector('[data-handle=se]')!, 'ArrowLeft');
    expect((await el.getState())!.crop).toMatchObject({
      width: 598,
      height: 598,
    });
    press(box, 'z', { ctrlKey: true });
    press(box, 'z', { ctrlKey: true });
    expect((await el.getState())!.crop!.x).toBe(100);
    press(box, 'z', { ctrlKey: true, shiftKey: true });
    expect((await el.getState())!.crop!.x).toBe(116);
  });

  it('turns, flips and resizes from the panel', async () => {
    const el = await opened();
    await click(el, 'Crop and rotate');
    await click(el, 'Rotate right');
    await click(el, 'Flip horizontally');
    expect(await el.getState()).toMatchObject({ rotate: 270, flip: true });
    const width = root(el).querySelectorAll<HTMLInputElement>(
      '[aria-label="Output size"] input[type=number]',
    )[0]!;
    width.value = '300';
    width.dispatchEvent(new Event('change'));
    expect((await el.getState())!.resize).toEqual({ width: 300, height: 400 });
  });

  it('applies presets and resets one adjustment', async () => {
    const el = await opened();
    await click(el, 'Adjust');
    await click(el, 'Vivid');
    expect((await el.getState())!.adjust).toMatchObject({ saturation: 30 });
    root(el)
      .querySelector<HTMLButtonElement>('[aria-label="Reset Saturation"]')!
      .click();
    expect((await el.getState())!.adjust).toMatchObject({
      saturation: 0,
      contrast: 10,
    });
  });

  it('adds, moves and deletes an annotation by keyboard', async () => {
    const el = await opened();
    const changes = vi.fn();
    el.addEventListener('war-change', changes);
    await click(el, 'Annotate');
    await click(el, 'Arrow');
    await click(el, 'Add Arrow');
    const object = root(el).querySelector('[data-object]')!;
    expect(object.getAttribute('aria-label')).toBe('Arrow 1');
    const before = (await el.getState())!.annotations[0]!;
    press(object, 'ArrowDown', { shiftKey: true });
    const after = (await el.getState())!.annotations[0]!;
    expect(after.y1).toBeGreaterThan(before.y1);
    press(object, 'Delete');
    expect((await el.getState())!.annotations).toEqual([]);
    expect(changes).toHaveBeenCalledTimes(3);
  });

  it('draws freehand with the keyboard', async () => {
    const el = await opened();
    await click(el, 'Annotate');
    await click(el, 'Freehand');
    const stage = root(el).querySelector('.stage')!;
    press(stage, 'Enter');
    press(stage, 'ArrowRight');
    press(stage, 'ArrowDown');
    press(stage, 'Enter');
    const [stroke] = (await el.getState())!.annotations;
    expect(stroke!.points).toHaveLength(4);
  });

  it('writes annotation text as text, never as HTML', async () => {
    const el = await opened();
    await click(el, 'Annotate');
    await click(el, 'Text');
    await click(el, 'Add Text');
    const field = root(el).querySelector('textarea')!;
    field.value = '<img src=x>';
    field.dispatchEvent(new Event('input'));
    await settle(el);
    expect((await el.getState())!.annotations[0]!.text).toBe('<img src=x>');
    expect(root(el).querySelector('img')).toBeNull();
  });

  it('restores saved edits, set before the image and as JSON', async () => {
    const saved = {
      version: 1 as const,
      crop: null,
      rotate: 90 as const,
      straighten: 0,
      flip: false,
      resize: null,
      adjust: {
        brightness: 20,
        contrast: 0,
        saturation: 0,
        grayscale: 0,
        blur: 0,
        sharpen: 0,
      },
      annotations: [],
    };
    const el = await opened({ editState: saved });
    expect(await el.getState()).toEqual(saved);
    expect(await el.setState('{"version":1,"rotate":180}')).toBe(true);
    expect((await el.getState())!.rotate).toBe(180);
    expect(await el.setState('nonsense')).toBe(false);
    await el.undo();
    expect((await el.getState())!.rotate).toBe(90);
    await el.redo();
    await el.reset();
    expect((await el.getState())!.rotate).toBe(0);
  });

  it('keeps values set before the element was defined', async () => {
    const holder = document.createElement('div');
    holder.attachShadow({ mode: 'open' }).innerHTML =
      '<war-image-editor tool="adjust" lang="es"></war-image-editor>';
    document.body.append(holder);
    const el = holder.shadowRoot!.querySelector('war-image-editor')!;
    await el.load(png());
    await settle(el);
    expect(button(el, 'Ajustar').getAttribute('aria-pressed')).toBe('true');
    expect(button(el, 'Vivo')).toBeTruthy();
  });

  it('shows the slot without an image and has no state', async () => {
    const el = await mount({ lang: 'es' });
    expect(root(el).querySelector('slot[name=empty]')!.textContent).toContain(
      'No hay ninguna imagen',
    );
  });

  it('empties the editor when the source is cleared', async () => {
    const el = await opened();
    el.src = '';
    await settle(el);
    expect(await el.getState()).toBeNull();
    expect(root(el).querySelector('canvas')).toBeNull();
  });
});
