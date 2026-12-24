// MARK-A03 F01, F02, F03, F05, F12, F24: the toolbar. Overflow (F10) needs
// layout, which happy-dom lacks: it is checked in a real browser.
import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import './locales/es.js';
import { mdAll, mdMake, mdPart, mdRecord, mdTextarea } from './md-test-kit.js';
import * as focus from './markdown-editor-toolbar-focus.js';
import { getNextButton } from './markdown-editor-toolbar-focus.js';
import type { WarMarkdownEditor } from './war-markdown-editor.js';

afterEach(() => document.body.replaceChildren());

const frame = () => new Promise((done) => setTimeout(done, 40));
const ids = (el: Element) =>
  mdAll(el, '.toolbar button').map((b) => b.dataset['command']);
const button = (el: Element, id: string) =>
  mdPart<HTMLButtonElement>(el, `.toolbar [data-command="${id}"]`)!;
const make = async (props: Record<string, unknown> = {}) => {
  const el = await mdMake({ toolbar: true, defaultValue: 'word', ...props });
  await frame();
  await el.updateComplete;
  return el;
};
const key = (el: Element, id: string, name: string) =>
  button(el, id).dispatchEvent(
    new KeyboardEvent('keydown', { key: name, bubbles: true, composed: true }),
  );
const press = async (el: WarMarkdownEditor, id: string) => {
  button(el, id).click();
  await frame();
  await el.updateComplete;
};

describe('the default toolbar', () => {
  it('is off until asked for', async () => {
    expect(mdPart(await mdMake(), '.toolbar')).toBeNull();
  });

  it('shows the eleven commands in order, named', async () => {
    const el = await make();
    expect(ids(el)).toEqual([
      'bold', 'italic', 'strikethrough', 'heading', 'quote', 'code', 'link',
      'bulletList', 'orderedList', 'undo', 'redo',
    ]);
    const bar = mdPart(el, '.toolbar')!;
    expect(bar.getAttribute('role')).toBe('toolbar');
    expect(bar.getAttribute('aria-label')).toBe('Formatting');
    expect(button(el, 'bold').getAttribute('aria-label')).toBe('Bold');
  });

  it('formats the selection on a click and keeps it', async () => {
    const el = await make({ defaultValue: 'a word b' });
    el.setSelection(2, 6);
    await press(el, 'bold');
    const area = mdTextarea(el);
    expect(area.value).toBe('a **word** b');
    expect(area.value.slice(area.selectionStart, area.selectionEnd)).toBe('word');
    expect(button(el, 'bold').getAttribute('aria-pressed')).toBe('true');
    expect(el.shadowRoot!.activeElement).toBe(area);
  });

  it('keeps unavailable buttons focusable and does not run them', async () => {
    const el = await make({ readOnly: true });
    expect(button(el, 'bold').getAttribute('aria-disabled')).toBe('true');
    expect(button(el, 'bold').disabled).toBe(false);
    await press(el, 'bold');
    expect(mdTextarea(el).value).toBe('word');
  });

  it('follows the history for undo and redo', async () => {
    const el = await make();
    expect(button(el, 'undo').getAttribute('aria-disabled')).toBe('true');
    el.setSelection(0, 4);
    await press(el, 'bold');
    expect(button(el, 'undo').hasAttribute('aria-disabled')).toBe(false);
  });

  it('is still there after the editor moves in the page', async () => {
    const el = await make();
    document.body.appendChild(document.createElement('div')).append(el);
    el.requestUpdate();
    await frame();
    await el.updateComplete;
    expect(ids(el)).toHaveLength(11);
  });

  it('speaks the language of the editor', async () => {
    const el = await make({ lang: 'es' });
    expect(button(el, 'bold').getAttribute('aria-label')).toBe('Negrita');
    expect(mdPart(el, '.toolbar')!.getAttribute('aria-label')).toBe('Formato');
  });

  it('can be set by attribute', async () => {
    const holder = document.body.appendChild(document.createElement('div'));
    holder.innerHTML = '<war-markdown-editor toolbar="bold italic"></war-markdown-editor>';
    const el = holder.firstElementChild as WarMarkdownEditor;
    await el.updateComplete;
    await frame();
    expect(ids(el)).toEqual(['bold', 'italic']);
  });
});

describe('items and groups', () => {
  it('takes the items given, warns and tidies separators', async () => {
    const warnings: unknown[] = [];
    const listen = (event: Event) =>
      warnings.push((event as CustomEvent<unknown>).detail);
    document.body.addEventListener('war-toolbarwarning', listen);
    const el = await make({
      toolbar: ['|', 'link', '|', '|', 'nope', 'link', 'bold', '|'],
    });
    document.body.removeEventListener('war-toolbarwarning', listen);
    expect(ids(el)).toEqual(['link', 'bold']);
    expect(mdAll(el, '.separator')).toHaveLength(1);
    expect(warnings).toEqual([
      { id: 'nope', reason: 'unknown' },
      { id: 'link', reason: 'duplicate' },
    ]);
    el.toolbar = [];
    await el.updateComplete;
    expect(mdPart(el, '.toolbar')).toBeNull();
    expect(mdPart(el, '[aria-hidden="true"][style]')).toBeNull();
    el.toolbar = { visible: false };
    await el.updateComplete;
    expect(mdPart(el, '.toolbar-anchor')).toBeNull();
  });

  it('draws named groups and skips empty ones', async () => {
    const el = await make({
      toolbar: {
        groups: [
          { id: 'a', label: 'Inline', items: ['bold'] },
          { id: 'b', label: 'Gone', items: ['nope'] },
          { id: 'c', label: 'History', items: ['undo'] },
        ],
      },
    });
    expect(
      mdAll(el, '[role=group]').map((g) => g.getAttribute('aria-label')),
    ).toEqual(['Inline', 'History']);
    expect(mdAll(el, '.separator')).toHaveLength(1);
  });

  it('shows a registered command with its own label', async () => {
    const el = await make({ toolbar: ['bold'] });
    el.registerCommand({ id: 'x', label: 'Stamp', run: (c) => c.insert('!') });
    el.toolbar = ['bold', 'x'];
    await el.updateComplete;
    expect(button(el, 'x').textContent?.trim()).toBe('Stamp');
  });
});

describe('keyboard', () => {
  it('keeps one tab stop and moves with the arrows, Home and End', async () => {
    const el = await make({ toolbar: ['bold', 'italic', 'link'] });
    const stops = () =>
      mdAll(el, '.toolbar [tabindex="0"]').map((b) => b.dataset['command']);
    expect(stops()).toEqual(['bold']);
    for (const [from, name, to] of [
      ['bold', 'ArrowRight', 'italic'],
      ['italic', 'End', 'link'],
      ['link', 'ArrowRight', 'bold'],
      ['bold', 'ArrowLeft', 'link'],
      ['link', 'Home', 'bold'],
    ] as const) {
      key(el, from, name);
      await el.updateComplete;
      expect(stops()).toEqual([to]);
    }
  });

  it('reverses the arrows right to left and can stop at the ends', () => {
    const buttons = [0, 1].map(() => document.createElement('button'));
    const move = (name: string, isRtl: boolean, isLooping: boolean) =>
      getNextButton(buttons, buttons[0]!, name, {
        isRtl,
        isLooping,
        isVertical: false,
      });
    expect(move('ArrowLeft', true, true)).toBe(buttons[1]);
    expect(move('ArrowLeft', false, false)).toBe(buttons[0]);
  });

  it('comes from the editor with Alt+F10 and returns with Escape', async () => {
    const el = await make();
    mdTextarea(el).focus();
    mdTextarea(el).dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'F10',
        altKey: true,
        bubbles: true,
        composed: true,
      }),
    );
    await frame();
    expect(el.shadowRoot!.activeElement).toBe(button(el, 'bold'));
    key(el, 'bold', 'Escape');
    expect(el.shadowRoot!.activeElement).toBe(mdTextarea(el));
    await el.focusToolbar();
    await frame();
    expect(el.shadowRoot!.activeElement).toBe(button(el, 'bold'));
  });

  it('reports no overflow when everything fits', async () => {
    const el = await make();
    const log = mdRecord(el, 'war-overflowchange');
    await frame();
    expect(mdPart(el, '.more')).toBeNull();
    expect(log).toHaveLength(0);
  });
});

// Placement needs layout and is checked in a real browser.
describe('the More menu closes', () => {
  const open = async () => {
    const el = await make({ toolbar: ['bold', 'italic'] });
    const controller = el as unknown as { shadowRoot: ShadowRoot };
    // happy-dom lays nothing out, so say that one button did not fit.
    vi.spyOn(focus, 'getOverflowIds').mockReturnValue(['italic']);
    el.requestUpdate();
    await frame();
    mdPart<HTMLButtonElement>(el, '.more')!.click();
    await frame();
    expect(mdPart(el, '.toolbar-menu')).not.toBeNull();
    return { el, root: controller.shadowRoot };
  };

  afterEach(() => vi.restoreAllMocks());

  it.each([
    ['a press outside', () => document.body, 'pointerdown'],
    ['an outside scroll', () => document, 'scroll'],
    ['a resize', () => window, 'resize'],
  ] as const)('on %s', async (_name, target, type) => {
    const { el } = await open();
    target().dispatchEvent(new Event(type, { composed: true }));
    await frame();
    expect(mdPart(el, '.toolbar-menu')).toBeNull();
  });

  it('but not on a press or a scroll inside it', async () => {
    const { el } = await open();
    const menu = mdPart(el, '.toolbar-menu')!;
    for (const type of ['pointerdown', 'scroll'])
      menu.dispatchEvent(new Event(type, { composed: true }));
    await frame();
    expect(mdPart(el, '.toolbar-menu')).not.toBeNull();
  });
});
