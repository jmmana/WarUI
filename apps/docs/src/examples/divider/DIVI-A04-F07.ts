import {
  check,
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A04-F07',
    title: 'Skeleton and loading state',
    description: 'Show a placeholder line while content loads.',
    expectedBehavior: 'The line pulses and aria-busy is set.',
    controls: [check('loading', 'Loading', true)],
    render(target, { loading }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Loading'],
        ['loading', loading === true],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Loading'],
      ['loading', true],
    ]),
);
