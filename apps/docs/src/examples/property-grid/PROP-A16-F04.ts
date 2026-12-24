import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F04',
  title: 'Change events with old and new values',
  description:
    'war-change is told before a write and can cancel it; war-value-change after it. Both have oldValue, targets and the source. beforeChange may replace the value.',
  expectedBehavior:
    'Each edit logs one changing and one changed line. Undo logs source undo. A vetoed width keeps its value and adds no step.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'veto',
      label: 'veto changes to width',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'clamp',
      label: 'clamp width to 0-500',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: propertyGridSources(
    "grid.beforeChange = ({ next }) => ({ value: Math.min(500, next) });\ngrid.addEventListener('war-change', (e) => e.detail.path[0] === 'width' && e.preventDefault());\ngrid.addEventListener('war-value-change', ({ detail }) => console.log(detail.oldValue, detail.newValue));",
    ' toolbar',
  ),
  async render(target, values) {
    const lines: string[] = [];
    let show: (text: string) => void = () => {};
    const log = (line: string) => {
      lines.push(line);
      show(lines.join('\n'));
    };
    const grid = await renderPropertyGrid(
      target,
      {
        toolbar: true,
        value: { width: 120, text: 'Ok' },
        beforeChange: ({ path, next }) =>
          values['clamp'] && path[0] === 'width'
            ? { value: Math.max(0, Math.min(500, Number(next))) }
            : 'accept',
      },
      {
        'war-change': (event) => {
          const { detail } = event as CustomEvent<{
            path: string[];
            oldValue: unknown;
            value: unknown;
            source: string;
          }>;
          if (values['veto'] && detail.path[0] === 'width')
            event.preventDefault();
          log(
            `changing ${detail.path.join('.')}: ${String(detail.oldValue)} -> ${String(detail.value)} (${detail.source})`,
          );
        },
        'war-value-change': (event) => {
          const { detail } = event as CustomEvent<{
            key: string;
            oldValue: unknown;
            newValue: unknown;
          }>;
          log(
            `changed ${detail.key}: ${String(detail.oldValue)} -> ${String(detail.newValue)}`,
          );
        },
      },
    );
    addButton(target, 'Set width to 900', () =>
      grid.setValue('width', 900, { record: true }),
    );
    addButton(target, 'Clear log', () => {
      lines.length = 0;
      show('');
    });
    show = addPanel(target, 'Events', true);
  },
};

export default example;
