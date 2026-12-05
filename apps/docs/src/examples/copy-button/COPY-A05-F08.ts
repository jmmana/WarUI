import {
  choice,
  copyButtonExample,
  copyButtonSource,
  plainButton,
  stage,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A05-F08',
    title: 'Tooltips and hover content',
    description:
      'Exposes tooltip details using role="tooltip" and aria-describedby, opening on focus and hover, staying open over the tooltip and dismissing with Escape.',
    expectedBehavior:
      'Hover or focus the button: the tooltip opens, persists when hovered directly and closes on Escape.',
    controls: [
      choice('trigger', 'Trigger', 'focus-and-hover', [
        'focus-and-hover',
        'hover-only',
      ]),
    ],
    render(target, state) {
      const attrs: [string, string | true][] = [
        ['value', 'sk_test_12345'],
        ['tooltip', 'Copies the test secret key to your clipboard'],
        ['tooltip-delay', '150'],
      ];
      if (state.trigger === 'hover-only') attrs.push(['show-on-focus', 'false']);
      const button = plainButton(target, 'Copy secret', attrs);
      const status = stage(
        target,
        'output',
        'Tooltip closed.',
        'display:block;margin-top:0.5rem',
      );
      button.addEventListener('war-copy-button-tooltip-change', (event) => {
        const { open } = (event as CustomEvent<{ open: boolean }>).detail;
        status.textContent = open ? 'Tooltip open.' : 'Tooltip closed.';
      });
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy secret', [
      ['value', 'sk_test_12345'],
      ['tooltip', 'Copies the test secret key to your clipboard'],
    ]),
);
