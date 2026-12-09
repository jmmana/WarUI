import { selectDemo } from '../../lib/select-demo-kit.js';

const shifts = ['Early', 'Day', 'Late', 'Night shift', 'Weekend'];

export default selectDemo(
  'SELE-A03-F19',
  'Keyboard Tag Reordering with Announcements',
  'Focus a chip close button and press Alt+ArrowLeft or Alt+ArrowRight; the live region announces the move.',
  {
    attributes: [
      ['label', 'Shifts (Alt+Arrow moves a focused tag)'],
      ['multiple', true],
      ['reorderable-values', true],
    ],
    options: shifts,
    props: { value: shifts },
    events: ['war-reorder'],
    state: (el) => {
      const live = el.shadowRoot?.querySelector('.announce')?.textContent;
      return `value: ${JSON.stringify(el.getValue())}\nannounced: ${live ?? ''}`;
    },
    actions: {
      'Move "Night shift" first': (el) =>
        (
          el as unknown as { reorderValues(a: number, b: number): void }
        ).reorderValues(3, 0),
    },
  },
);
