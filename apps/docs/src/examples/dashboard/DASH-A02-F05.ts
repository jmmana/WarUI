import {
  createConstrainedPanels,
  describePanelConstraints,
  panelResizeLimitMessages,
  resolveLayout,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import { demoColumns, miniMap } from '../../lib/layout-demo.js';

const source = `const panels = createConstrainedPanels({
  columns: 12,
  panels: [{ id: 'chart', x: 0, y: 0, w: 5, h: 3, minW: 3, minH: 2 }],
});
panels.on('constraintViolation', ({ id, requested, applied }) =>
  log(id, requested, applied));
panels.updatePanel('chart', { w: 1, h: 1 }); // clamped to 3x2, event fires once`;

const ids = ['chart', 'kpi', 'table'] as const;
const number = (name: string, label: string, value: number) =>
  ({ name, label, type: 'number', default: value, min: 0, max: 24 }) as const;

export default {
  featureId: 'DASH-A02-F05',
  title: 'Min/max size constraints',
  description:
    'Three panels with declared size limits. The inputs override the limits of the selected panel; the buttons request a size.',
  expectedBehavior:
    'Requests outside the limits are clamped, and constraintViolation reports the requested size versus the applied size. Changing a limit re-evaluates the current size immediately.',
  status: 'experimental',
  controls: [
    {
      name: 'panel',
      label: 'Selected panel',
      type: 'select',
      default: 'chart',
      options: ids.map((id) => ({ value: id, label: id })),
    },
    number('minW', 'minW', 3),
    number('minH', 'minH', 2),
    number('maxW', 'maxW', 8),
    number('maxH', 'maxH', 4),
  ],
  api: [
    { kind: 'Field', name: 'minW, minH', type: 'number', description: 'Minimum size in grid units. Default 1. Values below 1 are ignored.' },
    { kind: 'Field', name: 'maxW, maxH', type: 'number', description: 'Maximum size in grid units. maxW defaults to the column count, maxH is unbounded.' },
    {
      kind: 'Method',
      name: 'updatePanel',
      type: '(id, { w?, h?, minW?, minH?, maxW?, maxH? }) => panel',
      description: 'Updates size or constraints. The size is clamped into the limits.',
    },
    {
      kind: 'Event',
      name: 'constraintViolation',
      type: '{ id, requested, applied, constraints }',
      description: 'Fires once per updatePanel call whose size had to be clamped.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const selected = ids.find((id) => id === values.panel) ?? 'chart';
    const warnings: string[] = [];
    const controller = createConstrainedPanels({
      columns: demoColumns,
      warn: (message) => warnings.push(message),
      panels: [
        { id: 'chart', x: 0, y: 0, w: 5, h: 3, minW: 3, minH: 2 },
        { id: 'kpi', x: 8, y: 0, w: 3, h: 2, maxW: 4, maxH: 2 },
        { id: 'table', x: 0, y: 3, w: 6, h: 3, minW: 4, minH: 2, maxW: 8, maxH: 4 },
      ],
    });
    controller.updatePanel(selected, {
      minW: Number(values.minW),
      minH: Number(values.minH),
      maxW: Number(values.maxW),
      maxH: Number(values.maxH),
    });

    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.textContent = 'No size requested yet';
    const warningText = doc.createElement('p');
    const output = doc.createElement('div');
    const list = doc.createElement('ul');
    list.setAttribute('aria-label', 'Constraints');

    controller.on('constraintViolation', (v) => {
      status.textContent = `constraintViolation ${JSON.stringify({
        id: v.id,
        requested: v.requested,
        applied: v.applied,
      })}. ${panelResizeLimitMessages(v.requested, v.applied).join('. ')}`;
    });

    const draw = () => {
      const current = controller.getPanels();
      output.replaceChildren(
        miniMap(
          doc,
          resolveLayout(
            current.map((p) => ({ ...p, label: `${p.id} ${p.w}x${p.h}` })),
            { columns: demoColumns },
          ),
          demoColumns,
          'Panels',
        ),
      );
      list.replaceChildren(
        ...current.map((p) => {
          const li = doc.createElement('li');
          li.textContent = `${p.id}: ${describePanelConstraints(p, controller.getConstraints(p.id))}`;
          return li;
        }),
      );
      warningText.textContent = warnings.join(' ');
    };
    const request = (w: number, h: number) => {
      status.textContent = `No constraint violation for ${w}x${h}`;
      controller.updatePanel(selected, { w, h });
      draw();
    };

    target.append(
      action(doc, 'Request size 1x1', () => request(1, 1)),
      action(doc, 'Request size 12x8', () => request(12, 8)),
      status,
      warningText,
      output,
      list,
    );
    draw();
  },
} satisfies Example;