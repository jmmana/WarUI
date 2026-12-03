import {
  check,
  divider,
  dividerExample,
  dividerSource,
  readout,
  settled,
  stage,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A05-F01',
    title: 'Role and accessible name',
    description:
      'The divider is a separator whose name comes from aria-labelledby, aria-label or its label, with a description of the line, label and spacing.',
    expectedBehavior:
      'The readout shows the computed name and description; without a label the name is empty and development builds warn.',
    api: [
      {
        kind: 'attribute',
        name: 'aria-label / aria-labelledby',
        description:
          'Author-supplied name; aria-labelledby wins, then aria-label, then label.',
      },
      {
        kind: 'property',
        name: 'accessibleName',
        type: 'string',
        description: 'The computed name; empty when decorative.',
      },
      {
        kind: 'method',
        name: 'describe()',
        type: 'string',
        description:
          'Sentence about the line, label and spacing, also set as aria-description.',
      },
    ],
    controls: [check('labelled', 'Label on', true)],
    async render(target, { labelled }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ...(labelled ? ([['label', 'Chapter two']] as const) : []),
        ['spacing', 'md'],
      ]);
      const out = readout(doc, 'Computed', []);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below'), out),
      );
      await settled(el);
      out.textContent = [
        'Computed:',
        `role: ${el.getAttribute('role')}`,
        `name: ${el.getAttribute('aria-label') ?? '(none)'}`,
        `description: ${el.getAttribute('aria-description')}`,
      ].join('\n');
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Chapter two'],
      ['spacing', 'md'],
    ]),
);
