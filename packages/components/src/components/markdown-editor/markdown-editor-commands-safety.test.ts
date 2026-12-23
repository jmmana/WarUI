// Commands must not damage the text: late failures, links, fences and groups.
import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import { mdMake, mdRecord, mdTextarea, mdType } from './md-test-kit.js';

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

const make = async (value: string, from = 0, to = from) => {
  const el = await mdMake({ defaultValue: value });
  el.setSelection(from, to);
  return el;
};
const tick = () => new Promise((done) => setTimeout(done, 5));

/** A command that writes `text`, waits, then fails when told to. */
const upload = (text: string) => {
  let fail!: () => void;
  const gate = new Promise<void>((_, reject) => {
    fail = () => reject(new Error('upload failed'));
  });
  return {
    fail: () => fail(),
    command: {
      id: 'upload',
      label: 'Upload',
      run: async (c: { insert(value: string): void }) => {
        if (text) c.insert(text);
        await gate;
      },
    },
  };
};

describe('a late failure', () => {
  it('keeps what was typed while the command waited', async () => {
    const el = await make('a', 1);
    const errors = mdRecord(el, 'war-commanderror');
    const { command, fail } = upload('');
    el.registerCommand(command);
    const done = el.execute('upload');
    await mdType(el, 'ab');
    fail();
    expect((await done).reason).toBe('error');
    await el.updateComplete;
    expect(mdTextarea(el).value).toBe('ab');
    expect(el.canUndo()).toBe(true);
    expect(errors).toHaveLength(1);
  });

  it('takes back only what the command wrote, and keeps the undo steps', async () => {
    const el = await make('a', 1);
    const { command, fail } = upload('[up]');
    el.registerCommand(command);
    const done = el.execute('upload');
    await el.updateComplete;
    await mdType(el, 'a[up] typed');
    fail();
    await done;
    await el.updateComplete;
    expect(mdTextarea(el).value).toBe('a typed');
    el.undo();
    await el.updateComplete;
    expect(mdTextarea(el).value).toBe('a[up] typed');
    el.undo();
    await el.updateComplete;
    expect(mdTextarea(el).value).toBe('a[up]');
  });

  it('keeps typing when an async transaction rejects', async () => {
    const el = await make('a', 0, 1);
    let fail!: () => void;
    const done = el.transaction(async () => {
      await el.execute('bold');
      await new Promise<void>((_, reject) => {
        fail = () => reject(new Error('stop'));
      });
    });
    const failed = expect(done).rejects.toThrow('stop');
    await tick();
    await mdType(el, '**a** typed');
    fail();
    await failed;
    await el.updateComplete;
    expect(mdTextarea(el).value).toBe('a typed');
    expect(el.canUndo()).toBe(true);
  });
});

describe('an async transaction', () => {
  it('stays open and undoes as one step', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await make('a', 0, 1);
    await el.transaction(async () => {
      await el.execute('bold');
      await tick();
      await tick();
      el.setSelection(el.getSelection().end);
      el.replaceSelection('!');
    });
    expect(warn).not.toHaveBeenCalled();
    el.undo();
    await el.updateComplete;
    expect(mdTextarea(el).value).toBe('a');
    expect(el.canUndo()).toBe(false);
  });
});

const run = async (value: string, at: number, id: string, args?: unknown) => {
  const el = await make(value, at);
  await el.execute(id, args);
  await el.updateComplete;
  return mdTextarea(el).value;
};

describe('links', () => {
  it.each([
    ['see [the docs](old) now', 7, 'see [the docs](new) now'],
    ['[a](old "Title")', 1, '[a](new "Title")'],
    ['[a [b]](x_(1))', 2, '[a [b]](new)'],
  ])('changes the address inside %s', async (before, at, after) => {
    expect(await run(before, at, 'link', { url: 'new' })).toBe(after);
  });

  it('escapes brackets of the label and takes the escapes back', async () => {
    const el = await make('a]b', 0, 3);
    await el.execute('link', { url: 'u' });
    expect(mdTextarea(el).value).toBe('[a\\]b](u)');
    el.setSelection(2);
    await el.execute('link');
    expect(mdTextarea(el).value).toBe('a]b');
  });
});

describe('code inside a fence', () => {
  it.each([
    ['```\none\ntwo\nthree\n```', 9, 'one\ntwo\nthree'],
    ['~~~\none\ntwo\n~~~\nafter', 5, 'one\ntwo\nafter'],
    ['```js\nlet a;\nlet b;\n```', 14, 'let a;\nlet b;'],
    ['before\n```\nopen\nstill', 12, 'before\nopen\nstill'],
    ['````\n```\nin\n```\n````', 10, '```\nin\n```'],
    ['```\na\n```', 1, 'a'],
  ])('removes the fence around the caret in %j', async (before, at, after) => {
    expect(await run(before, at, 'code')).toBe(after);
  });

  it('wraps text that holds a fence in a longer one', async () => {
    const el = await make('x\n```\ny\n```', 0, 5);
    await el.execute('code');
    expect(mdTextarea(el).value).toBe('````\nx\n```\ny\n```\n````');
  });
});
