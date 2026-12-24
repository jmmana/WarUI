import { afterEach, describe, expect, it } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';
import { createDataViewCommands, type DataViewCypress, type DataViewCypressChain } from './data-view-cypress.js';

/** A stand-in for `cy` that runs the commands in the page. It is not Cypress: it does not retry. */
interface StandInCypress extends DataViewCypress {
  /** Runs one command and resolves with the text of what it yields. */
  run(name: string, ...parameters: unknown[]): Promise<string>;
}

type Step = (subject: Element | ShadowRoot | undefined) => unknown;

/** Returns a stand-in that looks elements up in `page`. */
function createStandInCypress(page: ParentNode): StandInCypress {
  const commands = new Map<string, (...parameters: unknown[]) => unknown>();
  let queue: Step[] = [];
  const getFound = (found: Element | null | undefined, selector: string): Element => {
    if (!found) throw new Error(`no element ${selector}`);
    return found;
  };
  const add = (step: Step): DataViewCypressChain => {
    queue.push(step);
    return chain;
  };
  const chain: DataViewCypressChain = {
    get: (selector) => add(() => getFound(page.querySelector(selector), selector)),
    shadow: () => add((subject) => (subject as Element).shadowRoot),
    find: (selector) => add((subject) => getFound(subject?.querySelector(selector), selector)),
    contains: (selector, text) =>
      add((subject) => getFound([...(subject?.querySelectorAll(selector) ?? [])].find((node) => node.textContent?.includes(text)), `${selector} ${text}`)),
    then: (run) =>
      add(async (subject) => {
        await run([subject as Element]);
        return subject;
      }),
    click: () => add((subject) => ((subject as HTMLElement).click(), subject)),
    clear: () => add((subject) => (((subject as HTMLInputElement).value = ''), subject)),
    type: (text) =>
      add((subject) => {
        (subject as HTMLInputElement).value = text;
        subject?.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
        return subject;
      }),
  };
  return {
    Cypress: { Commands: { add: (name, run) => void commands.set(name, run) } },
    cy: chain,
    async run(name, ...parameters) {
      queue = [];
      commands.get(name)!(...parameters);
      let subject: unknown;
      for (const step of queue) subject = await step(subject as Element);
      return (subject as Element | undefined)?.textContent ?? '';
    },
  };
}

function make(): WarDataView {
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, {
    keyField: 'id',
    fieldMap: { title: 'name' },
    searchable: true,
    selectionMode: 'checkbox',
    data: [
      { id: 1, name: 'Fig', price: 3 },
      { id: 2, name: 'Pear', price: 1 },
    ],
  });
  document.body.append(element);
  return element;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('data-view Cypress commands, against a stand-in for cy', () => {
  it('waits, sorts, filters, selects and queries', async () => {
    const element = make();
    const runner = createStandInCypress(document);
    createDataViewCommands(runner);
    expect(await runner.run('dataViewRow', 1)).toContain('Fig');
    await runner.run('dataViewSortBy', 'price', 'asc');
    expect(element.getSort()).toEqual([{ field: 'price', direction: 'asc' }]);
    await runner.run('dataViewSelectRows', [2]);
    expect(element.selectedKeys).toEqual([2]);
    await runner.run('dataViewFilter', 'fig');
    expect(element.searchText).toBe('fig');
    expect(await runner.run('dataViewRowByName', 'Fig')).toContain('Fig');
    await expect(runner.run('dataViewRow', 2)).rejects.toThrow('wdv-row-2');
  });
});
