import { afterEach, describe, expect, it } from 'vitest';
import './war-mega-menu.js';
import {
  createSettleDelay,
  createMegaMenu,
  getRoot,
  getBar,
  emitKeydown,
} from './__fixtures__/mega-menu-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('war-mega-menu keyboard', () => {
  it('moves along the bar with arrows, Home and End', async () => {
    const menu = await createMegaMenu();
    const buttons = getBar(menu);
    buttons[0]!.focus();
    emitKeydown(buttons[0]!, 'ArrowRight');
    expect(getRoot(menu).activeElement).toBe(buttons[1]);
    emitKeydown(buttons[1]!, 'ArrowLeft');
    expect(getRoot(menu).activeElement).toBe(buttons[0]);
    emitKeydown(buttons[0]!, 'ArrowLeft');
    expect(getRoot(menu).activeElement).toBe(buttons[2]);
    emitKeydown(buttons[2]!, 'Home');
    expect(getRoot(menu).activeElement).toBe(buttons[0]);
    emitKeydown(buttons[0]!, 'End');
    expect(getRoot(menu).activeElement).toBe(buttons[2]);
  });

  it('uses up and down arrows in a vertical bar', async () => {
    const menu = await createMegaMenu({ orientation: 'vertical' });
    const buttons = getBar(menu);
    buttons[0]!.focus();
    emitKeydown(buttons[0]!, 'ArrowDown');
    expect(getRoot(menu).activeElement).toBe(buttons[1]);
  });

  it('opens the panel with ArrowDown and focuses its first link', async () => {
    const menu = await createMegaMenu();
    const trigger = getBar(menu)[1]!;
    trigger.focus();
    emitKeydown(trigger, 'ArrowDown');
    await menu.updateComplete; // also waits for the panel to download
    await createSettleDelay();
    expect(menu.value).toBe('products');
    expect(getRoot(menu).activeElement?.textContent).toContain('Servers');
  });

  it('moves between panel links and closes with Escape', async () => {
    const menu = await createMegaMenu();
    const trigger = getBar(menu)[1]!;
    trigger.focus();
    emitKeydown(trigger, 'ArrowDown');
    await createSettleDelay();
    const links = Array.from(
      getRoot(menu).querySelectorAll<HTMLElement>('.panel .link'),
    );
    emitKeydown(links[0]!, 'ArrowDown');
    expect(getRoot(menu).activeElement).toBe(links[1]);
    emitKeydown(links[1]!, 'ArrowUp');
    expect(getRoot(menu).activeElement).toBe(links[0]);
    emitKeydown(links[0]!, 'End');
    expect(getRoot(menu).activeElement).toBe(links.at(-1));
    emitKeydown(links.at(-1)!, 'Home');
    expect(getRoot(menu).activeElement).toBe(links[0]);
    emitKeydown(links[0]!, 'Escape');
    await menu.updateComplete;
    expect(menu.value).toBe('');
  });

  it('jumps to a link by type-ahead in the panel', async () => {
    const menu = await createMegaMenu();
    const trigger = getBar(menu)[1]!;
    trigger.focus();
    emitKeydown(trigger, 'ArrowDown');
    await createSettleDelay();
    const links = Array.from(
      getRoot(menu).querySelectorAll<HTMLElement>('.panel .link'),
    );
    emitKeydown(links[0]!, 'd');
    expect(getRoot(menu).activeElement).toBe(links[2]);
  });

  it('jumps to a bar item by type-ahead', async () => {
    const menu = await createMegaMenu();
    const buttons = getBar(menu);
    buttons[0]!.focus();
    emitKeydown(buttons[0]!, 'c');
    expect(getRoot(menu).activeElement).toBe(buttons[2]);
  });

  it('ignores keys typed in the search input', async () => {
    const menu = await createMegaMenu({ searchable: true });
    const input = getRoot(menu).querySelector<HTMLInputElement>('input')!;
    const event = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    input.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });
});
