import {
  copyButtonExample,
  copyButtonSource,
  plainButton,
  stage,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A03-F07',
    title: 'Card and list item actions',
    description:
      'Fits cards and dense rows with the compact xs and sm sizes and keeps its width inside narrow containers.',
    expectedBehavior:
      'Switch to dense: the buttons shrink to xs and the rows stay aligned.',
    controls: [toggle('dense', 'Dense', false)],
    render(target, state) {
      const list = stage(
        target,
        'ul',
        '',
        'list-style:none;padding:0;max-width:18rem',
      );
      for (const value of ['sk_test_4eC39', 'sk_test_9aF21', 'sk_test_7bD05']) {
        const row = stage(
          list,
          'li',
          value,
          'display:flex;align-items:center;justify-content:space-between;gap:0.5rem',
        );
        plainButton(row, '', [
          ['value', value],
          ['icon-only', true],
          ['label', `Copy ${value}`],
          ['variant', 'ghost'],
          ['size', state.dense ? 'xs' : 'md'],
        ]);
      }
    },
  },
  (frame) =>
    copyButtonSource(frame, '', [
      ['value', 'sk_test_4eC39'],
      ['icon-only', true],
      ['label', 'Copy sk_test_4eC39'],
      ['size', 'xs'],
    ]),
);
