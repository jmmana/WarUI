import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

type Described = HTMLElement & {
  describe(): string;
  describeChanges(): string;
};

export default backdropExample(
  {
    featureId: 'BACKD-A05-F04',
    title: 'Screen-reader announcements',
    description:
      'verbosity off, brief or verbose controls the polite live region; show and hide are announced once per burst.',
    expectedBehavior:
      'Show and hide the layer: the status line below follows the live region.',
    controls: [
      choice('verbosity', 'Verbosity', 'verbose', ['off', 'brief', 'verbose']),
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['verbosity', String(v.verbosity)],
        ['label', 'Panel'],
      ]);
      const layer = demo.backdrop as unknown as Described;
      void layer;
      setInterval(() => {
        const live =
          demo.backdrop.shadowRoot?.querySelector('[part=live]')?.textContent;
        if (live) demo.status.textContent = `Live region: ${live}`;
      }, 300);
    },
  },
  (frame) => backdropSource(frame, '', [['verbosity', 'verbose']]),
);
