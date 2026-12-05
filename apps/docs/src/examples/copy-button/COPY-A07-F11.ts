import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A07-F11',
    title: 'Pseudo-locale and layout testing',
    description:
      'Enabling pseudo-locale accents and lengthens built-in and custom copy button strings inside brackets so teams catch truncation and hardcoded text early.',
    expectedBehavior:
      'Toggle pseudo-locale on to inspect expanded bracketed labels and tooltips.',
    controls: [toggle('pseudo', 'Pseudo-locale', true)],
    render(target, { pseudo }) {
      const attrs: [string, string | true][] = [
        ['label', 'Copy API key'],
        ['value', 'war_live_987654'],
      ];
      if (pseudo) attrs.push(['pseudo-locale', true]);
      copyButton(target, '', attrs);
    },
  },
  (frame) =>
    copyButtonSource(frame, '', [
      ['label', 'Copy API key'],
      ['value', 'war_live_987654'],
      ['pseudo-locale', true],
    ]),
);
