import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A01-F08',
    title: 'Copy code blocks',
    description:
      'Copies code with a line prefix such as a shell prompt removed and trailing whitespace trimmed. The language is data echoed in the events.',
    expectedBehavior:
      'The copied text has no leading "$ " and no trailing blank lines.',
    controls: [],
    render(target) {
      const pre = target.ownerDocument.createElement('pre');
      pre.id = 'copy-a01-f08-code';
      pre.textContent = '$ pnpm install\n$ pnpm test   \n\n';
      target.append(pre);
      copyButton(target, 'Copy commands', [
        ['for', '#copy-a01-f08-code'],
        ['strip', '$ '],
        ['trim', true],
        ['language', 'bash'],
      ]);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy commands', [
      ['for', '#code'],
      ['strip', '$ '],
      ['trim', true],
      ['language', 'bash'],
    ]),
);
