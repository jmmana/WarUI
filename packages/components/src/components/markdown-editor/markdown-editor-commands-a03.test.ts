// MARK-A03 F01, F04, F05, F13, F15, F16, F17, F18: the command engine.
import { afterEach, describe, expect, it } from 'vitest';
import './full.js';
import { toggleBlock, toggleFence, toggleLink } from './md-command-blocks.js';
import { getInlineState, toggleInline } from './md-command-inline.js';
import { mdMake, mdRecord, mdTextarea } from './md-test-kit.js';
import type { WarMarkdownEditor } from './war-markdown-editor.js';

afterEach(() => document.body.replaceChildren());

/** Parses `a|b|c` into text and selection, and writes a result the same way. */
const state = (marked: string) => {
  const start = marked.indexOf('|');
  const rest = marked.slice(0, start) + marked.slice(start + 1);
  const second = rest.indexOf('|');
  return second < 0
    ? { text: rest, start, end: start }
    : { text: rest.replace('|', ''), start, end: second };
};
const show = (s: { text: string; start: number; end: number }) =>
  s.start === s.end
    ? `${s.text.slice(0, s.start)}|${s.text.slice(s.start)}`
    : `${s.text.slice(0, s.start)}|${s.text.slice(s.start, s.end)}|${s.text.slice(s.end)}`;

const make = async (value: string, from = 0, to = from) => {
  const el = await mdMake({ defaultValue: value });
  el.setSelection(from, to);
  return el;
};
const select = (el: WarMarkdownEditor) => {
  const { start, end } = el.getSelection();
  return el.value ?? show({ text: mdTextarea(el).value, start, end });
};

describe('inline markers', () => {
  it.each([
    ['**', 'a |word| b', 'a **|word|** b'],
    ['**', 'a **|word|** b', 'a |word| b'],
    ['**', 'a |**word**| b', 'a |word| b'],
    ['**', '**bo|ld**', 'bo|ld'],
    ['**', '|', '**|**'],
    ['**', '**|**', '|'],
    ['**', '| word |', ' **|word|** '],
    ['*', '***|x|***', '**|x|**'],
    ['*', '**|x|**', '***|x|***'],
    ['~~', '|a|', '~~|a|~~'],
    ['**', '|a **b** c|', '**|a b c|**'],
  ] as const)('%s turns %s into %s', (marker, before, after) => {
    expect(show(toggleInline(state(before), marker))).toBe(after);
  });

  it('wraps each line of a selection and removes all of them again', () => {
    const wrapped = toggleInline(state('|one\ntwo|'), '**');
    expect(wrapped.text).toBe('**one**\n**two**');
    expect(toggleInline(wrapped, '**').text).toBe('one\ntwo');
  });

  it('reports true, false and mixed', () => {
    expect(getInlineState(state('**a|b**'), '**')).toBe(true);
    expect(getInlineState(state('a|b'), '**')).toBe(false);
    expect(getInlineState(state('|a **b**|'), '**')).toBe('mixed');
    expect(getInlineState(state('***a|b***'), '*')).toBe(true);
    expect(getInlineState(state('`**a|b**`'), '**')).toBe(false);
  });
});

describe('block formats', () => {
  it('adds, swaps and removes line prefixes', () => {
    const bullets = toggleBlock(state('|one\n\ntwo|'), 'bulletList');
    expect(bullets.text).toBe('- one\n\n- two');
    const numbers = toggleBlock(bullets, 'orderedList');
    expect(numbers.text).toBe('1. one\n\n2. two');
    expect(toggleBlock(numbers, 'orderedList').text).toBe('one\n\ntwo');
    expect(toggleBlock(state('# Ti|tle'), 'heading', 3).text).toBe('### Title');
    expect(show(toggleBlock(state('a|'), 'quote'))).toBe('> a|');
    expect(show(toggleBlock(state('|'), 'bulletList'))).toBe('- |');
  });

  it('fences code and writes links', () => {
    const fenced = toggleFence(state('|a\nb|'));
    expect(fenced.text).toBe('```\na\nb\n```');
    expect(toggleFence(fenced).text).toBe('a\nb');
    expect(show(toggleLink(state('|a|')))).toBe('[a](|url|)');
    expect(toggleLink(state('[a](u|)')).text).toBe('a');
    expect(toggleLink(state('|a|'), 'x (1).png').text).toBe(
      '[a](x%20%281%29.png)',
    );
  });
});

describe('execute', () => {
  it('runs a built-in on the selection and toggles it back', async () => {
    const el = await make('a word b', 2, 6);
    expect(await el.execute('bold')).toEqual({ ok: true, changed: true });
    expect(mdTextarea(el).value).toBe('a **word** b');
    expect(await el.queryState('bold')).toBe(true);
    await el.execute('bold');
    expect(mdTextarea(el).value).toBe('a word b');
    expect(select(el)).toBe('a |word| b');
  });

  it('refuses unknown, disabled and badly argued commands', async () => {
    const el = await make('x', 0, 1);
    expect((await el.execute('nope')).reason).toBe('unknown');
    expect((await el.execute('link', { url: 3 })).reason).toBe('invalid-args');
    expect((await el.execute('undo')).reason).toBe('disabled');
    el.readOnly = true;
    expect((await el.execute('bold')).reason).toBe('disabled');
    expect(el.canExecute('bold')).toBe(false);
    expect(mdTextarea(el).value).toBe('x');
    el.remove();
    expect((await el.execute('bold')).reason).toBe('not-ready');
  });

  it('gives each command its own undo step and brings the selection back', async () => {
    const el = await make('ab', 0, 2);
    await el.execute('bold');
    await el.execute('italic');
    expect(mdTextarea(el).value).toBe('***ab***');
    el.undo();
    await el.updateComplete;
    expect(mdTextarea(el).value).toBe('**ab**');
    el.undo();
    await el.updateComplete;
    expect(mdTextarea(el).value).toBe('ab');
    expect(el.getSelection()).toMatchObject({ start: 0, end: 2 });
    expect(el.canExecute('redo')).toBe(true);
  });

  it('lets the event cancel a command or change its arguments', async () => {
    const el = await make('a', 0, 1);
    const after = mdRecord(el, 'war-aftercommand');
    el.addEventListener('war-beforecommand', (event) => {
      const { detail } = event as CustomEvent<{ id: string; args?: unknown }>;
      if (detail.id === 'bold') event.preventDefault();
      else detail.args = { url: 'https://example.com' };
    });
    expect((await el.execute('bold')).reason).toBe('cancelled');
    await el.execute('link', undefined, { source: 'toolbar' });
    expect(mdTextarea(el).value).toBe('[a](https://example.com)');
    expect(after[1]!.detail['source']).toBe('toolbar');
    expect(after[1]!.detail['durationMs']).toBeGreaterThanOrEqual(0);
  });

  it('reports the pressed states and says when they change', async () => {
    const el = await make('**a** b', 2);
    const log = mdRecord(el, 'war-activestatechange');
    expect(await el.getActiveStates()).toMatchObject({
      bold: true,
      italic: false,
    });
    await new Promise((done) => setTimeout(done, 40));
    el.setSelection(6);
    await new Promise((done) => setTimeout(done, 40));
    expect(log).toHaveLength(1);
  });
});

describe('the command registry', () => {
  it('registers, lists, overrides, wraps and resets', async () => {
    const el = await make('a', 0, 1);
    const stamp = {
      id: 'acme.stamp',
      label: 'Stamp',
      run: (c: { insert(text: string): void }) => c.insert('now'),
    };
    el.registerCommand(stamp);
    expect(() => el.registerCommand(stamp)).toThrow('already exists');
    expect(() => el.registerCommand({ ...stamp, id: 'b', label: '' })).toThrow(
      'label',
    );
    expect(el.listCommands().find((c) => c.id === 'acme.stamp')?.source).toBe(
      'custom',
    );
    const order: string[] = [];
    el.registerCommand(
      {
        id: 'bold',
        label: 'Loud',
        run: (c) => {
          order.push('override');
          c.callOriginal();
        },
      },
      { override: true },
    );
    for (const name of ['first', 'second'])
      el.wrapCommand('bold', (c) => {
        order.push(name);
        return c.callOriginal();
      });
    await el.execute('bold');
    expect(order).toEqual(['first', 'second', 'override']);
    expect(mdTextarea(el).value).toBe('**a**');
    el.resetCommand('bold');
    expect(el.getCommand('bold')?.label).toBe('Bold');
    el.unregisterCommand('acme.stamp');
    expect(el.getCommand('acme.stamp')).toBeUndefined();
  });

  it('puts the document back and says so when a command throws', async () => {
    const el = await make('a', 0, 1);
    const errors = mdRecord(el, 'war-commanderror');
    el.registerCommand({
      id: 'bad',
      label: 'Bad',
      run: (c) => {
        c.insert('gone');
        throw new Error('boom');
      },
    });
    const result = await el.execute('bad');
    expect(result).toMatchObject({ ok: false, changed: false, reason: 'error' });
    await el.updateComplete;
    expect(mdTextarea(el).value).toBe('a');
    expect(el.canUndo()).toBe(false);
    expect(errors[0]!.detail['id']).toBe('bad');
  });

  it('refuses a command asked again from its own events', async () => {
    const el = await make('a', 0, 1);
    const inner: Promise<unknown>[] = [];
    for (const name of ['war-beforecommand', 'war-change', 'war-aftercommand'])
      el.addEventListener(name, () => inner.push(el.execute('bold')), {
        once: true,
      });
    expect((await el.execute('bold')).ok).toBe(true);
    expect(await Promise.all(inner)).toEqual(
      inner.map(() => ({ ok: false, changed: false, reason: 'reentrant' })),
    );
    expect(mdTextarea(el).value).toBe('**a**');
    expect((await el.execute('bold')).ok).toBe(true);
  });
});

describe('undo groups', () => {
  it('makes one history entry from a transaction', async () => {
    const el = await make('a', 0, 1);
    await el.transaction(async () => {
      await el.execute('bold');
      await el.execute('italic');
    });
    el.undo();
    await el.updateComplete;
    expect(mdTextarea(el).value).toBe('a');
    expect(el.canUndo()).toBe(false);
  });

  it('rolls everything back when the function throws', async () => {
    const el = await make('a', 0, 1);
    await expect(
      el.transaction(async () => {
        await el.execute('bold');
        throw new Error('stop');
      }),
    ).rejects.toThrow('stop');
    await el.updateComplete;
    expect(mdTextarea(el).value).toBe('a');
    expect(el.canUndo()).toBe(false);
  });
});
