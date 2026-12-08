import {
  button,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A05-F03',
    title: 'Focus management',
    description:
      'focus() lands on the current page, and focus is kept when a button becomes disabled.',
    expectedBehavior: 'The tracker shows where focus lands after each action.',
    controls: [],
    render(target) {
      const { pager } = dataPager(target, [
        ['total', '45'],
        ['numbered', true],
        ['show-edges', true],
      ]);
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      pager.addEventListener('focusin', () => {
        queueMicrotask(() => {
          const active = pager.shadowRoot?.activeElement;
          note.textContent = `focus: ${active?.getAttribute('aria-label') ?? ''}`;
        });
      });
      button(target, 'Focus the pager', () => pager.focus());
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '45'],
      ['numbered', true],
      ['show-edges', true],
    ]),
);
