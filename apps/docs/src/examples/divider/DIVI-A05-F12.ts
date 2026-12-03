import {
  divider,
  dividerExample,
  dividerSource,
  readout,
  stage,
  text,
} from '../../lib/divider-example.js';

type Changing = HTMLElement & {
  label: string;
  spacing: string;
  describeChanges(): string;
};

export default dividerExample(
  {
    featureId: 'DIVI-A05-F12',
    title: 'Descriptions of change over time',
    description:
      'describeChanges() summarises, in at most three short phrases, what changed since the last request; the text is kept in changeSummary and announced politely.',
    expectedBehavior:
      'After pressing Update, then Describe, the summary lists the changes and is spoken; asking again reports no changes.',
    api: [
      {
        kind: 'method',
        name: 'describeChanges()',
        type: 'string',
        description: 'Summary since the previous call; announced politely.',
      },
      {
        kind: 'property',
        name: 'changeSummary',
        type: 'string',
        description: 'The last summary.',
      },
    ],
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Release notes'],
        ['spacing', 'sm'],
      ]) as Changing;
      const summary = readout(doc, 'Summary', ['(nothing requested)']);
      const make = (name: string, run: () => void) => {
        const button = doc.createElement('button');
        button.type = 'button';
        button.textContent = name;
        button.addEventListener('click', run);
        return button;
      };
      let round = 0;
      const update = make('Update', () => {
        round += 1;
        el.label = `Release notes ${round}`;
        el.spacing = round % 2 ? 'lg' : 'sm';
      });
      const describe = make('Describe changes', () => {
        summary.textContent = `Summary:\n${el.describeChanges()}`;
      });
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, update, describe, summary),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['label', 'Release notes']]),
);
