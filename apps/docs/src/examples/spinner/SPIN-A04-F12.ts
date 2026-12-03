import {
  action,
  card,
  check,
  liveSpinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

const KEY = 'docs-export';

export default spinnerExample(
  {
    featureId: 'SPIN-A04-F12',
    title: 'Persistence across navigation',
    description:
      'Stores the loading state under `persistKey` so a spinner on another view continues it. Restored state is announced once; clearing the key removes it.',
    expectedBehavior:
      'With persistence on, the spinner keeps running after switching views; with it off, the second view starts idle.',
    controls: [check('persist', 'Persist', true)],
    async render(target, { persist }) {
      const { clearWarSpinnerPersisted } = await import('@warlockcode/warui');
      clearWarSpinnerPersisted(KEY);
      const doc = target.ownerDocument;
      const view = doc.createElement('div');
      const show = (name: 'A' | 'B'): void => {
        const spinner = liveSpinner(doc, [
          ['label', 'Exporting'],
          ...(name === 'B' ? ([['active', 'false']] as const) : []),
          ...(persist
            ? ([
                ['persist', true],
                ['persist-key', KEY],
              ] as const)
            : []),
        ]);
        const title = doc.createElement('strong');
        title.textContent = `View ${name}`;
        view.replaceChildren(title, spinner);
      };
      show('A');
      target.append(
        card(
          doc,
          view,
          action(doc, 'Go to view A', () => show('A')),
          action(doc, 'Go to view B', () => show('B')),
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['label', 'Exporting'],
      ['persist', true],
      ['persist-key', 'export'],
    ]),
);
