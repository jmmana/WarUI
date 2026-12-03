import {
  choice,
  divider,
  dividerExample,
  dividerSource,
  host,
  text,
} from '../../lib/divider-example.js';

const TOKENS: Record<string, string> = {
  dots: "'•••'",
  asterisks: "'* * *'",
  rule: "'———'",
};

export default dividerExample(
  {
    featureId: 'DIVI-A03-F10',
    title: 'Text-block dividers',
    description:
      'Draws a decorative break between paragraphs; the content is the --war-divider-text token.',
    expectedBehavior: 'The break between the paragraphs shows the selected glyphs.',
    controls: [choice('glyphs', 'Glyphs', 'dots', Object.keys(TOKENS))],
    render(target, { glyphs }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [['variant', 'text']]);
      el.style.setProperty(
        '--war-divider-text',
        TOKENS[String(glyphs)] ?? TOKENS['dots']!,
      );
      target.append(
        host(
          doc,
          'div',
          {},
          host(doc, 'p', {}, text(doc, 'The first scene ends here.')),
          el,
          host(doc, 'p', {}, text(doc, 'The next scene begins.')),
        ),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['variant', 'text']]),
);
