import {
  check,
  divider,
  dividerExample,
  dividerSource,
  host,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A03-F05',
    title: 'In forms and field groups',
    description: 'Separates field groups with a label and form spacing.',
    expectedBehavior:
      'A labelled line splits the form; a long label truncates with an ellipsis.',
    controls: [check('long', 'Long label', false)],
    render(target, { long }) {
      const doc = target.ownerDocument;
      const field = (name: string) => {
        const label = doc.createElement('label');
        const input = doc.createElement('input');
        input.name = name;
        label.append(text(doc, `${name} `), input);
        return label;
      };
      const label = long
        ? 'Billing address and delivery preferences for international orders'
        : 'Billing address';
      target.append(
        host(
          doc,
          'form',
          {},
          field('Name'),
          divider(doc, '', [
            ['for', 'form'],
            ['label', label],
          ]),
          field('Street'),
        ),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['for', 'form'],
      ['label', 'Billing address'],
    ]),
);
