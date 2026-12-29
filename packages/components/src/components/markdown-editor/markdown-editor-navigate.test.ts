// MARK-A16-F05, F06 and F11: outline, go to line and footnote jumps.
import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import { getFootnoteProblems } from './markdown-editor-navigate-footnotes.js';
import { mdAll, mdMake, mdPart, mdTextarea } from './md-test-kit.js';

afterEach(() => document.body.replaceChildren());

const value = [
  '# Setup',
  '',
  'Text with a note[^a] and again[^a], and a lost one[^gone].',
  '',
  '```sh',
  '# not a heading',
  '```',
  '',
  '## Setup',
  '',
  'Install [the tool].',
  '===',
  '',
  '[^a]: The note.',
  '',
  '[^spare]: Nobody asks.',
  '',
].join('\n');

const make = (props: Record<string, unknown> = {}) =>
  mdMake({ defaultValue: value, dialect: 'gfm', ...props });
const lineStart = (line: number) =>
  value
    .split('\n')
    .slice(0, line - 1)
    .join('\n').length + (line > 1 ? 1 : 0);
const press = (target: Element, key: string, init: KeyboardEventInit = {}) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );

describe('outline', () => {
  it('gives slug, line and offset, without the comment in the code block', async () => {
    const el = await make();
    const [setup] = el.getOutline();
    expect(setup).toMatchObject({
      text: 'Setup',
      slug: 'setup',
      line: 1,
      offset: 0,
    });
    expect(setup!.children[0]).toMatchObject({
      slug: 'setup-1',
      line: 9,
      offset: lineStart(9),
    });
    expect(JSON.stringify(el.getOutline())).not.toContain('not a heading');
  });

  it('shows the tree, follows the caret, jumps and moves with the arrows', async () => {
    const el = await make({ showOutline: true });
    await vi.waitFor(() =>
      expect(mdAll(el, '.outline-item[data-id]').length).toBeGreaterThan(1),
    );
    const items = () =>
      mdAll(el, '.outline-item[data-id]') as HTMLButtonElement[];
    expect(mdPart(el, '.outline')!.getAttribute('aria-label')).toBe(
      'Document outline',
    );
    items()[1]!.click();
    await vi.waitFor(() => expect(el.getSelection().start).toBe(lineStart(9)));
    await vi.waitFor(() =>
      expect(items()[1]!.getAttribute('aria-current')).toBe('location'),
    );
    expect(el.activeHeadingId).toBe('setup-1');
    el.setSelection(0);
    await vi.waitFor(() => expect(el.activeHeadingId).toBe('setup'));
    items()[0]!.focus();
    press(items()[0]!, 'ArrowDown');
    expect(el.shadowRoot!.activeElement).toBe(items()[1]);
    expect(await el.scrollToHeading('setup-1')).toBe(true);
    expect(await el.scrollToHeading('nowhere')).toBe(false);
  });

  it('writes a table of contents as one edit', async () => {
    const el = await mdMake({ defaultValue: '# One\n\n## Two [x]\n' });
    el.setSelection(el.getValue().length);
    expect(await el.insertTableOfContents()).toBe(true);
    expect(el.getValue()).toContain('- [One](#one)\n  - [Two \\[x\\]](#two-x)');
    el.undo();
    expect(el.getValue()).toBe('# One\n\n## Two [x]\n');
  });
});

describe('go to line', () => {
  it('counts, clamps and takes a column', async () => {
    const el = await make();
    expect(el.getLineCount()).toBe(value.split('\n').length);
    await el.goToLine(3, 6);
    expect(el.getSelection().start).toBe(lineStart(3) + 5);
    await el.goToLine(999);
    expect(el.getSelection().start).toBe(value.length);
    await el.goToLine(-4, 999);
    expect(el.getSelection().start).toBe('# Setup'.length);
    const empty = await mdMake({});
    await empty.goToLine(5);
    expect(empty.getSelection().start).toBe(0);
  });

  it('opens a labelled bar with Mod+G, jumps on Enter and closes with Escape', async () => {
    const el = await make();
    mdTextarea(el).focus();
    press(mdTextarea(el), 'g', { ctrlKey: true });
    await vi.waitFor(() => expect(mdPart(el, '.goto')).toBeTruthy());
    expect(mdPart(el, '.goto label')!.textContent).toContain(
      `Go to line (1–${el.getLineCount()})`,
    );
    const input = mdPart<HTMLInputElement>(el, '.goto input')!;
    input.value = '9:4';
    input.dispatchEvent(new Event('input'));
    mdPart<HTMLFormElement>(el, '.goto')!.requestSubmit();
    await vi.waitFor(() =>
      expect(el.getSelection().start).toBe(lineStart(9) + 3),
    );
    expect(mdPart(el, '.goto')).toBeNull();
    await el.openGoToLine();
    press(mdPart(el, '.goto input')!, 'Escape');
    await el.updateComplete;
    expect(mdPart(el, '.goto')).toBeNull();
    expect(el.shadowRoot!.activeElement).toBe(mdTextarea(el));
  });
});

describe('footnotes', () => {
  it('lists the missing and the unused ones', () => {
    expect(getFootnoteProblems(value).map((p) => [p.kind, p.label])).toEqual([
      ['missing', 'gone'],
      ['unused', 'spare'],
    ]);
    expect(getFootnoteProblems('`[^x]`\n```\n[^y]\n```\n')).toEqual([]);
  });

  it('jumps to the definition and back through every reference, with F12 too', async () => {
    const el = await make();
    el.setSelection(value.indexOf('[^a]') + 2);
    expect(await el.goToFootnoteDefinition()).toBe(true);
    expect(el.getSelection().start).toBe(value.indexOf('[^a]: The'));
    expect(await el.goToFootnoteReference()).toBe(true);
    expect(el.getSelection().start).toBe(value.indexOf('[^a]'));
    expect(await el.goToFootnoteReference()).toBe(true);
    expect(el.getSelection().start).toBe(
      value.indexOf('[^a]', value.indexOf('[^a]') + 1),
    );
    press(mdTextarea(el), 'F12');
    await vi.waitFor(() =>
      expect(el.getSelection().start).toBe(value.indexOf('[^a]: The')),
    );
    expect(await el.goToFootnoteDefinition('gone')).toBe(false);
    await vi.waitFor(() =>
      expect(mdPart(el, '[data-role="navigate-live"]')!.textContent).toBe(
        'No definition for footnote gone',
      ),
    );
  });
});

describe('footnote links in the preview', () => {
  it('go to the note and back without leaving the editor', async () => {
    const el = await make({ mode: 'preview' });
    await vi.waitFor(() =>
      expect(mdPart(el, '.preview a.footnote-back')).toBeTruthy(),
    );
    const follow = (selector: string) => {
      const event = new MouseEvent('click', {
        bubbles: true,
        composed: true,
        cancelable: true,
      });
      mdPart(el, selector)!.dispatchEvent(event);
      return event;
    };
    expect(follow('.preview sup.footnote-ref a').defaultPrevented).toBe(true);
    expect((el.shadowRoot!.activeElement as HTMLElement).id).toMatch(/fn-a$/);
    follow('.preview a.footnote-back');
    expect((el.shadowRoot!.activeElement as HTMLElement).id).toMatch(
      /fnref-a$/,
    );
  });
});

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
    // The check arrives with the focus; F12 is taken from then on.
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
