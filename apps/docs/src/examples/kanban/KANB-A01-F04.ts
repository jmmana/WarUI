import { createKanban, kanbanSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A01-F04',
  title: 'Constrain fluid column widths',
  description: 'Set minimum and maximum widths on a fluid board.',
  expectedBehavior:
    'A narrow panel scrolls when columns reach their minimum. At the maximum, surplus space follows board alignment. If minimum exceeds maximum, minimum wins.',
  status: 'experimental',
  controls: [
    {
      name: 'min',
      label: 'Minimum width',
      type: 'number',
      default: 200,
      min: 50,
      max: 500,
    },
    {
      name: 'max',
      label: 'Maximum width',
      type: 'number',
      default: 400,
      min: 50,
      max: 500,
    },
    {
      name: 'width',
      label: 'Panel width (px)',
      type: 'number',
      default: 720,
      min: 240,
      max: 1400,
    },
    {
      name: 'align',
      label: 'Board alignment',
      type: 'select',
      default: 'start',
      options: [
        { value: 'start', label: 'Start' },
        { value: 'center', label: 'Center' },
        { value: 'end', label: 'End' },
      ],
    },
    {
      name: 'overlay',
      label: 'Show computed widths',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'columnMinWidth / columnMaxWidth',
      type: 'number',
      description:
        'Board-wide bounds in pixels for fluid columns. Individual minWidth and maxWidth values take precedence.',
    },
    {
      kind: 'Property',
      name: 'boardAlign',
      type: '"start" | "center" | "end"',
      description:
        'Positions fluid columns when they fill less than the viewport.',
    },
  ],
  sources: kanbanSources(
    'board.columnWidthMode = "fluid";\nboard.columnMinWidth = 200;\nboard.columnMaxWidth = 400;',
  ),
  async render(target, values) {
    const board = createKanban(target);
    board.style.width = `min(100%, ${Number(values.width)}px)`;
    board.columnWidthMode = 'fluid';
    board.columnMinWidth = Number(values.min);
    board.columnMaxWidth = Number(values.max);
    board.boardAlign =
      values.align === 'center' || values.align === 'end'
        ? values.align
        : 'start';
    if (!values.overlay) return;
    await board.updateComplete;
    const output = target.ownerDocument.createElement('output');
    output.setAttribute('aria-label', 'Computed widths');
    output.textContent = Array.from(
      board.shadowRoot?.querySelectorAll('[part="column"]') ?? [],
      (column) => `${Math.round(column.getBoundingClientRect().width)} px`,
    ).join(' · ');
    if (board.parentElement === target) target.append(output);
  },
} satisfies Example;
