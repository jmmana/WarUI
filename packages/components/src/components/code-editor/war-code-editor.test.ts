// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  applyDuplicate,
  applyMove,
  applyNewLine,
  applyPair,
  applyPairDelete,
  getCommentToken,
  toggleComment,
} from './code-editor-edit-commands.js';
import { createTokenizer } from './code-editor-tokenizer.js';
import { resolveLanguage } from '@warlockcode/warui-core/code-view';
import './full.js';
import type { WarCodeEditor } from './war-code-editor.js';

const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

async function mount(props: Partial<WarCodeEditor> = {}) {
  const el = document.createElement('war-code-editor');
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  await settle();
  return el;
}

const input = (el: WarCodeEditor) => el.shadowRoot!.querySelector('textarea')!;
const rows = (el: WarCodeEditor) =>
  [...el.shadowRoot!.querySelectorAll('.row .text')].map((n) => n.textContent);

function press(el: WarCodeEditor, key: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...init,
  });
  input(el).dispatchEvent(event);
  return event;
}

function type(el: WarCodeEditor, text: string) {
  const field = input(el);
  field.setRangeText(text, field.selectionStart, field.selectionEnd, 'end');
  field.dispatchEvent(
    new InputEvent('input', {
      inputType: 'insertText',
      data: text,
      bubbles: true,
    }),
  );
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('editing commands', () => {
  const at = (text: string, start: number, end = start) => ({
    text,
    start,
    end,
  });

  it('keeps and deepens the indent', () => {
    expect(applyNewLine(at('  ab', 4), '  ', 'sql').text).toBe('  ab\n  ');
    expect(applyNewLine(at('f() {}', 5), '  ', 'javascript').text).toBe(
      'f() {\n  \n}',
    );
  });

  it('pairs, wraps, steps over and deletes brackets', () => {
    expect(applyPair(at('', 0), '(')).toEqual(at('()', 1));
    expect(applyPair(at('ab', 0, 2), "'")).toEqual(at("'ab'", 1, 3));
    expect(applyPair(at('()', 1), ')')).toEqual(at('()', 2));
    expect(applyPair(at("it", 2), "'")).toBeUndefined();
    expect(applyPairDelete(at('()', 1))).toEqual(at('', 0));
  });

  it('comments, duplicates and moves lines', () => {
    expect(getCommentToken('tsql')).toBe('--');
    expect(getCommentToken('python')).toBe('#');
    expect(getCommentToken('text')).toBe('');
    const on = toggleComment(at('a\n  b', 0, 5), '--')!;
    expect(on.text).toBe('-- a\n--   b');
    expect(toggleComment(on, '--')!.text).toBe('a\n  b');
    expect(applyDuplicate(at('a\nb', 0), 1)).toEqual(at('a\na\nb', 2));
    expect(applyMove(at('a\nb', 0), 1)).toEqual(at('b\na', 2));
    expect(applyMove(at('a\nb', 0), -1)).toBeUndefined();
  });

  it('tokenizes only up to the line asked for and follows state changes', () => {
    const tokenize = createTokenizer(resolveLanguage('sql'));
    expect(tokenize(['select 1', 'from t'], 1)).toHaveLength(1);
    const before = tokenize(['x', 'select'], 2)[1];
    const after = tokenize(['/*', 'select'], 2)[1];
    expect(after![0]!.category).toBe('comment');
    expect(before![0]!.category).not.toBe('comment');
  });
});

describe('war-code-editor', () => {
  it('paints coloured lines as text, never as markup', async () => {
    const el = await mount({
      language: 'sql',
      lineNumbers: true,
      value: 'select 1\n<img src=x>',
    });
    expect(rows(el)).toEqual(['select 1', '<img src=x>']);
    expect(el.shadowRoot!.querySelector('img')).toBeNull();
    expect(el.shadowRoot!.querySelector('[class^="t-keyword"]')).not.toBeNull();
    expect(el.shadowRoot!.querySelector('.num')!.textContent).toBe('1');
  });

  it('takes a value set before it is defined into the form', async () => {
    const form = document.createElement('form');
    const el = document.createElement('war-code-editor');
    el.setAttribute('value', 'select 1');
    form.append(el);
    document.body.append(form);
    await el.updateComplete;
    expect(input(el).value).toBe('select 1');
    el.value = 'changed';
    // The test DOM does not call the form callbacks; browsers do.
    el.formResetCallback();
    expect(el.value).toBe('select 1');
  });

  it('reports edits and the run command', async () => {
    const el = await mount();
    const events = vi.fn();
    const run = vi.fn();
    el.addEventListener('war-input', events);
    el.addEventListener('war-run', (e) => {
      run((e as CustomEvent<unknown>).detail);
    });
    type(el, 'select 1');
    input(el).setSelectionRange(0, 6);
    expect(el.value).toBe('select 1');
    expect(events).toHaveBeenCalledOnce();
    press(el, 'Enter', { ctrlKey: true });
    expect(run).toHaveBeenCalledWith({ value: 'select 1', selection: 'select' });
  });

  it('indents with Tab and leaves with Escape then Tab', async () => {
    const el = await mount({ value: 'a' });
    input(el).setSelectionRange(0, 0);
    expect(press(el, 'Tab').defaultPrevented).toBe(true);
    expect(el.value).toBe('  a');
    press(el, 'Escape');
    expect(press(el, 'Tab').defaultPrevented).toBe(false);
    el.tabMovesFocus = true;
    expect(press(el, 'Tab').defaultPrevented).toBe(false);
  });

  it('undoes and redoes its own steps', async () => {
    const el = await mount({ value: 'a' });
    input(el).setSelectionRange(1, 1);
    await el.insertText('bc');
    expect(el.value).toBe('abc');
    await el.undo();
    expect(el.value).toBe('a');
    await el.redo();
    expect(el.value).toBe('abc');
  });

  it('refuses changes when read-only', async () => {
    const el = await mount({ value: 'select 1', readOnly: true });
    expect(input(el).readOnly).toBe(true);
    expect(await el.format()).toBe(false);
    expect(press(el, 'Tab').defaultPrevented).toBe(false);
    expect(el.value).toBe('select 1');
  });

  it('formats SQL and JSON and reports other languages', async () => {
    const el = await mount({
      language: 'sql',
      value: 'select a,b from t where a=1',
      formatOptions: { keywordCase: 'upper' },
    });
    expect(await el.format()).toBe(true);
    expect(el.value).toContain('SELECT');
    expect(el.value.split('\n').length).toBeGreaterThan(1);
    el.formatOptions = {};
    el.language = 'json';
    el.value = '{"a":1}';
    await el.updateComplete;
    expect(await el.format()).toBe(true);
    expect(el.value).toBe('{\n  "a": 1\n}');
    el.language = 'text';
    await el.updateComplete;
    expect(await el.format()).toBe(false);
  });

  it('finds, replaces and goes to a line', async () => {
    const el = await mount({ value: 'aa\nbb\naa' });
    await el.openFind(true);
    await el.updateComplete;
    const query = el.shadowRoot!.querySelector<HTMLInputElement>('.query')!;
    query.value = 'aa';
    query.dispatchEvent(new Event('input'));
    await el.updateComplete;
    const count = () => el.shadowRoot!.querySelector('.count')!.textContent;
    expect(count()).toBe('1 of 2');
    const replacement =
      el.shadowRoot!.querySelector<HTMLInputElement>('.replacement')!;
    replacement.value = 'c';
    replacement.dispatchEvent(new Event('input'));
    el.shadowRoot!.querySelector<HTMLElement>('.all')!.click();
    expect(el.value).toBe('c\nbb\nc');
    await el.goToLine(2);
    expect(input(el).selectionStart).toBe(2);
  });

  it('suggests from a provider and accepts with Enter', async () => {
    const provider = vi.fn(() =>
      Promise.resolve([{ label: 'orders', kind: 'table' }]),
    );
    const el = await mount({ completions: provider });
    input(el).focus();
    type(el, 'ord');
    await settle();
    await el.updateComplete;
    const option = el.shadowRoot!.querySelector('[role="option"]')!;
    expect(option.textContent).toContain('orders');
    expect(input(el).getAttribute('aria-activedescendant')).toBe(option.id);
    expect(press(el, 'Enter').defaultPrevented).toBe(true);
    expect(el.value).toBe('orders');
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[role="option"]')).toBeNull();
  });

  it('lists diagnostics and moves between them', async () => {
    const el = await mount({
      value: 'select x\nfrom y',
      diagnostics: [
        { line: 2, column: 6, severity: 'warning', message: 'no table y' },
        { line: 1, column: 8, severity: 'error', message: 'no column x' },
        { line: 9, column: 1, severity: 'error', message: 'out of range' },
      ],
    });
    const items = () => [...el.shadowRoot!.querySelectorAll('[part="problem"]')];
    expect(items()).toHaveLength(2);
    expect(items()[0]!.textContent).toContain('no column x');
    expect(el.shadowRoot!.querySelector('.d-error')!.textContent).toBe('x');
    input(el).setSelectionRange(0, 0);
    await el.nextDiagnostic();
    expect(input(el).selectionStart).toBe(7);
    await el.nextDiagnostic();
    expect(input(el).selectionStart).toBe(14);
    await el.previousDiagnostic();
    expect(input(el).selectionStart).toBe(7);
    el.diagnostics = [];
    await el.updateComplete;
    expect(items()).toHaveLength(0);
  });

  it('speaks Spanish', async () => {
    await import('../../locales/es.js');
    const el = document.createElement('war-code-editor');
    el.lang = 'es';
    document.body.append(el);
    await el.updateComplete;
    expect(input(el).getAttribute('aria-label')).toBe('Editor de código');
  });
});
