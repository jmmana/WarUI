import {
  act,
  createElement as h,
  createRef,
  StrictMode,
  useState,
} from 'react';
import { createRequire } from 'node:module';
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import { WarButton } from './generated/WarButton.js';
import { WarComboBox } from './generated/WarComboBox.js';
import { WarDrawer } from './generated/WarDrawer.js';
import { WarScatterChart } from './generated/WarScatterChart.js';

// react-dom is only a dependency of the sample app; it shares this react instance.
const sampleRequire = createRequire(
  new URL('../../../apps/samples/package.json', import.meta.url).pathname,
);
type Root = { render(node: unknown): void; unmount(): void };
const { createRoot, hydrateRoot } = sampleRequire('react-dom/client') as {
  createRoot: (container: Element) => Root;
  hydrateRoot: (container: Element, node: unknown, options: object) => Root;
};
const { renderToString } = sampleRequire('react-dom/server') as {
  renderToString: (node: unknown) => string;
};

type Host = HTMLElement & {
  updateComplete: Promise<unknown>;
  value: string;
  values: unknown[];
  open: boolean;
  data: unknown[];
};
let root: Root | undefined;

beforeAll(async () => {
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
  for (const source of [
    '../../components/src/components/button/war-button.js',
    '../../components/src/components/combo-box/full.js',
    '../../components/src/components/drawer/war-drawer.js',
    '../../components/src/components/scatter-chart/war-scatter-chart.js',
  ])
    await import(/* @vite-ignore */ source);
});

afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const settle = () =>
  act(() => new Promise<void>((done) => setTimeout(done, 30)));

/** Renders a node in StrictMode and waits for the elements to update. */
async function render(node: unknown): Promise<void> {
  root ??= createRoot(document.body.appendChild(document.createElement('div')));
  act(() => root!.render(h(StrictMode, null, node as never)));
  await settle();
}

/** Types into a combo box and accepts the highlighted or typed option. */
async function choose(host: Host, text: string): Promise<void> {
  const input = host.shadowRoot!.querySelector('input')!;
  input.focus();
  input.value = text;
  input.dispatchEvent(
    new InputEvent('input', { bubbles: true, composed: true }),
  );
  await settle();
  for (const key of ['ArrowDown', 'Enter']) {
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
    );
    await settle();
  }
}

const options = ['Lisbon', 'Oslo', 'Paris'];

test('COMB-A13-F02 controlled: a change the parent refuses is undone', async () => {
  const errors = vi.spyOn(console, 'error');
  const ref = createRef<HTMLElement>();
  const onChange = vi.fn();
  await render(
    h(WarComboBox, { ref, value: 'Lisbon', options, label: 'City', onChange }),
  );
  const host = ref.current as Host;
  await choose(host, 'Osl');
  expect(onChange).toHaveBeenCalledTimes(1);
  expect(host.value).toBe('Lisbon');
  expect(host.shadowRoot!.querySelector('input')!.value).toBe('Lisbon');
  expect(errors).not.toHaveBeenCalled();
});

test('COMB-A13-F02 controlled tags: refused and accepted changes follow `values`', async () => {
  const ref = createRef<HTMLElement>();
  const onChange = vi.fn();
  function Tags({ accept }: { accept: boolean }) {
    const [values, setValues] = useState(['Lisbon']);
    return h(WarComboBox, {
      ref,
      values,
      options,
      multiple: true,
      creatable: true,
      label: 'Tags',
      onChange: (event) => {
        const next = (event.detail as { value: string[] }).value;
        onChange(next);
        if (accept) setValues(next);
      },
    });
  }
  const chips = () =>
    Array.from(
      (ref.current as Host).shadowRoot!.querySelectorAll('[part="chip"]'),
      (chip) => chip.getAttribute('title'),
    );
  await render(h(Tags, { accept: false }));
  await choose(ref.current as Host, 'first');
  expect(onChange).toHaveBeenCalledWith(['Lisbon', 'first']);
  expect((ref.current as Host).values).toEqual(['Lisbon']);
  expect(chips()).toEqual(['Lisbon']);
  await render(h(Tags, { accept: true }));
  await choose(ref.current as Host, 'second');
  expect((ref.current as Host).values).toEqual(['Lisbon', 'second']);
  expect(chips()).toEqual(['Lisbon', 'second']);
});

test('COMB-A13-F02 uncontrolled: the default is applied once', async () => {
  const single = createRef<HTMLElement>();
  const many = createRef<HTMLElement>();
  const view = () => [
    h(WarComboBox, {
      key: 'a',
      ref: single,
      defaultValue: 'Lisbon',
      options,
      label: 'City',
    }),
    h(WarComboBox, {
      key: 'b',
      ref: many,
      defaultValues: ['Oslo'],
      options,
      multiple: true,
      creatable: true,
      label: 'Tags',
    }),
  ];
  await render(view());
  await choose(single.current as Host, 'Par');
  await choose(many.current as Host, 'other');
  await render(view());
  expect((single.current as Host).value).toBe('Paris');
  expect((many.current as Host).values).toEqual(['Oslo', 'other']);
});

/** Clicks the close button inside a drawer. */
async function close(host: Host): Promise<void> {
  host
    .shadowRoot!.querySelector<HTMLElement>('[part~="close-button"]')!
    .click();
  await settle();
}

test('DRAW-A13-F02 uncontrolled: defaultOpen does not reopen; slots and events', async () => {
  const ref = createRef<HTMLElement>();
  const onOpenChange = vi.fn();
  const view = () =>
    h(
      WarDrawer,
      {
        ref,
        defaultOpen: true,
        placement: 'left',
        heading: 'Menu',
        headerContent: 'Top',
        footerContent: h('button', null, 'Sign out'),
        onOpenChange,
      },
      'Body',
    );
  await render(view());
  const host = ref.current as Host;
  expect(host.open).toBe(true);
  expect(host.querySelector('[slot="header"]')!.textContent).toBe('Top');
  expect(host.querySelector('[slot="footer"] button')!.textContent).toBe(
    'Sign out',
  );
  await close(host);
  await render(view());
  expect(host.open).toBe(false);
  // StrictMode mounts effects twice; the listener must still be attached once.
  expect(onOpenChange).toHaveBeenCalledTimes(1);
});

test('DRAW-A13-F02 controlled: only `open` moves the drawer', async () => {
  const ref = createRef<HTMLElement>();
  const onOpenChange = vi.fn();
  await render(
    h(WarDrawer, {
      ref,
      open: true,
      controlled: true,
      heading: 'Menu',
      onOpenChange,
    }),
  );
  await close(ref.current as Host);
  expect(onOpenChange).toHaveBeenCalledTimes(1);
  expect((ref.current as Host).open).toBe(true);
});

test('BUTT-A12-F02 the accessible name reaches the inner button', async () => {
  const ref = createRef<HTMLElement>();
  await render(h(WarButton, { ref, 'aria-label': 'Close panel', icon: 'x' }));
  // `updateComplete` resolves once the lazy feature chunks have loaded and
  // rendered, however long that takes; the inner button is read after that,
  // because a late render may replace it.
  await (ref.current as HTMLElement & { updateComplete: Promise<unknown> })
    .updateComplete;
  const inner = ref.current!.shadowRoot!.querySelector('button')!;
  expect(inner.getAttribute('aria-label')).toBe('Close panel');
});

test('server markup hydrates without warnings and then receives the props', async () => {
  const errors = vi.spyOn(console, 'error');
  const recovered = vi.fn();
  const ref = createRef<HTMLElement>();
  const tree = h(
    StrictMode,
    null,
    h(WarButton, { variant: 'tonal' }, 'Save'),
    h(WarComboBox, { value: 'Oslo', options, label: 'City' }),
    h(WarDrawer, { headerContent: 'Top' }, 'Body'),
    h(WarScatterChart, { ref, data: [[1, 2]], label: 'Cost' }),
  );
  const container = document.body.appendChild(document.createElement('div'));
  container.innerHTML = renderToString(tree);
  act(() => {
    root = hydrateRoot(container, tree, { onRecoverableError: recovered });
  });
  await settle();
  expect((ref.current as Host).data).toEqual([[1, 2]]);
  expect(container.querySelector<Host>('war-combo-box')!.value).toBe('Oslo');
  expect(recovered).not.toHaveBeenCalled();
  expect(errors).not.toHaveBeenCalled();
});
