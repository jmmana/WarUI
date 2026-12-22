import type { Example } from '../../lib/examples.js';

const example: Example = {
  featureId: 'STAT-A01-F01',
  title: 'KPI with its change',
  description:
    'A value with the change against the previous period, told by arrow and text.',
  expectedBehavior:
    'The value follows the page language; the arrow, the words and the colour change with the previous value and with which direction is good.',
  element: 'war-stat',
  status: 'stable',
  controls: [
    { name: 'value', label: 'Value', type: 'number', default: 1284 },
    { name: 'previous', label: 'Previous value', type: 'number', default: 1150 },
    {
      name: 'positiveDirection',
      label: 'Good direction',
      type: 'select',
      default: 'up',
      options: [
        { value: 'up', label: 'Up' },
        { value: 'down', label: 'Down' },
      ],
    },
    { name: 'loading', label: 'Loading', type: 'checkbox', default: false },
  ],
  sources: {
    html: '<war-stat label="Orders" value="1284" previous="1150">\n  <span slot="footer">October</span>\n</war-stat>',
    react:
      '<WarStat label="Orders" value="1284" previous="1150">\n  <span slot="footer">October</span>\n</WarStat>',
    angular:
      '<war-stat-angular label="Orders" value="1284" previous="1150">\n  <span slot="footer">October</span>\n</war-stat-angular>',
    vue: '<WarStat label="Orders" value="1284" previous="1150">\n  <span slot="footer">October</span>\n</WarStat>',
    blazor:
      '<WarStat Label="Orders" Value="1284" Previous="1150">\n  <span slot="footer">October</span>\n</WarStat>',
  },
  async render(target, values) {
    await import('@warlockcode/warui/components/stat/war-stat');
    const element = target.ownerDocument.createElement('war-stat');
    element.innerHTML = '<span slot="footer">October</span>';
    Object.assign(element, {
      label: 'Orders',
      value: Number(values.value),
      previous: Number(values.previous),
      positiveDirection: String(values.positiveDirection),
      loading: Boolean(values.loading),
    });
    target.replaceChildren(element);
    await element.updateComplete;
  },
};

export default example;
