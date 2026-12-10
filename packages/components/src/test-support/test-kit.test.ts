import { afterEach, describe, expect, it } from 'vitest';
import { html, LitElement } from 'lit';
import {
  defineTestKit,
  mountElement,
  part,
  parts,
  recordEvents,
  settle,
} from './test-kit.js';

class KitDemo extends LitElement {
  static override properties = { count: { type: Number } };
  declare count: number;
  constructor() {
    super();
    this.count = 0;
  }
  override render() {
    return html`<button class="inc" @click=${() => this.bump()}>+</button
      ><span class="n">${this.count}</span><span class="n">x</span>`;
  }
  bump() {
    this.count++;
    this.dispatchEvent(new CustomEvent('bumped', { detail: this.count }));
  }
}
customElements.define('kit-demo', KitDemo);

const demoKit = defineTestKit<
  KitDemo,
  {
    click: (el: KitDemo) => void;
    set: (el: KitDemo, n: number) => void;
  }
>({
  click: (el) => part<HTMLButtonElement>(el, '.inc').click(),
  set: (el, n) => {
    el.count = n;
  },
});

const cleanup: Array<() => void> = [];
afterEach(() => cleanup.splice(0).forEach((fn) => fn()));

describe('test-kit helpers', () => {
  it('mounts with attributes and properties, then settles', async () => {
    const m = await mountElement<KitDemo>('kit-demo', { count: 3 });
    cleanup.push(() => m.dispose());
    expect(part(m.element, '.n').textContent).toBe('3');
  });

  it('dispose removes the element', async () => {
    const m = await mountElement<KitDemo>('kit-demo');
    m.dispose();
    expect(document.body.contains(m.element)).toBe(false);
  });

  it('part throws a readable error and parts returns all matches', async () => {
    const m = await mountElement<KitDemo>('kit-demo');
    cleanup.push(() => m.dispose());
    expect(() => part(m.element, '.missing')).toThrow(/no \.missing/);
    expect(parts(m.element, '.n')).toHaveLength(2);
  });

  it('records events and stops recording', async () => {
    const m = await mountElement<KitDemo>('kit-demo');
    cleanup.push(() => m.dispose());
    const rec = recordEvents(m.element, ['bumped']);
    m.element.bump();
    rec.stop();
    m.element.bump();
    expect(rec.events).toEqual([{ type: 'bumped', detail: 1 }]);
  });

  it('settle resolves with the element after an update', async () => {
    const m = await mountElement<KitDemo>('kit-demo');
    cleanup.push(() => m.dispose());
    m.element.count = 9;
    expect(await settle(m.element)).toBe(m.element);
    expect(part(m.element, '.n').textContent).toBe('9');
  });

  it('defineTestKit actions await the update before resolving', async () => {
    const m = await mountElement<KitDemo>('kit-demo');
    cleanup.push(() => m.dispose());
    await demoKit.click(m.element);
    await demoKit.set(m.element, 10);
    expect(part(m.element, '.n').textContent).toBe('10');
  });
});
