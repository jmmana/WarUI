import {
  actions,
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A05-F02',
    title: 'Saved and unsaved indicator',
    description:
      'Displays saving, saved with live-updating relative timestamps, and error states with retry, translated across locales.',
    expectedBehavior:
      'Switching saveState updates the status badge and polite live announcement; error state offers a Retry button.',
    controls: [
      choice('delay', 'Save state', 'saved', [
        'unsaved',
        'saving',
        'saved',
        'error',
      ]),
    ],
    render(target, { delay }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Meeting note'],
        ['save-state', String(delay)],
        ['value', 'Action items confirmed for Q3.'],
      ]) as HTMLElement & { saveState: string };
      const status = readout(doc, `Current save-state: ${String(delay)}`);
      el.addEventListener('war-text-area-save-retry', () => {
        el.saveState = 'saving';
        status.textContent = 'Retrying save…';
        setTimeout(() => {
          el.saveState = 'saved';
          status.textContent = 'Retry succeeded.';
        }, 400);
      });
      const bar = actions(doc, [
        {
          label: 'Simulate save cycle',
          onClick: () => {
            el.saveState = 'saving';
            setTimeout(() => {
              el.saveState = 'saved';
            }, 350);
          },
        },
      ]);
      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Meeting note'],
      ['save-state', 'saved'],
      ['value', 'Action items confirmed for Q3.'],
    ]),
);
