import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A13-F04',
  'React ref and imperative handle',
  'The ref is the element: select, clear and focus are called on it.',
  {
    attributes: [['default-value', 'report.pdf']],
    react:
      'const ref = useRef<HTMLElementTagNameMap[\'war-text-box\']>(null);\n<WarTextBox ref={ref} label="File name" defaultValue="report.pdf" />\n<button onClick={() => ref.current?.select()}>Select</button>',
    setup: (field) => {
      const box = field as HTMLElementTagNameMap['war-text-box'];
      for (const action of ['select', 'clear'] as const) {
        const button = field.ownerDocument.createElement('button');
        button.type = 'button';
        button.textContent = action;
        button.addEventListener('click', () => box[action]());
        field.after(button);
      }
    },
  },
);
