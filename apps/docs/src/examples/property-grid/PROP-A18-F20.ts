import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A18-F20',
  title: 'Descriptions for screen readers',
  description:
    'Editors are described by the description of their property; announceDescriptions also says it on focus.',
  expectedBehavior:
    'The log shows what describes the focused editor. With announcements on, it is said 300 ms after the focus, cut between words.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'describe',
      label: 'a11y.describeEditors',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'announce',
      label: 'a11y.announceDescriptions',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'max',
      label: 'a11y.descriptionMaxLength',
      type: 'number',
      default: 60,
    },
  ],
  sources: propertyGridSources(
    'grid.a11y = {\n  describeEditors: true,\n  announceDescriptions: true,\n  descriptionMaxLength: 60,\n};',
  ),
  async render(target, values) {
    const grid = await renderPropertyGrid(target, {
      a11y: {
        describeEditors: values['describe'] !== false,
        announceDescriptions: values['announce'] !== false,
        descriptionMaxLength: Number(values['max'] ?? 60),
      },
      descriptors: {
        width: {
          description:
            'How wide the stroke is, in pixels. A width of zero draws no line at all.',
        },
        color: { description: 'The colour of the line.' },
      },
      value: { width: 2, color: 'red' },
    });
    const show = addPanel(target, 'Description of the focused editor', true);
    grid.addEventListener('focusin', () => {
      const editor = grid.shadowRoot!.activeElement;
      const ids = editor?.getAttribute('aria-describedby')?.split(' ') ?? [];
      const said = ids.map(
        (id) => grid.shadowRoot!.getElementById(id)?.textContent ?? '',
      );
      show(said.join(' ') || '(none)');
    });
  },
};

export default example;
