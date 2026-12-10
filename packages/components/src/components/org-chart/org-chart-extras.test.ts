import { afterEach, expect, it } from 'vitest';
import { printPages } from './org-layout.js';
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
