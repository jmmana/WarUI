// MARK-A10-F10: from the preview back to the source.
import { afterEach, describe, expect, it } from 'vitest';
import './full.js';
import {
  mdMake,
  mdPart,
  mdPreview,
  mdRecord,
  mdTextarea,
} from './md-test-kit.js';

afterEach(() => document.body.replaceChildren());

const value = `# Title

> - quoted item
> - second item

A [link](https://example.com) here.

- [ ] task
`;

async function make(props: Record<string, unknown> = {}) {
  const el = await mdMake({
    defaultValue: value,
    mode: 'split',
    jumpToSource: true,
    ...props,
  });
  const found = mdRecord(el, 'war-previewactivate');
  const one = (selector: string) => mdPreview(el).querySelector(selector)!;
  const send = (target: Element, type: string, init: MouseEventInit = {}) => {
    const event = new MouseEvent(type, {
      bubbles: true,
      cancelable: true,
      composed: true,
      ...init,
    });
    target.dispatchEvent(event);
    return event;
  };
  return { el, found, one, send, caret: () => el.getSelection().start };
}

describe('click to locate', () => {
  it('moves the caret into the block on a double click and says so', async () => {
    const { el, found, one, send, caret } = await make();
    send(one('blockquote ul'), 'dblclick');
    await el.updateComplete;
    expect(caret()).toBe(value.indexOf('> - quoted'));
    expect(found[0]!.detail).toMatchObject({ line: 3, column: 1 });
    expect(mdPart(el, '[data-role="dialect-live"]')!.textContent).toBe(
      'Moved to line 3',
    );
    expect(el.shadowRoot!.activeElement).toBe(mdTextarea(el));
  });

  it('can be cancelled, and does nothing to the caret without jump-to-source', async () => {
    const { el, found, one, send, caret } = await make();
    el.addEventListener('war-previewactivate', (e) => e.preventDefault(), {
      once: true,
    });
    send(one('h1 ~ p'), 'dblclick');
    expect(caret()).toBe(0);
    el.jumpToSource = false;
    send(one('h1 ~ p'), 'dblclick');
    expect(found).toHaveLength(2);
    expect(caret()).toBe(0);
  });

  it('leaves links and boxes their own click', async () => {
    const { found, one, send, caret } = await make({ jumpTrigger: 'click' });
    send(one('a'), 'click');
    send(one('input'), 'click');
    expect(found).toHaveLength(0);
    send(one('h1 ~ p'), 'click');
    expect(caret()).toBe(value.indexOf('A [link]'));
  });

  it('asks for Ctrl or Command with the modifier trigger', async () => {
    const trigger = { jumpTrigger: 'modifier-click' };
    const { found, one, send } = await make(trigger);
    send(one('a'), 'click');
    expect(found).toHaveLength(0);
    const event = send(one('a'), 'click', { ctrlKey: true });
    expect(found).toHaveLength(1);
    expect(event.defaultPrevented).toBe(true);
  });

  it('goes to the nearest block from a gap', async () => {
    const { el, found, send } = await make({ jumpTrigger: 'click' });
    send(mdPreview(el), 'click');
    expect(found).toHaveLength(1);
  });

  it('moves a caret the source already has', async () => {
    const { el, caret } = await make();
    mdTextarea(el).focus();
    el.setSelection(9);
    expect(caret()).toBe(9);
    expect(mdTextarea(el).selectionStart).toBe(9);
  });

  it('works by keyboard and by method', async () => {
    const { el, one, caret } = await make();
    mdPreview(el).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', altKey: true }),
    );
    expect(el.shadowRoot!.activeElement).toBe(mdTextarea(el));
    expect(el.locateElement(one('h1 ~ p'))).toBe(true);
    await el.updateComplete;
    expect(caret()).toBe(value.indexOf('A [link]'));
    expect(el.locateElement(document.body)).toBe(false);
  });
});
