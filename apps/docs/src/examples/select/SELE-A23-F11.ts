import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F11',
  'Validate and transform before create',
  'Short text is refused, the rest lowercased.',
  {
    options: plain,
    attributes: [['creatable', true]],
    events: ['war-create'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    setup: (el) =>
      el.addEventListener('war-before-create', (e) => {
        const detail = (
          e as CustomEvent<{ text: string; setText(t: string): void }>
        ).detail;
        if (detail.text.length < 3) e.preventDefault();
        else detail.setText(detail.text.toLowerCase());
      }),
  },
);
