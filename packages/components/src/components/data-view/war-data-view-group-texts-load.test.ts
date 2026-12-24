/** The grouping, index, tree and detail labels follow `messages`, from the component entry alone. */
import { html } from 'lit';
import { afterEach, describe, expect, it } from 'vitest';
import './war-data-view.js';
import { handleUntil, createList, getAll, getOne, type Row } from './groups-test-fixture.js';

afterEach(() => {
  document.body.replaceChildren();
});

const messages = {
  'group.by': 'Agrupar por',
  'group.addField': 'Agregar campo',
  'group.remove': 'Quitar {label}',
  'group.index': 'Índice',
  'group.expand': 'Abrir',
  'group.showDetails': 'Ver detalle',
};
const data: Row[] = [
  { id: 'a', name: 'Ana', kids: [{ id: 'b', name: 'Bo' }] },
  { id: 'c', name: 'Cy' },
];
const labelOf = (element: HTMLElement): string | null => element.getAttribute('aria-label');

describe('translated group labels', () => {
  it('names the group panel and the index bar', async () => {
    const view = createList({
      data,
      messages,
      groupBy: 'name',
      groupOptions: { groupPanel: true, groupableFields: [{ field: 'name' }], indexBar: true },
    });
    await handleUntil(() => getAll(view, '[part="index-bar"]').length && getAll(view, '[part="group-chip"]').length, 'drawn');
    await handleUntil(() => labelOf(getOne(view, '[part="group-panel"]')) === 'Agrupar por', 'panel');
    expect(labelOf(getOne(view, '[part="group-add"]'))).toBe('Agregar campo');
    expect(getAll(view, '[part="group-chip"] button').map(labelOf)).toContain('Quitar name');
    expect(labelOf(getOne(view, '[part="index-bar"]'))).toBe('Índice');
  });

  it('names the tree and detail toggles', async () => {
    const view = createList({
      data,
      messages,
      treeData: { childrenField: 'kids', idField: 'id' },
      detail: { template: () => html`more` },
    });
    await handleUntil(() => getAll(view, '[part="detail-toggle"]').length, 'drawn');
    await handleUntil(() => labelOf(getOne(view, '[part="tree-toggle"]')) === 'Abrir', 'tree');
    expect(labelOf(getOne(view, '[part="detail-toggle"]'))).toBe('Ver detalle');
  });
});
