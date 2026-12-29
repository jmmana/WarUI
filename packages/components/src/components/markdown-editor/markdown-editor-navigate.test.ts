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
