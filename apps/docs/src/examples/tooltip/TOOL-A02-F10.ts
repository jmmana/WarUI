import {
  choice,
  numeric,
  demo,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';
export default tooltipExample(
  {
    featureId: 'TOOL-A02-F10',
    title: 'Entrance and exit animation',
    description: 'Fade or scale a tooltip from its placement side.',
    expectedBehavior:
      'Toggle the hint to preview the motion. Reduced-motion settings show and hide it instantly.',
    controls: [
      choice('animation', 'Motion', 'scale', ['none', 'fade', 'scale']),
      numeric('duration', 'Duration (ms)', 280, 0, 1000),
    ],
    render(target, { animation, duration }) {
      const { stage, button, tip } = demo(target);
      const hint = tip(button('Preview'), {
        trigger: 'manual',
        animation:
          animation === 'fade' || animation === 'none' ? animation : 'scale',
        duration: Number(duration),
        content: 'Preview the current plan',
      });
      stage.append(
        button('Toggle hint', () => {
          if (hint.open) hint.hide();
          else hint.show();
        }),
      );
    },
  },
  (frame) =>
    tooltipSource(frame, '<button>Preview</button>', [
      ['animation', 'scale'],
      ['duration', '280'],
      ['content', 'Preview the current plan'],
    ]),
);
