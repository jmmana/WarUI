import { choice, demo } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

export default contentExample({
  featureId: 'TOOL-A03-F09',
  title: 'Multi-line and truncated text',
  description:
    'Long content can be line-clamped, expanded, and scrolled without removing its full text from the accessibility tree.',
  expectedBehavior:
    'Choose a clamp length, then use Show more or scroll within a height-limited tip.',
  controls: [choice('lines', 'Visible lines', '2', ['2', '3', '4'])],
  render(target, { lines }) {
    const { button, tip } = demo(target);
    tip(button('Release notes'), {
      content:
        'The release includes a redesigned export flow, improved keyboard navigation, safer defaults, faster filtering, and a clearer history view.',
      maxLines: Number(lines),
      maxHeight: '8rem',
      showMore: true,
      trigger: 'hover focus',
      openDelay: 0,
    });
  },
  source: '<button>Release notes</button>',
  attributes: [
    [
      'content',
      'The release includes a redesigned export flow and improved keyboard navigation.',
    ],
    ['max-lines', '2'],
    ['max-height', '8rem'],
    ['show-more', true],
  ],
  api: [
    {
      kind: 'attribute',
      name: 'max-lines',
      type: 'number',
      description: 'Clamps rendered content to the requested number of lines.',
    },
    {
      kind: 'attribute',
      name: 'max-height',
      type: 'CSS length',
      description: 'Sets a scrollable block-size limit.',
    },
    {
      kind: 'attribute',
      name: 'show-more',
      type: 'boolean',
      description: 'Adds a keyboard-operable expand/collapse button.',
    },
  ],
});
