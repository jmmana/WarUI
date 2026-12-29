// MARK-A16: repeated titles, malformed anchors, keys away from footnotes and invalid lines.
import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import { getFootnoteProblems } from './markdown-editor-navigate-footnotes.js';
import { mdMake, mdPart, mdTextarea } from './md-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('broken or heavy input', () => {
  const press = (
    el: Parameters<typeof mdTextarea>[0],
    caret: number,
    init: KeyboardEventInit,
  ) => {
    const ta = mdTextarea(el);
    ta.focus();
    ta.setSelectionRange(caret, caret);
    const event = new KeyboardEvent('keydown', {
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    });
    ta.dispatchEvent(event);
    return event.defaultPrevented;
  };

  it('numbers repeated titles with and without heading ids', async () => {
    for (const props of [{}, { headingIds: false }]) {
      const el = await mdMake({
        defaultValue: '# Setup\n\n# Setup\n\n# Setup\n',
        ...props,
      });
      expect(el.getOutline().map((entry) => entry.slug)).toEqual([
        'setup',
        'setup-1',
        'setup-2',
      ]);
      expect(await el.scrollToHeading('setup-2')).toBe(true);
    }
  });

  it('checks 4,000 footnotes in linear time', () => {
    const list = Array.from({ length: 4000 }, (_, i) => i);
    const text =
      list.map((i) => `x[^n${i}]`).join('\n') +
      '\n' +
      list.map((i) => `[^n${i}]: d`).join('\n');
    const start = performance.now();
    expect(getFootnoteProblems(text)).toEqual([]);
    expect(performance.now() - start).toBeLessThan(150);
  });

  it('leaves out unclosed fences, longer closers and inline code', () => {
    expect(getFootnoteProblems('```\n[^a]\n')).toEqual([]);
    expect(getFootnoteProblems('```\n[^a]\n````\n[^b]').length).toBe(1);
    expect(getFootnoteProblems('```\n```js\n[^a]\n```\n')).toEqual([]);
    expect(getFootnoteProblems('`` `[^a]` `` and `[^b]`')).toEqual([]);
  });

  it('follows no malformed anchor and does not throw', async () => {
    const el = await mdMake({
      defaultValue: '# A\n\n[x](#%E0%A4%A)\n',
      mode: 'preview',
    });
    const errors = vi.fn((event: ErrorEvent) => event.preventDefault());
    window.addEventListener('error', errors);
    el.shadowRoot!.querySelector<HTMLAnchorElement>('.preview a')!.click();
    window.removeEventListener('error', errors);
    expect(errors).not.toHaveBeenCalled();
  });

  it('takes F12 and Alt+Enter only on a footnote', async () => {
    const text = 'plain[^a] text\n\n[^a]: note\n';
    const el = await mdMake({ defaultValue: text, mode: 'source' });
    // The check arrives after the first render; F12 is taken from then on.
    mdTextarea(el).focus();
    await vi.waitFor(() =>
      expect(press(el, text.indexOf('^a'), { key: 'F12' })).toBe(true),
    );
    for (const init of [{ key: 'F12' }, { key: 'Enter', altKey: true }]) {
      expect(press(el, 1, init)).toBe(false);
      expect(press(el, text.indexOf('^a'), init)).toBe(true);
    }
    expect(press(el, text.length - 2, { key: 'F12' })).toBe(true);
  });

  it('leaves F12 alone on a mark inside code', async () => {
    const text = '```\n[^a]\n```\n\n`[^b]` x[^c]\n';
    const el = await mdMake({ defaultValue: text, mode: 'source' });
    mdTextarea(el).focus();
    await vi.waitFor(() =>
      expect(press(el, text.indexOf('^c'), { key: 'F12' })).toBe(true),
    );
    expect(press(el, text.indexOf('^a'), { key: 'F12' })).toBe(false);
    expect(press(el, text.indexOf('^b'), { key: 'F12' })).toBe(false);
  });

  it('says what is wrong with a line that does not exist', async () => {
    const el = await mdMake({ defaultValue: 'one\ntwo', mode: 'source' });
    await el.openGoToLine();
    await vi.waitFor(() => expect(mdPart(el, '.goto input')).toBeTruthy());
    const input = mdPart(el, '.goto input') as HTMLInputElement;
    for (const typed of ['abc', '0', '9']) {
      input.value = typed;
      input.dispatchEvent(new Event('input'));
      mdPart(el, '.goto')!.dispatchEvent(
        new Event('submit', { cancelable: true }),
      );
      await el.updateComplete;
      expect(input.getAttribute('aria-invalid'), typed).toBe('true');
      expect(mdPart(el, '.goto-error')!.textContent).toContain('1 to 2');
    }
  });
});
