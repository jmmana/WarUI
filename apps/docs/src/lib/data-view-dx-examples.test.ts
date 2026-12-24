import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';
import playground from '../examples/data-view/DATA-A14-F01.js';
import source from '../examples/data-view/DATA-A14-F02.js';
import promises from '../examples/data-view/DATA-A14-F21.js';
import cypress from '../examples/data-view/DATA-A14-F14.js';
import permalink from '../examples/data-view/DATA-A14-F05.js';
import testIds from '../examples/data-view/DATA-A14-F08.js';
import testMode from '../examples/data-view/DATA-A14-F11.js';
import harness from '../examples/data-view/DATA-A14-F12.js';
import pageObject from '../examples/data-view/DATA-A14-F13.js';

async function make(
  example: Example,
  values: Record<string, string | number | boolean> = {},
): Promise<HTMLElement> {
  const target = document.createElement('div');
  document.body.append(target);
  const defaults = Object.fromEntries(
    example.controls.map((control) => [control.name, control.default]),
  );
  await example.render(target, { ...defaults, ...values });
  return target;
}

const find = (target: HTMLElement, selector: string): HTMLElement | null =>
  target
    .querySelector('war-data-view')!
    .shadowRoot!.querySelector<HTMLElement>(selector);

afterEach(() => {
  document.body.replaceChildren();
});

describe('data-view developer experience examples', () => {
  it('F08 labels the test IDs and copies a selector', async () => {
    const target = await make(testIds);
    await vi.waitFor(() =>
      expect(find(target, '[data-testid="wdv-row-3"]')).not.toBeNull(),
    );
    await vi.waitFor(() => expect(target.textContent).toContain('wdv-row-3'));
    find(target, '[data-testid="wdv-row-3"]')!.click();
    expect(target.querySelector('output')!.textContent).toBe(
      'Copied [data-testid="wdv-row-3"]',
    );
  }, 120_000);

  it('F08 follows the prefix and the switch', async () => {
    const target = await make(testIds, { prefix: 'orders' });
    await vi.waitFor(() =>
      expect(find(target, '[data-testid="orders-row-3"]')).not.toBeNull(),
    );
    const off = await make(testIds, { testIds: false });
    await vi.waitFor(() =>
      expect(find(off, '[data-war-row]')).not.toBeNull(),
    );
    expect(find(off, '[data-testid]')).toBeNull();
  }, 120_000);

  it('F11 settles and says so', async () => {
    const target = await make(testMode, { locale: 'de-DE' });
    const element = target.querySelector('war-data-view')!;
    await vi.waitFor(
      () => expect(element.getAttribute('data-wdv-settled')).toBe('true'),
      { timeout: 5000 },
    );
    expect(target.querySelector('output')!.textContent).toBe('Settled');
    expect(element.shadowRoot!.textContent).toContain('2.3.2026');
  });

  it.each(['sorting', 'selection', 'filtering', 'editing'])(
    'F12 runs the %s sample and fails it with a bug',
    async (sample) => {
      for (const [bug, result] of [
        [false, 'Passed'],
        [true, 'Failed.'],
      ] as const) {
        const target = await make(harness, { sample, bug });
        target.querySelector('button')!.click();
        await vi.waitFor(
          () =>
            expect(target.querySelector('output')!.textContent).toContain(
              result,
            ),
          { timeout: 5000 },
        );
        document.body.replaceChildren();
      }
    },
  );

  it('F13 replays the steps and shows a locator', async () => {
    const target = await make(pageObject);
    await vi.waitFor(() =>
      expect(find(target, '[data-testid="wdv-row-3"]')).not.toBeNull(),
    );
    const next = target.querySelector('button')!;
    next.click();
    next.click();
    const element = target.querySelector('war-data-view')!;
    await vi.waitFor(() => expect(element.selectedKeys).toEqual([2, 3]));
    find(target, '[data-testid="wdv-row-1"]')!.click();
    expect(target.querySelector('output')!.textContent).toBe('grid.row(1)');
  });

  it('F01 keeps the list, announces the change and restores the defaults', async () => {
    const first = await make(playground);
    const element = first.querySelector('war-data-view')!;
    expect(element.data).toHaveLength(50);
    expect(element.density).toBe('standard');
    const second = await make(playground, { density: 'compact', count: '10' });
    expect(second.querySelector('war-data-view')).toBe(element);
    expect(element.data).toHaveLength(10);
    expect(second.querySelector('output')!.textContent).toBe(
      'density set to compact, row count set to 10',
    );
    await make(playground);
    expect(element.data).toHaveLength(50);
    expect(element.density).toBe('standard');
    expect(element.selectionMode).toBe('none');
  });

  it('F02 writes HTML that draws the same list as the live one', async () => {
    const values = {
      density: 'compact',
      selection: 'multiple',
      count: '10',
      headers: false,
      onlyChanged: true,
    };
    const live = (await make(source, values)).querySelector('war-data-view')!;
    const code = source.sourcesFor!(values).html;
    document.body.replaceChildren();
    document.body.innerHTML = '<war-data-view></war-data-view>';
    const script = code
      .slice(code.indexOf('<script type="module">') + 22)
      .replace('</script>', '')
      .replace("import '@warlockcode/warui';", '');
    new Function(script)();
    const copy = document.querySelector('war-data-view')!;
    for (const name of [
      'layout',
      'density',
      'selectionMode',
      'showRowHeader',
      'rowColumns',
      'data',
    ] as const)
      await vi.waitFor(() => expect(copy[name]).toEqual(live[name]));
  });

  it('F02 leaves the defaults out', () => {
    const values = {
      density: 'standard',
      selection: 'none',
      count: '50',
      headers: true,
      onlyChanged: true,
    };
    expect(source.sourcesFor!(values).html).not.toContain('setDensity');
    expect(
      source.sourcesFor!({ ...values, onlyChanged: false }).html,
    ).toContain("setDensity('standard')");
  });

  it('F21 counts no request while the script runs', async () => {
    const target = await make(promises);
    target.querySelector('button')!.click();
    const element = target.querySelector('war-data-view')!;
    await element.whenSettled();
    expect(target.querySelector('output')!.textContent).toBe(
      'Outbound requests: 0',
    );
    expect(target.querySelectorAll('tbody tr')).toHaveLength(4);
  });

  it.each([false, true])(
    'F14 runs the steps against the list (second prefix: %s)',
    async (prefix) => {
      const target = await make(cypress, { prefix });
      const next = target.querySelector('button')!;
      const element = target.querySelector('war-data-view')!;
      next.click();
      await vi.waitFor(() =>
        expect(target.querySelector('li')!.textContent).toContain('(done)'),
      );
      next.click();
      await vi.waitFor(() => expect(element.selectedKeys).toEqual([2]));
    },
  );

  it('F05 writes a link that restores the knobs and the selection', async () => {
    const copied: string[] = [];
    vi.spyOn(navigator.clipboard, 'writeText').mockImplementation(
      async (text) => void copied.push(text),
    );
    const first = await make(permalink);
    const density = first.querySelector<HTMLSelectElement>('[name=density]')!;
    density.value = 'compact';
    density.dispatchEvent(new Event('change'));
    first.querySelector('war-data-view')!.selectedKeys = [2];
    first.querySelector('button')!.click();
    await vi.waitFor(() => expect(copied).toHaveLength(1));
    history.replaceState(null, '', new URL(copied[0]!).search);
    document.body.replaceChildren();
    const second = await make(permalink);
    await vi.waitFor(() =>
      expect(second.querySelector('war-data-view')!.selectedKeys).toEqual([2]),
    );
    expect(
      second.querySelector<HTMLSelectElement>('[name=density]')!.value,
    ).toBe('compact');
    history.replaceState(null, '', location.pathname);
    vi.restoreAllMocks();
  });
});
