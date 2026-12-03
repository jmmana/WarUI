import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A03-F09',
    title: 'Tooltip placement',
    description:
      'Places the tooltip above, below or beside the button and flips it when it would leave the viewport.',
    expectedBehavior:
      'Pick a placement and hover or focus the icon button: the tooltip shows there after the delay, or flips near the edge.',
    controls: [
      choice('placement', 'Placement', 'bottom', [
        'top',
        'bottom',
        'start',
        'end',
      ]),
      choice('delay', 'Delay (ms)', '500', ['0', '500', '1000']),
    ],
    render(target, state) {
      copyButton(target, '', [
        ['value', 'WARUI-2026-LAUNCH'],
        ['icon-only', true],
        ['label', 'Copy code'],
        ['tooltip-placement', String(state.placement)],
        ['tooltip-delay', String(state.delay)],
      ]);
    },
  },
  (frame) =>
    copyButtonSource(frame, '', [
      ['value', 'WARUI-2026-LAUNCH'],
      ['icon-only', true],
      ['label', 'Copy code'],
      ['tooltip-placement', 'top'],
      ['tooltip-delay', '500'],
    ]),
);
