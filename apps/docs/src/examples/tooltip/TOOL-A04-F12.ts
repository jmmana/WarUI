import {
  guideExample,
  guideSource,
  demo,
  number,
} from '../../lib/tooltip-guide-example.js';
export default guideExample(
  {
    featureId: 'TOOL-A04-F12',
    title: 'Gentle field nudges',
    description: 'Suggest an improvement without taking focus from the field.',
    expectedBehavior:
      'Focus the field to show the nudge. Typing stays uninterrupted and the hint fades away.',
    controls: [number('limit', 'Maximum displays', 1, 1, 4)],
    render(target, { limit }) {
      const { doc, stage, button, guide } = demo(target);
      const label = doc.createElement('label');
      label.textContent = 'Report name ';
      const field = doc.createElement('input');
      field.type = 'text';
      label.append(field);
      stage.append(label);
      const hint = guide(field, {
        nudge: { limit: Number(limit) },
        content: 'Include the reporting month for easier searching.',
      });
      field.addEventListener('focus', () => {
        void hint.show();
      });
      button('Reset nudge', () => {
        hint.reset();
        field.value = '';
      });
    },
  },
  (frame) =>
    guideSource(
      frame,
      '<button type="button">Feature</button>',
      [
        ['nudge', true],
        ['content', 'Include the reporting month.'],
      ],
      'guide.nudge = { limit: 1 };',
    ),
);
