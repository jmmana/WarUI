import {
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
} from '../../lib/divider-example.js';

const sizes = ['xs', 'sm', 'md', 'lg', 'xl'] as const;

export default dividerExample(
  {
    featureId: 'DIVI-A01-F07',
    title: 'Inset and indented dividers',
    description:
      'Insets the line from the start or both sides to align with content such as list text. Amount is a token.',
    expectedBehavior:
      'The select indents the line from the inline start or from both sides. The slider picks the space token used as the amount (1 = xs … 5 = xl). In right-to-left layouts the start inset moves to the right.',
    controls: [
      choice('inset', 'Inset', 'start', ['none', 'start', 'both']),
      { name: 'amount', label: 'Amount (1–5)', type: 'number', default: 5, min: 1, max: 5 },
    ],
    api: [
      {
        kind: 'Attribute',
        name: 'inset',
        type: "'none' | 'start' | 'both'",
        description: "Indents the line. Defaults to 'none'.",
      },
      {
        kind: 'Attribute',
        name: 'inset-size',
        type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'",
        description: "Space token for the inset. Defaults to 'xl'.",
      },
    ],
    render(target, { inset, amount }) {
      const doc = target.ownerDocument;
      const index = Math.min(Math.max(Math.round(Number(amount)), 1), 5) - 1;
      target.append(
        stage(
          doc,
          divider(doc, [
            ['thickness', '2'],
            ['inset', String(inset)],
            ['inset-size', sizes[index] ?? 'xl'],
          ]),
        ),
      );
    },
  },
  (frame) =>
    dividerSource(frame, [
      ['inset', 'start'],
      ['inset-size', 'xl'],
    ]),
);
