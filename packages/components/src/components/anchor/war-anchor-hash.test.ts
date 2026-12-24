/** The URL hash while the lazy `scroll` feature is still on its way. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarAnchor } from './war-anchor.js';

const gate = vi.hoisted(() => {
  let open!: () => void;
  const opened = new Promise<void>((done) => (open = done));
  return { opened, open };
});

vi.mock('./features/scroll.js', async (importOriginal) => {
  await gate.opened;
  // The feature runtime also reads the exports this module does not have.
  return {
    ...(await importOriginal<object>()),
    styles: undefined,
    render: undefined,
    createController: undefined,
  };
});

const settle = () => new Promise((done) => setTimeout(done, 50));

async function mount(hash: string, ids: string[]) {
  history.replaceState(null, '', hash);
  document.body.innerHTML = '<h2 id="a">A</h2><h2 id="b">B</h2>';
  const el = new WarAnchor();
  el.items = ids.map((id) => ({ id, label: id }));
  el.waitForTarget = 10_000;
  const ready: (string | undefined)[] = [];
  el.addEventListener('war-ready', () => ready.push(el.value));
  document.body.prepend(el);
  await settle();
  return { el, ready };
}

/** Whether something still waits for sections to appear. */
function watchWaiting() {
  const open = new Set<MutationObserver>();
  /* eslint-disable @typescript-eslint/unbound-method -- always called with `this` */
  const { observe, disconnect } = MutationObserver.prototype;
  /* eslint-enable @typescript-eslint/unbound-method */
  vi.spyOn(MutationObserver.prototype, 'observe').mockImplementation(function (
    this: MutationObserver,
    target,
    options,
  ) {
    if (target === document.body && options?.subtree) open.add(this);
    observe.call(this, target, options);
  });
  vi.spyOn(MutationObserver.prototype, 'disconnect').mockImplementation(
    function (this: MutationObserver) {
      open.delete(this);
      disconnect.call(this);
    },
  );
  return open;
}

afterEach(() => {
  document.body.replaceChildren();
  history.replaceState(null, '', ' ');
  vi.restoreAllMocks();
});

describe('before the scroll feature has arrived', () => {
  // First in the file: the only ones with the module still on its way.
  it('keeps a click made after the page opened on another section', async () => {
    const waiting = watchWaiting();
    const gone = await mount('#later', ['later']);
    gone.el.remove();
    const { el, ready } = await mount('#a', ['a', 'b']);
    expect(ready).toEqual(['a']);
    el.shadowRoot!.querySelectorAll('a')[1]!.click();
    expect(el.value).toBe('b');
    const before = waiting.size;
    gate.open();
    await settle();
    expect(el.value).toBe('b');
    // Nothing waits for the element that was removed.
    expect(waiting.size).toBe(before);
  });
});

describe('a hash whose section is not there yet', () => {
  it('goes to it when it appears', async () => {
    const { el } = await mount('#later', ['a', 'later']);
    document.body.insertAdjacentHTML('beforeend', '<h2 id="later">L</h2>');
    await settle();
    expect(el.value).toBe('later');
  });

  it('gives way to a section asked for meanwhile', async () => {
    const { el } = await mount('#later', ['a', 'later']);
    await el.goTo('a');
    document.body.insertAdjacentHTML('beforeend', '<h2 id="later">L</h2>');
    await settle();
    expect(el.value).toBe('a');
  });
});
