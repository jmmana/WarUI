import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A04-F05',
  title: 'Transparency and blur',
  description:
    'Translucent, blurred backgrounds; text stays opaque and browsers without blur just show the tint.',
  expected: 'Change opacity and blur over the striped stage.',
  controls: [
    {
      name: 'opacity',
      label: 'Opacity %',
      type: 'number',
      default: 60,
      min: 30,
      max: 100,
    },
    {
      name: 'blur',
      label: 'Blur px',
      type: 'number',
      default: 4,
      min: 0,
      max: 20,
    },
  ],
  setup: ({ win, stage, values }) => {
    stage.style.background =
      'repeating-linear-gradient(45deg, transparent 0 12px, currentColor 12px 14px)';
    win.opacity = Number(values.opacity) / 100;
    win.backgroundBlur = Number(values.blur);
  },
});
