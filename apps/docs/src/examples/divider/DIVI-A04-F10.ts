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
    featureId: 'DIVI-A04-F10',
    title: 'Analytics-free hooks',
    description:
      'The divider reports interactions as events; it sends nothing itself.',
    expectedBehavior: 'War-divider-interaction carries a plain payload.',
    controls: [],
    render(target, _) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Hooks'],
        ['action', 'Click me'],
        ['action', 'Click me'],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Hooks'],
      ['action', 'Click me'],
      ['action', 'Click me'],
    ]),
);
