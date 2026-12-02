import {
  copyButtonExample,
  copyButtonSource,
  plainButton,
  stage,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A03-F04',
    title: 'Inline in text',
    description:
      'Sits beside a value such as an API key, inherits the text size and aligns to the baseline.',
    expectedBehavior:
      'The button follows the sentence: it keeps the surrounding font size and baseline, and wraps with the text.',
    controls: [toggle('inline', 'Inline', true)],
    render(target, state) {
      const line = stage(
        target,
        'p',
        'Your API key is sk_live_51Hx9 ',
        'font-size:1.25rem;max-width:20rem',
      );
      const attributes: [string, string | true][] = [
        ['value', 'sk_live_51Hx9'],
        ['icon-only', true],
        ['label', 'Copy API key'],
        ['variant', 'ghost'],
      ];
      if (state.inline) attributes.push(['inline', true]);
      plainButton(line, '', attributes);
      line.append(' and it is shown only once.');
    },
  },
  (frame) =>
    copyButtonSource(frame, '', [
      ['value', 'sk_live_51Hx9'],
      ['icon-only', true],
      ['label', 'Copy API key'],
      ['variant', 'ghost'],
      ['inline', true],
    ]),
);
