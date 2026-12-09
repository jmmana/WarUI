import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A09-F10',
  'Multi-Select Tag/Chip Template',
  'renderTag draws each chip and receives remove(); disabled choices can be locked.',
  {
    attributes: [
      ['label', 'Topics'],
      ['multiple', true],
    ],
    options: [
      { value: 'a11y', label: 'Accessibility' },
      { value: 'design', label: 'Design' },
      { value: 'core', label: 'Core (fixed)', disabled: true },
    ],
    props: { value: ['a11y', 'design', 'core'], lockDisabledTags: true },
    setup: (el) => {
      el.renderTag = (_: unknown, label: string, remove: () => void) => {
        const node = el.ownerDocument.createElement('span');
        node.textContent = `# ${label}`;
        node.title = 'Double-click removes';
        node.ondblclick = remove;
        return node;
      };
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
