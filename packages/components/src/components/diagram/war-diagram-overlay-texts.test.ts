import { afterEach, expect, test } from 'vitest';
import { createDiagramModel, createErTableNode } from '@warlockcode/warui-core';
import './full.js';
import type { WarDiagram } from './war-diagram.js';

afterEach(() => document.body.replaceChildren());

const columns = Array.from({ length: 9 }, (_, i) => ({ id: `c${i}`, name: `col_${i}`, type: 'int' }));

async function mount(): Promise<WarDiagram> {
  const element = document.createElement('war-diagram') as WarDiagram;
  element.setAttribute('lang', 'es');
  element.model = createDiagramModel({
    nodes: ['a', 'b'].map((id, i) =>
      createErTableNode({ id, name: id, x: i * 400, y: 0, columns }),
    ),
    connectors: [{ id: 'c', source: { nodeId: 'a' }, target: { nodeId: 'b' }, points: [{ x: 300, y: 40 }] }],
  });
  element.connectorEditing = true;
  element.showMinimap = true;
  element.tableOptions = { collapsedColumns: 4, notes: ['a', 'a/c1'], flowLegend: true };
  element.selectedConnectorIds = ['c'];
  document.body.append(element);
  await element.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 20));
  return element;
}

/** Visible texts and accessible names inside the shadow tree. */
function texts(element: WarDiagram): string[] {
  const root = element.shadowRoot!;
  const names = [...root.querySelectorAll('[aria-label]')].map((node) => node.getAttribute('aria-label') ?? '');
  const visible = [...root.querySelectorAll('text, title, div, button')].map((node) => node.textContent?.trim() ?? '');
  return [...names, ...visible];
}

const ENGLISH = /Waypoint|Arrow keys|Reset path|has a note|Show (less|\d)|Flows from|Minimap navigator/;

test('shows and names the routing and table extras in Spanish', async () => {
  const element = await mount();
  const found = texts(element);
  expect(found.filter((text) => ENGLISH.test(text))).toEqual([]);
  for (const expected of [
    'Punto de ruta 1 de c. Las flechas lo mueven y Supr lo elimina.',
    'Restablecer ruta',
    'La tabla tiene una nota',
    'col_1 tiene una nota',
    'Mostrar 5 más',
    'Mostrar 5 más (columnas)',
    'Navegador del minimapa',
    'Vista general del diagrama',
  ])
    expect(found).toContain(expected);
  expect(found.join(' ')).toContain('El flujo va de la tabla referenciada');
});

test('the selection announcements follow the locale', async () => {
  const el = document.createElement('war-diagram') as WarDiagram;
  document.body.append(el);
  el.nodes = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 200, y: 0 }];
  await el.updateComplete;
  const announced = () => (el as unknown as { selectionAnnouncement: string }).selectionAnnouncement;
  el.select(['a', 'b']);
  expect(announced()).toBe('2 selected');
  el.clearSelection();
  expect(announced()).toBe('Selection cleared');
  el.locale = 'es';
  el.select(['a']);
  expect(announced()).toBe('1 seleccionado');
  el.clearSelection();
  expect(announced()).toBe('Selección borrada');
});
