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
