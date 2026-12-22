// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineFeatures } from '../../base/features.js';
import { WarCodeView } from './war-code-view.js';

type Load = typeof WarCodeView.features.engine.load;

/** Defines a viewer whose language engine downloads (or fails) when the test says so. */
function defineGated(tag: string, fails = false) {
  const original = WarCodeView.features.engine;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  const load: Load = async () => {
    await gate;
    if (fails) throw new Error('chunk failed');
    return original.load();
  };
  customElements.define(
    tag,
    class extends WarCodeView {
      static override features = defineFeatures({
        ...WarCodeView.features,
        engine: { ...original, load },
      });
    },
  );
  return release;
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 50));

function mount(tag: string, props: Partial<WarCodeView>): WarCodeView {
  const el = document.createElement(tag) as WarCodeView;
  Object.assign(el, { language: 'sql' }, props);
  document.body.append(el);
  return el;
}

const textOf = (el: WarCodeView) =>
  [...el.shadowRoot!.querySelectorAll('.line .text')].map((n) => n.textContent);
const hasColours = (el: WarCodeView) =>
  !!el.shadowRoot!.querySelector('[class^="t-"]');

describe('war-code-view before and without its language engine', () => {
  afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
  });

  it('shows every line plain and copies, then colours the same lines', async () => {
    const release = defineGated('war-code-view-slow');
    const written: string[] = [];
    vi.spyOn(navigator.clipboard, 'writeText').mockImplementation((text) =>
      Promise.resolve(void written.push(text)),
    );
    const el = mount('war-code-view-slow', { code: 'select 1\nfrom t' });
    await settle();
    expect(textOf(el)).toEqual(['select 1', 'from t']);
    expect(hasColours(el)).toBe(false);
    expect(await el.copy()).toBe(true);
    expect(written).toEqual(['select 1\nfrom t']);
    release();
    await el.updateComplete;
    expect(textOf(el)).toEqual(['select 1', 'from t']);
    expect(hasColours(el)).toBe(true);
    expect(
      el.shadowRoot!.querySelector('[part~="language"]')?.textContent,
    ).toContain('SQL');
  });

  it('waits for the engine before the first paint of formatted text', async () => {
    const release = defineGated('war-code-view-format');
    const el = mount('war-code-view-format', {
      code: 'select a from t',
      formatted: true,
    });
    await settle();
    expect(textOf(el)).toEqual([]);
    release();
    await el.updateComplete;
    expect(el.lineCount).toBeGreaterThan(1);
    expect(textOf(el).length).toBe(el.lineCount);
  });

  it('keeps the plain text and never claims valid code when the download fails', async () => {
    const release = defineGated('war-code-view-failed', true);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = mount('war-code-view-failed', {
      code: 'select (',
      formatted: true,
      validator: () => [],
    });
    release();
    await el.updateComplete;
    await el.revalidate();
    await el.updateComplete;
    expect(textOf(el)).toEqual(['select (']);
    expect(el.validationStatus).toBe('valid');
    expect(el.foldRanges()).toEqual([]);
    expect(el.pathAt(1, 1)).toBeNull();
    el.validator = undefined;
    await el.revalidate();
    await el.updateComplete;
    expect(el.validationStatus).toBe('unchecked');
    el.find('select');
    expect(el.matchCount).toBe(1);
  });

  it('stays usable without the engine and says in Spanish that nothing was checked', async () => {
    const release = defineGated('war-code-view-blocked-es', true);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const written: string[] = [];
    vi.spyOn(navigator.clipboard, 'writeText').mockImplementation(
      (text) => Promise.resolve(void written.push(text)),
    );
    const el = mount('war-code-view-blocked-es', {
      code: 'select 1\nfrom t',
      locale: 'es',
      lineNumbers: true,
      lineSelect: true,
      wrap: true,
    });
    release();
    await el.updateComplete;
    const root = el.shadowRoot!;
    expect(root.querySelector('[part~="status"]')?.textContent?.trim()).toBe(
      'Sin revisar',
    );
    expect(root.querySelector('.scroller')?.getAttribute('aria-label')).toBe(
      'Código, SQL',
    );
    expect(el.hasAttribute('wrap')).toBe(true);
    expect([...root.querySelectorAll('.ln')].map((n) => n.textContent)).toEqual([
      '1',
      '2',
    ]);
    root
      .querySelectorAll<HTMLElement>('.ln')[1]!
      .dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await el.updateComplete;
    expect(el.selectedLines).toEqual([2, 2]);
    expect(await el.copySelectedLines()).toBe(true);
    root.querySelector<HTMLElement>('[part~="copy-button"]')!.click();
    await settle();
    expect(written).toEqual(['from t', 'select 1\nfrom t']);
  });
});
