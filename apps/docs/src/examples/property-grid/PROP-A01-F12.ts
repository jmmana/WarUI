import type {
  ChangeDecision,
  ProposedChange,
} from '@warlockcode/warui/components/property-grid/war-property-grid';
import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F12',
  title: 'Veto or transform a change',
  description:
    'beforeChange accepts, rejects or replaces a change before it is written, at once or later.',
  expectedBehavior:
    'A port over 65535 is stored as 65535, the id cannot change, and the cell is busy while an async hook answers.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    { name: 'enabled', label: 'Enable hook', type: 'checkbox', default: true },
    {
      name: 'async',
      label: 'Async hook (500ms)',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'reject',
      label: 'reject behaviour',
      type: 'select',
      default: 'revert',
      options: [
        { value: 'revert', label: 'revert' },
        { value: 'keepEditing', label: 'keepEditing' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.beforeChange = ({ path, next }) =>\n  path[0] === 'id'\n    ? { reject: 'The id is locked' }\n    : { value: Math.min(65535, Math.max(1, next)) };",
  ),
  async render(target, values) {
    let show = (_: string) => {};
    const decide = ({ path, next }: ProposedChange): ChangeDecision => {
      if (path[0] === 'id') return { reject: 'The id is locked' };
      if (path[0] !== 'port') return 'accept';
      return { value: Math.min(65535, Math.max(1, Number(next))) };
    };
    const hook = (change: ProposedChange) =>
      values['async']
        ? new Promise<ChangeDecision>((resolve) =>
            setTimeout(() => resolve(decide(change)), 500),
          )
        : decide(change);
    await renderPropertyGrid(target, {
      value: { id: 'srv-1', port: 8080, name: 'api' },
      beforeChange: values['enabled'] ? hook : undefined,
      rejectMode: values['reject'] as 'revert' | 'keepEditing',
      onChangeRejected: (_, reason) => show(`rejected: ${reason}`),
    });
    show = addPanel(target, 'Rejections', true);
  },
};

export default example;
