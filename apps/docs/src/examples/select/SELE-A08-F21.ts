import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F21',
  'Controlled creation flow',
  'The app vetoes the built-in creation and adds the option itself.',
  {
    attributes: [['creatable', true], multi],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    setup: (el) =>
      el.addEventListener('war-before-create', (event) => {
        event.preventDefault();
        const { text } = (event as CustomEvent<{ text: string }>).detail;
        el.options = [...(el.options as string[]), text];
        el.setValue([...(el.getValue() as string[]), text]);
      }),
  },
);
