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
    featureId: 'DIVI-A06-F02',
    title: 'Light, dark and auto themes',
    description: 'Scope a theme to one divider.',
    expectedBehavior:
      'The divider follows the chosen theme, or the page when auto.',
    controls: [choice('theme', 'Theme', 'dark', ['light', 'dark', 'auto'])],
    render(target, { theme }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Theme'],
        ['theme', String(theme)],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Theme'],
      ['theme', 'dark'],
    ]),
);
