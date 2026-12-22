import { es } from '@warlockcode/warui-core/i18n/messages/grid-group-panel';
import { afterEach, expect, it } from 'vitest';
import { registerMessages } from '../../base/messages.js';
import './war-grid-group-panel.js';

afterEach(() => document.body.replaceChildren());

const grid = {
  getGroupBy: () => ['name'],
  getGroupingOptions: () => ({ panel: { visible: true } }),
  getColumns: () => [{ id: 'name' }, { id: 'age' }],
  on: () => () => {},
  setGroupBy: () => {},
};

async function readLabels(language: string) {
  document.body.innerHTML = `<war-grid-group-panel lang="${language}"></war-grid-group-panel>`;
  const panel = document.querySelector('war-grid-group-panel')!;
  panel.grid = grid as never;
  await new Promise((done) => setTimeout(done, 20));
  await panel.updateComplete;
  return [...panel.shadowRoot!.querySelectorAll('[aria-label]')].map((node) =>
    node.getAttribute('aria-label'),
  );
}

it('keeps the English labels', async () => {
  expect(await readLabels('en')).toEqual([
    'Group columns',
    'Grouped by name, level 1',
    'Remove name grouping',
    'Column grouping actions',
    'Group by name',
    'Group by age',
  ]);
});

it('writes the labels in Spanish', async () => {
  registerMessages('grid-group-panel', 'es', es);
  expect(await readLabels('es')).toEqual([
    'Columnas de agrupación',
    'Agrupado por name, nivel 1',
    'Quitar la agrupación por name',
    'Acciones de agrupación de columnas',
    'Agrupar por name',
    'Agrupar por age',
  ]);
});
