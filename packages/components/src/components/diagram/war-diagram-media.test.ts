import { afterEach, expect, test } from 'vitest';
import { createDiagramModel } from '@warlockcode/warui-core/diagram/model';
import { diagramIcons } from '@warlockcode/warui-core/diagram/node-content';
import { WarDiagram } from './war-diagram.js';

afterEach(() => document.body.replaceChildren());

test('DIAG-A02-F11 and F12 nodes draw a registered icon and a safe image', async () => {
  diagramIcons.register('db', '<path d="M0 0h10v10z"></path>');
  const e = new WarDiagram();
  document.body.append(e);
  e.model = createDiagramModel({
    nodes: [
      { id: 'a', type: 't', x: 0, y: 0, width: 100, height: 60, data: { icon: 'db' } },
      { id: 'b', type: 't', x: 200, y: 0, width: 100, height: 60, data: { image: { src: '/p.png', alt: 'Ada' } } },
      { id: 'c', type: 't', x: 400, y: 0, width: 100, height: 60, data: { icon: 'missing', image: { src: 'javascript:x()' } } },
    ],
    connectors: [],
  });
  await e.updateComplete;
  const q = (id: string, sel: string) => e.shadowRoot!.querySelector(`.diagram-node[data-node-id="${id}"] ${sel}`);
  expect(q('a', '.node-icon path')).not.toBeNull();
  expect(q('b', '.node-image')?.getAttribute('aria-label')).toBe('Ada');
  expect(q('c', '.node-icon')).toBeNull();
  expect(q('c', '.node-image')).toBeNull();
});
