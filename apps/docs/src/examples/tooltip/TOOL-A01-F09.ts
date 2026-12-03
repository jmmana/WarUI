import {
  demo,
  numeric,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';

export default tooltipExample(
  {
    featureId: 'TOOL-A01-F09',
    title: 'Group warm-up',
    description: 'A toolbar can share its first hover delay.',
    expectedBehavior:
      'Wait for one toolbar hint, then move to the next toolbar button. The next hint opens immediately until the warm-up expires.',
    controls: [numeric('warmup', 'Warm-up (ms)', 800, 0, 2500)],
    render(target, { warmup }) {
      const { button, tip } = demo(target);
      for (const action of ['Align left', 'Center', 'Align right']) {
        tip(button(action), {
          group: 'format-toolbar',
          openDelay: 550,
          warmup: Number(warmup),
          content: `${action} within the column`,
        });
      }
      tip(button('Separate action'), {
        group: 'outside-toolbar',
        openDelay: 550,
        warmup: Number(warmup),
        content: 'Uses its own group',
      });
    },
  },
  (frame) =>
    [
      tooltipSource(frame, '<button>Align left</button>', [
        ['group', 'format-toolbar'],
        ['content', 'Align left within the column'],
      ]),
      tooltipSource(frame, '<button>Center</button>', [
        ['group', 'format-toolbar'],
        ['content', 'Center within the column'],
      ]),
    ].join('\n'),
);
