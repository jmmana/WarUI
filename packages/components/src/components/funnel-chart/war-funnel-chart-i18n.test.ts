import { es } from '@warlockcode/warui-core/i18n/messages/funnel-chart';
import { afterEach, expect, it } from 'vitest';
import { registerMessages } from '../../base/messages.js';
import './war-funnel-chart.js';

afterEach(() => document.body.replaceChildren());

async function readHeader(language: string) {
  const chart = document.createElement('war-funnel-chart');
  chart.lang = language;
  chart.data = [{ label: 'Visits', value: 10 }];
  document.body.append(chart);
  await chart.updateComplete;
  return chart.getTableData().header.slice(2, 5);
}

it('keeps the English column names', async () => {
  expect(await readHeader('en')).toEqual([
    '% of first',
    '% of previous',
    'Lost',
  ]);
});

it('writes the column names in Spanish', async () => {
  registerMessages('funnel-chart', 'es', es);
  expect(await readHeader('es')).toEqual([
    '% del primero',
    '% del anterior',
    'Perdido',
  ]);
});
