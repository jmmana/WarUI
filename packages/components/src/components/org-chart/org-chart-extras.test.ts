import { afterEach, expect, it } from 'vitest';
import { printPages, warOrgChartLabelBox } from './org-layout.js';
import {
  warOrgChartAngularAccessor,
  warOrgChartBlazorBridge,
  warOrgChartHydrationMatches,
  warOrgChartLazyFeature,
  warOrgChartStaticMarkup,
} from './org-chart-integration.js';
import { warOrgChartTestUtils } from './org-chart-testing.js';
import { WarOrgChart } from './war-org-chart.js';

const data = [
  {
    id: 'ceo',
    name: 'Ada',
    title: 'CEO',
    email: 'ada@example.org',
    phone: '+1 555 0100',
  },
  {
    id: 'cto',
    name: 'Grace',
    title: 'CTO',
    parent: 'ceo',
    email: 'grace@example.org',
  },
  { id: 'dev', name: 'Linus', title: 'Dev', parent: 'cto' },
];

async function mount(props: Partial<WarOrgChart> = {}) {
  const chart = new WarOrgChart();
  Object.assign(chart, { data, noAnimation: true }, props);
  document.body.append(chart);
  await chart.updateComplete;
  return chart;
}

afterEach(() => document.body.replaceChildren());

it('A02-F12 splits a large chart over overlapping pages or fits it on one', () => {
  const pages = printPages({ width: 3000, height: 1000 }, { paper: 'a4' });
  expect(pages.length).toBeGreaterThan(2);
  expect(pages[1]!.x).toBeLessThan(pages[0]!.width);
  expect(printPages({ width: 3000, height: 1000 }, { fit: true })).toHaveLength(
    1,
  );
  expect(printPages({ width: 100, height: 100 })).toHaveLength(1);
});

it('A02-F12 the chart reports its print pages', async () => {
  const chart = await mount();
  expect(chart.getPrintPages().length).toBeGreaterThanOrEqual(1);
});

it('A06-F12 actions become links and run through a cancelable event', async () => {
  const chart = await mount({
    actions: [
      { id: 'mail', label: 'Email', field: 'email' },
      { id: 'call', label: 'Call', field: 'phone', scheme: 'tel' },
    ],
  });
  expect(chart.getActionLinks('ceo').map((link) => link.href)).toEqual([
    'mailto:ada@example.org',
    'tel:+1 555 0100',
  ]);
  expect(chart.getActionLinks('cto').map((link) => link.id)).toEqual(['mail']);
  const seen: string[] = [];
  chart.addEventListener('war-action', (event) => {
    seen.push((event as unknown as CustomEvent<{ href: string }>).detail.href);
    event.preventDefault();
  });
  expect(chart.runAction('ceo', 'mail')).toBe(true);
  expect(chart.runAction('dev', 'mail')).toBe(false);
  expect(seen).toEqual(['mailto:ada@example.org']);
});

it('A10-F12 test utilities set data, interact and read state', async () => {
  const chart = await mount();
  const utils = warOrgChartTestUtils(chart);
  expect(utils.nodes()).toHaveLength(3);
  await utils.interact({ type: 'toggle', key: 'cto' });
  expect(utils.state().collapsed).toContain('cto');
  expect(utils.nodes()).toHaveLength(2);
  await utils.setData([{ id: 'a', name: 'A' }]);
  expect(utils.nodes()).toEqual(['a']);
  await expect(utils.interact({ type: 'select', key: 'zz' })).rejects.toThrow(
    'No node',
  );
});

it('A02-F11 radial layout puts the root in the middle and children on a ring', async () => {
  const chart = await mount({ layoutMode: 'radial' });
  const items = chart.shadowRoot!.querySelectorAll('.mark');
  expect(items.length).toBe(3);
  const root = chart.getPrintPages({ fit: true })[0]!;
  expect(root.width).toBe(root.height);
  chart.layoutMode = 'tree';
  await chart.updateComplete;
  const tree = chart.getPrintPages({ fit: true })[0]!;
  expect(tree.width).not.toBe(root.width);
});

it('A03-F11 node buttons run their action without selecting the node', async () => {
  const chart = await mount({
    nodeActions: true,
    selectionMode: 'single',
    actions: [{ id: 'mail', label: 'Email', field: 'email' }],
  });
  const seen: string[] = [];
  chart.addEventListener('war-action', (event) => {
    seen.push((event as unknown as CustomEvent<{ key: string }>).detail.key);
    event.preventDefault();
  });
  const buttons = chart.shadowRoot!.querySelectorAll('.node-action');
  expect(buttons).toHaveLength(2);
  expect(buttons[0]!.getAttribute('role')).toBe('button');
  buttons[0]!.dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true }),
  );
  expect(seen).toEqual(['ceo']);
  expect(chart.selected).toEqual([]);
  buttons[1]!.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      composed: true,
    }),
  );
  expect(seen).toEqual(['ceo', 'cto']);
  expect(chart.selected).toEqual([]);
});

it('A05-F09 the table view edits, sorts, filters and shares selection with the chart', async () => {
  const chart = await mount({ tableView: true });
  const table = chart.shadowRoot!.querySelector('table.org-table')!;
  expect(table.getAttribute('aria-label')).toBeTruthy();
  expect(table.querySelectorAll('tbody tr')).toHaveLength(3);
  expect(chart.editCell('dev', 'name', 'Linus T.')).toBe(true);
  await chart.updateComplete;
  expect(
    chart
      .shadowRoot!.querySelector('.mark[data-key="dev"]')!
      .getAttribute('aria-label'),
  ).toContain('Linus T.');
  expect(chart.editCell('nope', 'name', 'x')).toBe(false);
  chart.sortTable('name');
  const ascending = chart.getTableRows().map((r) => r['id']);
  chart.sortTable('name');
  const descending = chart.getTableRows().map((r) => r['id']);
  expect(ascending).toEqual(['ceo', 'cto', 'dev']);
  expect(descending).toEqual(['dev', 'cto', 'ceo']);
});

it('A05-F09 sorting and filtering apply to the table rows', async () => {
  const chart = await mount({ tableView: true });
  expect(
    chart
      .getTableRows({ sort: { field: 'name', dir: 'desc' } })
      .map((r) => r['id']),
  ).toEqual(['dev', 'cto', 'ceo']);
  expect(chart.getTableRows({ filter: 'gra' }).map((r) => r['id'])).toEqual([
    'cto',
  ]);
  const row =
    chart.shadowRoot!.querySelector<HTMLElement>('tr[data-key="cto"]')!;
  row.click();
  await chart.updateComplete;
  expect(chart.selected).toEqual(['cto']);
  expect(
    chart
      .shadowRoot!.querySelector('tr[data-key="cto"]')!
      .getAttribute('aria-selected'),
  ).toBe('true');
});

it('A09-F12 vertical writing and tall line heights make room for the labels', async () => {
  const flat = warOrgChartLabelBox(['Ada', 'CEO'], 'horizontal', 1, {
    width: 168,
    height: 64,
  });
  const tall = warOrgChartLabelBox(['Ada', 'CEO', 'x', 'y'], 'horizontal', 2, {
    width: 168,
    height: 64,
  });
  expect(tall.height).toBeGreaterThan(flat.height);
  const vertical = warOrgChartLabelBox(['東京本社の部長'], 'vertical', 1, {
    width: 168,
    height: 64,
  });
  expect(vertical.height).toBeGreaterThan(64);
  expect(vertical.width).toBeLessThan(168);
  const chart = await mount({ writingMode: 'vertical-rl', lineHeight: 1.6 });
  const labels = chart.shadowRoot!.querySelectorAll('text.vertical-label');
  expect(labels.length).toBeGreaterThan(0);
  expect(labels[0]!.getAttribute('writing-mode')).toBe('vertical-rl');
  chart.writingMode = 'horizontal-tb';
  await chart.updateComplete;
  expect(
    chart.shadowRoot!.querySelectorAll('text.vertical-label'),
  ).toHaveLength(0);
});

it('A10-F03 the Angular accessor binds the value, inputs and disabled state', async () => {
  const chart = await mount({ selectionMode: 'single' });
  const accessor = warOrgChartAngularAccessor(chart);
  const values: (string | null)[] = [];
  accessor.registerOnChange((v) => values.push(v));
  accessor.writeValue('cto');
  expect(chart.selected).toEqual(['cto']);
  expect(values).toEqual([]);
  accessor.setInput('orientation', 'left-right');
  expect(chart.orientation).toBe('left-right');
  chart.selected = [];
  chart.dispatchEvent(new CustomEvent('selection-change'));
  expect(values).toEqual([null]);
  accessor.setDisabledState(true);
  expect(chart.hasAttribute('inert')).toBe(true);
  accessor.setDisabledState(false);
  expect(chart.hasAttribute('inert')).toBe(false);
  accessor.destroy();
  chart.dispatchEvent(new CustomEvent('selection-change'));
  expect(values).toEqual([null]);
});

it('A10-F05 the Blazor bridge takes JSON, streams chunks and reports changes', async () => {
  const chart = await mount();
  const changes: string[] = [];
  const bridge = warOrgChartBlazorBridge(chart, (v) => changes.push(v));
  expect(bridge.setDataJson('not json')).toBe(false);
  expect(bridge.setDataJson('{}')).toBe(false);
  expect(bridge.setDataJson('[{"id":"a","name":"A"}]')).toBe(true);
  await chart.updateComplete;
  expect(chart.data).toHaveLength(1);
  const many = Array.from({ length: 25 }, (_, i) => ({
    id: `n${i}`,
    name: `N${i}`,
    parent: i ? 'n0' : undefined,
  }));
  expect(await bridge.streamData(many, 10)).toBe(25);
  expect(chart.data).toHaveLength(25);
  bridge.setCulture('es');
  expect(chart.locale).toBe('es');
  bridge.setValue('n1');
  expect(changes).toEqual([]);
  chart.dispatchEvent(new CustomEvent('selection-change'));
  expect(changes).toEqual(['n1']);
  bridge.destroy();
});

it('A10-F07 static markup needs no DOM, ignores locale and matches the hydrated chart', async () => {
  const markup = warOrgChartStaticMarkup(data, { label: 'Team <1>' });
  expect(markup).toContain('data-key="ceo"');
  expect(markup).toContain('Team &lt;1&gt;');
  expect(warOrgChartStaticMarkup(data)).toBe(warOrgChartStaticMarkup(data));
  expect(warOrgChartStaticMarkup([])).toContain('<svg');
  const chart = await mount({ locale: 'ar' });
  expect(warOrgChartHydrationMatches(markup, chart)).toBe(true);
  chart.data = data.slice(0, 2);
  await chart.updateComplete;
  expect(warOrgChartHydrationMatches(markup, chart)).toBe(false);
});

it('A11-F06 lazy features load once, report states and fall back on failure', async () => {
  let calls = 0;
  const feature = warOrgChartLazyFeature(() => {
    calls++;
    return Promise.resolve({ ok: true });
  });
  const states: string[] = [];
  feature.onState((s) => states.push(s));
  expect(feature.state).toBe('idle');
  const [a, b] = await Promise.all([feature.load(), feature.load()]);
  expect(a).toBe(b);
  expect(calls).toBe(1);
  expect(states).toEqual(['loading', 'ready']);
  const failing = warOrgChartLazyFeature<string>(
    () => Promise.reject(new Error('offline')),
    { fallback: 'basic' },
  );
  expect(await failing.load()).toBe('basic');
  expect(failing.state).toBe('failed');
});
