import { createElement, createRef, act, StrictMode } from 'react';
import { createRequire } from 'node:module';
import { afterEach, beforeAll, expect, test } from 'vitest';
import { WarCard } from './generated/WarCard.js';
import { WarCardGroup } from './generated/WarCardGroup.js';

// react-dom is only a dependency of the sample app; it shares this react instance.
const sampleRequire = createRequire(
  new URL('../../../apps/samples/package.json', import.meta.url).pathname,
);
interface Root {
  render: (node: unknown) => void;
  unmount: () => void;
}
const { createRoot } = sampleRequire('react-dom/client') as {
  createRoot: (container: Element) => Root;
};

class NativeCard extends HTMLElement {
  expanded = false;
  collapsible = false;
  heading = '';
  validationErrors: string[] = [];
  expand(): void {
    this.expanded = true;
    this.dispatchEvent(
      new CustomEvent('war-expand-change', {
        detail: { expanded: true },
        bubbles: true,
        composed: true,
      }),
    );
  }
  collapse(): void {
    this.expanded = false;
  }
}
class NativeGroup extends HTMLElement {
  columns = 1;
  columnBreakpoints: unknown[] = [];
}

beforeAll(() => {
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
  if (!customElements.get('war-card'))
    customElements.define('war-card', NativeCard);
  if (!customElements.get('war-card-group'))
    customElements.define('war-card-group', NativeGroup);
});

let root: Root | undefined;
let container: HTMLElement;
afterEach(() => {
  if (root) act(() => root?.unmount());
  root = undefined;
  container.remove();
});

function mount(node: unknown): void {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  act(() => root?.render(node));
}

test('CARD-A10-F01: props become element properties and the ref is the element with its imperative methods', () => {
  const ref = createRef<HTMLElement>();
  mount(
    createElement(WarCard, {
      ref,
      heading: 'FAQ',
      collapsible: true,
      expanded: true,
      validationErrors: ['Required'],
    }),
  );
  const element = container.querySelector('war-card') as NativeCard;
  expect(ref.current).toBe(element);
  expect(element.heading).toBe('FAQ');
  expect(element.collapsible).toBe(true);
  expect(element.expanded).toBe(true);
  expect(element.validationErrors).toEqual(['Required']);
  (ref.current as NativeCard).collapse();
  expect(element.expanded).toBe(false);
});

test('CARD-A10-F01: children and slot attributes reach the light DOM untouched', () => {
  mount(
    createElement(
      WarCard,
      { heading: 'Slots' },
      createElement('p', { slot: 'body' }, 'Body'),
      createElement('button', { slot: 'actions' }, 'Go'),
    ),
  );
  const element = container.querySelector('war-card')!;
  expect(element.querySelector('[slot="body"]')!.textContent).toBe('Body');
  expect(element.querySelector('[slot="actions"]')!.tagName).toBe('BUTTON');
  expect(element.hasAttribute('aria-hidden')).toBe(false);
  expect(element.hasAttribute('tabindex')).toBe(false);
});

test('CARD-A10-F01: a controlled expanded prop follows state through onExpandChange, also under StrictMode', () => {
  const seen: boolean[] = [];
  function App() {
    return createElement(
      StrictMode,
      null,
      createElement(WarCard, {
        collapsible: true,
        expanded: seen.at(-1) ?? false,
        onExpandChange: (event) => seen.push(event.detail.expanded),
      }),
    );
  }
  mount(createElement(App));
  const element = container.querySelector('war-card') as NativeCard;
  act(() => element.expand());
  // StrictMode mounts twice; the listener must still fire once per event.
  expect(seen).toEqual([true]);
  expect(container.querySelectorAll('war-card')).toHaveLength(1);
});

test('CARD-A10-F09: an undefined expanded prop is left alone (uncontrolled) and defaultExpanded is passed through', () => {
  mount(createElement(WarCard, { collapsible: true, defaultExpanded: true }));
  const element = container.querySelector('war-card') as NativeCard & {
    defaultExpanded?: boolean;
  };
  expect(element.defaultExpanded).toBe(true);
  expect(element.expanded).toBe(false);
  act(() => element.collapse());
  expect(element.expanded).toBe(false);
});

test('CARD-A10-F08: wrapper event props use the same detail types as the element map', () => {
  type Props = Parameters<typeof WarCard>[0];
  const onDrop: Props['onDrop'] = (event) => {
    const from: number = event.detail.from;
    const source: 'pointer' | 'keyboard' = event.detail.source;
    expect([from, source]).toHaveLength(2);
  };
  const onFilter: NonNullable<
    Parameters<typeof WarCardGroup>[0]['onGroupFilter']
  > = (event) => {
    const visible: number = event.detail.visible;
    expect(typeof visible).toBe('number');
  };
  expect(typeof onDrop).toBe('function');
  expect(typeof onFilter).toBe('function');
});

test('CARD-A10-F10: group props columns and columnBreakpoints are set as properties', () => {
  mount(
    createElement(WarCardGroup, {
      columns: 3,
      columnBreakpoints: [{ minWidth: 600, columns: 2 }],
    }),
  );
  const group = container.querySelector('war-card-group') as NativeGroup;
  expect(group.columns).toBe(3);
  expect(group.columnBreakpoints).toEqual([{ minWidth: 600, columns: 2 }]);
});

test('CARD-A10-F11: a host listener on the React wrapper receives the composed event from the element', () => {
  const seen: unknown[] = [];
  mount(
    createElement(WarCard, {
      onExpandChange: (event) => seen.push(event.detail),
    }),
  );
  const element = container.querySelector('war-card') as NativeCard;
  element.dispatchEvent(
    new CustomEvent('war-expand-change', {
      detail: { expanded: true },
      bubbles: true,
      composed: true,
    }),
  );
  expect(seen).toEqual([{ expanded: true }]);
});
