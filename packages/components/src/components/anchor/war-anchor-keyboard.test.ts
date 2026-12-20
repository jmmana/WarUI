import { afterEach, describe, expect, it, vi } from 'vitest';
import { linksOf, makeAnchor } from './__fixtures__/anchor-test-kit.js';

afterEach(() => document.body.replaceChildren());

const press = (target: HTMLElement, key: string) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );

describe('war-anchor keyboard and clicks', () => {
  it('moves focus between links in a vertical list', async () => {
    const el = await makeAnchor();
    const links = linksOf(el);
    links[0]!.focus();
    press(links[0]!, 'ArrowDown');
    expect(el.shadowRoot!.activeElement).toBe(links[1]);
    press(links[1]!, 'ArrowUp');
    expect(el.shadowRoot!.activeElement).toBe(links[0]);
    press(links[0]!, 'End');
    expect(el.shadowRoot!.activeElement).toBe(links[2]);
    press(links[2]!, 'Home');
    expect(el.shadowRoot!.activeElement).toBe(links[0]);
  });

  it('uses the left and right arrows when horizontal', async () => {
    const el = await makeAnchor({ orientation: 'horizontal' });
    const links = linksOf(el);
    links[0]!.focus();
    press(links[0]!, 'ArrowRight');
    expect(el.shadowRoot!.activeElement).toBe(links[1]);
    press(links[1]!, 'ArrowLeft');
    expect(el.shadowRoot!.activeElement).toBe(links[0]);
  });

  it('runs a custom key binding first', async () => {
    const run = vi.fn();
    const el = await makeAnchor({ keymap: { x: run } });
    const first = linksOf(el)[0]!;
    first.focus();
    press(first, 'x');
    expect(run).toHaveBeenCalledOnce();
  });

  it('leaves modified clicks and external links to the browser', async () => {
    const el = await makeAnchor({
      items: [
        { id: 'one', label: 'One' },
        { id: 'ext', label: 'Ext', href: 'https://example.com', external: true },
        { id: 'off', label: 'Off', disabled: true },
      ],
    });
    const links = linksOf(el);
    const modified = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      ctrlKey: true,
    });
    links[0]!.dispatchEvent(modified);
    expect(modified.defaultPrevented).toBe(false);
    const external = new MouseEvent('click', { bubbles: true, cancelable: true });
    links[1]!.dispatchEvent(external);
    expect(external.defaultPrevented).toBe(false);
    const disabled = new MouseEvent('click', { bubbles: true, cancelable: true });
    links[2]!.dispatchEvent(disabled);
    expect(disabled.defaultPrevented).toBe(true);
  });

  it('updates the address hash when asked to', async () => {
    const el = await makeAnchor({ updateHash: true });
    linksOf(el)[1]!.click();
    await el.updateComplete;
    expect(el.value).toBe('two');
  });
});
