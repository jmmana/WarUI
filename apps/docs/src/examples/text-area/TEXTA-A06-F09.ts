import {
  choice,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A06-F09',
    title: 'Code and log snippet box',
    description:
      'Applies monospace typography, synchronized line numbers, no line wrapping, autocorrect disabled, copy button, and a language label while keeping plain text.',
    expectedBehavior:
      'Long lines scroll horizontally without wrapping, line numbers align, and Copy copies the plain-text snippet.',
    controls: [
      choice('lang', 'Language label', 'typescript', [
        'typescript',
        'json',
        'bash',
        'log',
      ]),
    ],
    render(target, { lang }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['pattern', 'code'],
        ['code-language', String(lang)],
        ['label', 'Code or log snippet'],
        ['value', 'function greet(name: string) {\n\treturn `Hello, ${name}!`;\n}'],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['pattern', 'code'],
      ['code-language', 'typescript'],
      ['label', 'Code or log snippet'],
    ]),
);
