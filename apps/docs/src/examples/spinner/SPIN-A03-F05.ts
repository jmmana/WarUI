import {
  check,
  liveSpinner,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A03-F05',
    title: 'Wrapper mode',
    description:
      'Wraps any child content and shows the spinner above it while `loading` is set, so one element replaces two. The children keep their layout, the element adds no inner wrapper box, and the busy state is set on the wrapped content.',
    expectedBehavior:
      'The content is dimmed and the spinner shown while loading.',
    controls: [check('loading', 'Loading', true)],
    render(target, { loading }) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['label', 'Loading profile'],
        ...(loading === true ? ([['loading', true]] as const) : []),
      ]);
      spinner.style.maxInlineSize = '24rem';
      spinner.style.padding = 'var(--war-space-lg)';
      spinner.style.border =
        'var(--war-border-width) solid var(--war-color-border-subtle)';
      spinner.style.borderRadius = 'var(--war-radius-lg)';
      spinner.style.background = 'var(--war-color-surface)';
      spinner.style.color = 'var(--war-color-on-surface)';
      spinner.append(
        paragraph(doc, 'Ada Lovelace'),
        paragraph(doc, 'Mathematician · London'),
      );
      target.append(spinner);
    },
  },
  (frame) =>
    spinnerSource(frame, '<div class="card">…</div>', [
      ['loading', true],
      ['label', 'Loading profile'],
    ]),
);
