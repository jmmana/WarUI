import { afterEach, describe, expect, it } from 'vitest';
import type { WarAccordionItem } from './war-accordion-item.js';
import './war-accordion.js';
import type { WarAccordion } from './war-accordion.js';

async function mount(attributes = '', count = 3): Promise<WarAccordion> {
  const items = Array.from(
    { length: count },
    (_, i) =>
      `<war-accordion-item value="v${i}" header="H${i}"><p slot="panel">P${i}</p></war-accordion-item>`,
  ).join('');
  document.body.innerHTML = `<war-accordion-list ${attributes}>${items}</war-accordion-list>`;
  const element = document.querySelector(
    'war-accordion-list',
  ) as unknown as WarAccordion;
  await settle(element);
  return element;
}

async function settle(element: WarAccordion): Promise<void> {
  await element.updateComplete;
  for (const item of element.getItems()) await item.updateComplete;
}

const trigger = (element: WarAccordion, index: number) =>
  element.getItems()[index]!.shadowRoot!.querySelector('button')!;

describe('war-accordion-list', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('links header and panel and keeps one item open', async () => {
    const element = await mount();
    trigger(element, 0).click();
    trigger(element, 1).click();
    await settle(element);
    expect(element.getExpanded()).toEqual(['v1']);
    const button = trigger(element, 1);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    const panel = element
      .getItems()[1]!
      .shadowRoot!.getElementById(button.getAttribute('aria-controls')!)!;
    expect(panel.getAttribute('aria-labelledby')).toBe(button.id);
  });

  it('honours multiple mode, the limit and cancelation', async () => {
    const element = await mount('expand-mode="multiple" max-expanded="2"');
    element.open('v0');
    element.open('v1');
    element.open('v2');
    expect(element.getExpanded()).toEqual(['v1', 'v2']);
    element.addEventListener('war-before-collapse', (e) => e.preventDefault());
    expect(element.close('v1').status).toBe('blocked');
    expect(element.open('nope').status).toBe('not-found');
  });

  it('keeps one item open when not collapsible', async () => {
    const element = await mount('collapsible="false"');
    expect(element.getExpanded()).toEqual(['v0']);
    expect(element.close('v0').status).toBe('blocked');
  });

  it('does not change controlled state on a click', async () => {
    const element = await mount();
    element.expanded = ['v2'];
    await settle(element);
    let requested: string[] = [];
    element.addEventListener('war-expanded-change', (event) => {
      requested = (event as CustomEvent<{ values: string[] }>).detail.values;
    });
    trigger(element, 0).click();
    expect(requested).toEqual(['v0']);
    expect(element.getExpanded()).toEqual(['v2']);
  });

  it('renders data as text and shows the empty state', async () => {
    const element = await mount('', 0);
    expect(element.shadowRoot!.textContent).toContain('No items');
    element.headerField = 'question';
    element.items = [{ question: '<b>Q</b>', content: 'A' }, null];
    await settle(element);
    await settle(element);
    expect(element.getItems()).toHaveLength(1);
    expect(element.getItems()[0]!.shadowRoot!.textContent).toContain(
      '<b>Q</b>',
    );
  });
});

describe('war-accordion keyboard and read-only', () => {
  it('moves between headers with arrows and ignores read-only toggles', async () => {
    const list = document.createElement('war-accordion-list');
    list.innerHTML =
      '<war-accordion-item value="a" header="A"></war-accordion-item><war-accordion-item value="b" header="B" readonly></war-accordion-item>';
    document.body.append(list);
    const [a, b] = [
      ...list.querySelectorAll<WarAccordionItem>('war-accordion-item'),
    ];
    await b!.updateComplete;
    const first = a!.shadowRoot!.querySelector('button')!;
    const second = b!.shadowRoot!.querySelector('button')!;
    first.focus();
    first.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        bubbles: true,
        composed: true,
      }),
    );
    expect(b!.shadowRoot!.activeElement).toBe(second);
    second.click();
    expect(b!.expanded).toBe(false);
    list.remove();
  });
});

describe('war-accordion state, guard and loading', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    sessionStorage.clear();
  });

  it('reports state, bulk results and errors', async () => {
    const element = await mount('expand-mode="multiple"');
    const errors: string[] = [];
    element.on('error', (e) =>
      errors.push((e.detail as { code: string }).code),
    );
    element.addEventListener('war-before-expand', (e) => {
      if ((e as CustomEvent<{ value: string }>).detail.value === 'v1')
        e.preventDefault();
    });
    const result = element.expandAll();
    expect(result).toEqual({ changed: ['v0', 'v2'], blocked: ['v1'] });
    expect(element.getState().expanded).toEqual(['v0', 'v2']);
    expect(element.open('zzz').code).toBe('item-not-found');
    expect(errors).toEqual(['item-not-found']);
    element.setState(['v1'], { silent: true });
    expect(element.getExpanded()).toEqual(['v1']);
    expect(element.toJSON().items).toHaveLength(3);
  });

  it('waits for an asynchronous guard', async () => {
    const element = await mount();
    let allow!: (value: boolean) => void;
    element.guard = () => new Promise<boolean>((resolve) => (allow = resolve));
    expect(element.open('v1').status).toBe('pending');
    expect(element.getItems()[1]!.pending).toBe(true);
    allow(true);
    await Promise.resolve();
    await Promise.resolve();
    expect(element.getExpanded()).toEqual(['v1']);
  });

  it('persists and restores open values, and moves items', async () => {
    const element = await mount('persist-key="k" persist-storage="session"');
    element.open('v2');
    expect(sessionStorage.getItem('k')).toBe('["v2"]');
    expect(element.move('v2', 0).status).toBe('unchanged');
    expect(element.getItems().map((item) => item.value)).toEqual([
      'v2',
      'v0',
      'v1',
    ]);
    document.body.innerHTML = '';
    const again = await mount('persist-key="k" persist-storage="session"');
    await new Promise((resolve) => setTimeout(resolve));
    expect(again.getExpanded()).toEqual(['v2']);
  });

  it('loads lazily, retries and sanitizes', async () => {
    const element = await mount('', 1);
    const item = element.getItems()[0]!;
    let calls = 0;
    item.loader = () =>
      ++calls === 1
        ? Promise.reject(new Error('x'))
        : Promise.resolve('Loaded');
    item.mount = 'unmount';
    element.open('v0');
    await settle(element);
    await new Promise((resolve) => setTimeout(resolve));
    await item.updateComplete;
    expect(item.shadowRoot!.querySelector('[role="alert"]')).not.toBeNull();
    item.retry();
    await new Promise((resolve) => setTimeout(resolve));
    await item.updateComplete;
    expect(item.shadowRoot!.textContent).toContain('Loaded');
    item.loader = undefined;
    item.loadState = 'idle';
    item.contentHtml = '<p onclick="x()">ok</p><script>bad()</script>';
    await item.updateComplete;
    const panel = item.shadowRoot!.querySelector('.panel')!;
    expect(panel.querySelector('script')).toBeNull();
    expect(panel.querySelector('p')!.hasAttribute('onclick')).toBe(false);
  });
});
