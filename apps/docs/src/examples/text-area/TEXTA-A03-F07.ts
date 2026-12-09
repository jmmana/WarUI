import {
  choice,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A03-F07',
    title: 'Tab key behaviour',
    description:
      'Configures whether Tab moves focus (default) or inserts tab indentation with a visible Escape-to-leave hint to prevent keyboard traps.',
    expectedBehavior:
      'In indent mode, Tab inserts a tab and Shift+Tab outdents; pressing Escape restores Tab focus movement.',
    controls: [
      choice('tabBehavior', 'Tab behavior', 'indent', ['focus', 'indent']),
    ],
    render(target, { tabBehavior }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Code snippet'],
        ['font-family', 'mono'],
        ['code-mode', true],
        ['tab-behavior', String(tabBehavior)],
        ['rows', '4'],
        ['value', 'function greet(name) {\n  return `Hello ${name}`;\n}'],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Code snippet'],
      ['font-family', 'mono'],
      ['tab-behavior', 'indent'],
      ['rows', '4'],
    ]),
);
