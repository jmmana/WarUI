// @vitest-environment happy-dom
/** Server markup taken over by the element, and use inside another shadow root. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarSpreadsheet, WarWorkbook } from './war-spreadsheet.js';

// Hydrate support must be in place before anything evaluates lit-element.
await import('@lit-labs/ssr-client/lit-element-hydrate-support.js');
const { mountServerShadow } =
  await import('../../test-support/hydration-test.js');
const { LitElement } = await import('lit');
const prototype = LitElement.prototype as unknown as Record<string, unknown>;
const hydratingRoot = prototype['createRenderRoot'];
const { renderToString } = await import('../../test-support/ssr-test.js');
// The server renderer replaces this hook; the client side of the test needs it back.
prototype['createRenderRoot'] = hydratingRoot;
const { provideFeatures } = await import('../../base/features.js');
const interaction = await import('./features/interaction.js');
const spreadsheet = await import('./war-spreadsheet.js');

afterEach(() => {
  document.body.replaceChildren();
});

const value: WarWorkbook = {
  sheets: [{ name: 'S', cells: { A1: 4, B1: '=A1*2' } }],
};

const press = (target: Element, key: string) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );

const render = () =>
  renderToString({ tag: 'war-spreadsheet', properties: { value } });
// The plain server entry first, then what `full` draws.
const plain = await render();
provideFeatures(spreadsheet.WarSpreadsheet, { interaction });
const full = await render();

describe('war-spreadsheet hydration', () => {
  it.each([
    ['plain', plain],
    ['full', full],
  ])('takes over the nodes of the %s server markup', async (_name, markup) => {
    const element = mountServerShadow(
      markup,
      'war-spreadsheet',
    ) as WarSpreadsheet;
    const grid = element.shadowRoot!.querySelector('[role=grid]')!;
    element.value = value;
    await element.updateComplete;
    await vi.waitFor(() =>
      expect(
        element.shadowRoot!.querySelector('[role=toolbar]'),
      ).not.toBeNull(),
    );
    expect(element.shadowRoot!.querySelector('[role=grid]')).toBe(grid);
    expect(element.shadowRoot!.querySelectorAll('[role=grid]')).toHaveLength(1);
    await vi.waitFor(() =>
      expect(element.shadowRoot!.querySelector('#c-0-1')!.textContent).toBe(
        '8',
      ),
    );
  });
});

describe('war-spreadsheet inside another shadow root', () => {
  it('draws, moves, edits and reports events to the outside', async () => {
    const outer = document.body.appendChild(document.createElement('div'));
    const root = outer.attachShadow({ mode: 'open' });
    const element = document.createElement('war-spreadsheet');
    element.value = value;
    root.append(element);
    await element.updateComplete;
    const changes = vi.fn();
    document.body.addEventListener('war-change', changes);
    const inner = element.shadowRoot!;
    const grid = inner.querySelector<HTMLElement>('[role=grid]')!;
    grid.focus();
    expect(inner.activeElement).toBe(grid);
    press(grid, 'ArrowDown');
    await element.updateComplete;
    expect(grid.getAttribute('aria-activedescendant')).toBe('c-1-0');
    press(grid, '9');
    await element.updateComplete;
    const editor = inner.querySelector<HTMLTextAreaElement>('.editor')!;
    expect(inner.activeElement).toBe(editor);
    press(editor, 'Enter');
    await element.updateComplete;
    expect(element.getCell('A2')?.value).toBe(9);
    expect(changes).toHaveBeenCalledOnce();
    document.body.removeEventListener('war-change', changes);
  });
});
