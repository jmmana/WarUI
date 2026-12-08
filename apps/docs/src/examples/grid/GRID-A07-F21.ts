import type { Example } from '../../lib/examples.js';
import {
  createCellStyler,
  createConditionalFormat,
} from '@warlockcode/warui-core';
import { mountGridDemo } from './_demo/index.js';

const source =
  "import { createCellStyler, createConditionalFormat } from '@warlockcode/warui-core';\nimport { mountGridDemo } from './_demo/index.js';\n\n    const rows = Array.from({ length: 100 }, (_, i) => ({\n      id: i,\n      rep: `Rep ${i + 1}`,\n      attainment: 40 + ((i * 31) % 90),\n      trend: ((i * 13) % 21) - 10,\n    }));\n    const format = createConditionalFormat({\n      getRows: () => rows,\n      rules: [\n        { id: 'scale', columnId: 'attainment', type: 'colorScale', tones: ['danger', 'warning', 'success'] },\n        { id: 'arrows', columnId: 'trend', type: 'iconSet', set: 'arrows' },\n      ],\n    });\n    const styler = createCellStyler();\n    const demo = mountGridDemo(target, {\n      label: 'Sales reps',\n      data: rows,\n      columns: [\n        { id: 'rep', field: 'rep', header: 'Rep', width: 160 },\n        { id: 'attainment', field: 'attainment', header: 'Attainment %', width: 160 },\n        { id: 'trend', field: 'trend', header: 'Trend', width: 140 },\n      ],\n      renderCell(host, _row, columnId, value) {\n        const result = format.evaluate(columnId, value);\n        styler.apply(host.parentElement!, result.style);\n        if (!result.icon) return false;\n        const icon = document.createElement('span');\n        icon.setAttribute('role', 'img');\n        icon.setAttribute('aria-label', result.icon.label);\n        icon.textContent = result.icon.symbol;\n        host.append(icon, ` ${String(value)}`);\n        return true;\n      },\n    });\n    const state = demo.code('Saved rules');\n    const sync = () => {\n      state.textContent = format.getState();\n      demo.view.refresh();\n    };\n    demo.toggle('Data bar on attainment', false, (on) => {\n      if (on) format.addRule({ id: 'bar', columnId: 'attainment', type: 'dataBar' });\n      else format.removeRule('bar');\n      sync();\n    });\n    demo.toggle('Top 10 attainment', false, (on) => {\n      if (on) format.addRule({ id: 'top', columnId: 'attainment', type: 'topN', n: 10, tone: 'primary' });\n      else format.removeRule('top');\n      sync();\n    });\n    sync();";

export default {
  featureId: 'GRID-A07-F21',
  title: 'Conditional formatting presets',
  description:
    '`conditionalFormat` is a declarative feature for spreadsheet-style formatting with color scales, data bars, icon sets and top/bottom-N or above-average rules. It computes column statistics automatically. An optional end-user rules editor lets non-developers create rules at runtime and persist them in grid state.',
  expectedBehavior:
    'Attainment has a three color scale and Trend an arrow icon set with text alternatives. Rules can be toggled and are saved as plain JSON.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'conditionalFormat',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'ConditionalRule',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'colorScale',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'dataBar',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const rows = Array.from({ length: 100 }, (_, i) => ({
      id: i,
      rep: `Rep ${i + 1}`,
      attainment: 40 + ((i * 31) % 90),
      trend: ((i * 13) % 21) - 10,
    }));
    const format = createConditionalFormat({
      getRows: () => rows,
      rules: [
        {
          id: 'scale',
          columnId: 'attainment',
          type: 'colorScale',
          tones: ['danger', 'warning', 'success'],
        },
        { id: 'arrows', columnId: 'trend', type: 'iconSet', set: 'arrows' },
      ],
    });
    const styler = createCellStyler();
    const demo = mountGridDemo(target, {
      label: 'Sales reps',
      data: rows,
      columns: [
        { id: 'rep', field: 'rep', header: 'Rep', width: 160 },
        {
          id: 'attainment',
          field: 'attainment',
          header: 'Attainment %',
          width: 160,
        },
        { id: 'trend', field: 'trend', header: 'Trend', width: 140 },
      ],
      renderCell(host, _row, columnId, value) {
        const result = format.evaluate(columnId, value);
        styler.apply(host.parentElement!, result.style);
        if (!result.icon) return false;
        const icon = document.createElement('span');
        icon.setAttribute('role', 'img');
        icon.setAttribute('aria-label', result.icon.label);
        icon.textContent = result.icon.symbol;
        host.append(icon, ` ${String(value)}`);
        return true;
      },
    });
    const state = demo.code('Saved rules');
    const sync = () => {
      state.textContent = format.getState();
      demo.view.refresh();
    };
    demo.toggle('Data bar on attainment', false, (on) => {
      if (on)
        format.addRule({ id: 'bar', columnId: 'attainment', type: 'dataBar' });
      else format.removeRule('bar');
      sync();
    });
    demo.toggle('Top 10 attainment', false, (on) => {
      if (on)
        format.addRule({
          id: 'top',
          columnId: 'attainment',
          type: 'topN',
          n: 10,
          tone: 'primary',
        });
      else format.removeRule('top');
      sync();
    });
    sync();
  },
} satisfies Example;
