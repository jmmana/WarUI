import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A09-F20',
  'Search Match Highlighting Helper',
  'state.segments splits the label at the matches, as plain text.',
  {
    attributes: [
      ['label', 'City'],
      ['searchable', true],
    ],
    options: cities,
    setup: (el) => {
      el.renderOption = (
        _: unknown,
        state: { segments: { text: string; match: boolean }[] },
      ) =>
        state.segments.map((part) => {
          const node = el.ownerDocument.createElement(
            part.match ? 'mark' : 'span',
          );
          node.textContent = part.text;
          return node;
        });
    },
    actions: {
      'accent sensitive': (el) => (el.accentSensitive = true),
      'highlight off': (el) => (el.noHighlight = true),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
