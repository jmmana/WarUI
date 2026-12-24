/** A click held for code that fails to load, or never arrives. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WAIT_MS } from './button-early-repeat.js';
import type { WarButton } from './war-button.js';
import './war-button.js';

const gate = vi.hoisted(() => {
  let open!: () => void;
  const opened = new Promise<void>((done) => (open = done));
  return { opened, open };
});

vi.mock('./features/type.js', async () => {
  await gate.opened;
  throw new Error('the chunk failed');
});

vi.mock('./features/href.js', () => new Promise(() => {}));

const settle = () => new Promise((done) => setTimeout(done, 50));

async function mount(markup: string) {
  document.body.innerHTML = markup;
  const sent: [string | null, string][] = [];
  document.querySelector('form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const { submitter } = event;
    const { name, value } = submitter as HTMLButtonElement;
    sent.push([name, value]);
  });
  const button = document.querySelector<WarButton>('war-button')!;
  await settle();
  const press = () =>
    button.shadowRoot!.querySelector<HTMLElement>('[part=base]')!.click();
  return { sent, button, press };
}

afterEach(() => {
  document.body.innerHTML = '';
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('when the code does not come', () => {
  it('submits as a native button would, then and afterwards', async () => {
    const { sent, button, press } = await mount(
      '<form><war-button type="submit" name="op" value="save">Save</war-button></form>',
    );
    const clicks = vi.fn();
    button.addEventListener('click', clicks);
    press();
    expect(sent).toEqual([]);
    gate.open();
    await settle();
    expect(sent).toEqual([['op', 'save']]);
    expect(clicks).toHaveBeenCalledTimes(1);
    press();
    await settle();
    expect(sent).toHaveLength(2);
  });

  it('follows a link after waiting long enough', async () => {
    const { press } = await mount(
      '<war-button href="#far" target="_self">Go</war-button>',
    );
    const followed: (string | null)[] = [];
    document.addEventListener('click', (event) => {
      const link = event.composedPath()[0] as Element;
      if (link.localName !== 'a') return;
      event.preventDefault();
      followed.push(link.getAttribute('href'));
    });
    vi.useFakeTimers();
    press();
    await vi.advanceTimersByTimeAsync(WAIT_MS - 1);
    expect(followed).toEqual([]);
    await vi.advanceTimersByTimeAsync(1);
    expect(followed).toEqual(['#far']);
  });
});
