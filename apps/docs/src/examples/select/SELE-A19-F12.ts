import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F12',
  'Mobile-Optimised Search Input Attributes',
  'The search field asks for a search keyboard without autocorrection.',
  {
    attributes: [['searchable', true]],
    options: plain,
    state: (el) => {
      const input = el.shadowRoot?.querySelector('[part=search]');
      return `inputmode=${input?.getAttribute('inputmode') ?? ''} enterkeyhint=${input?.getAttribute('enterkeyhint') ?? ''}`;
    },
  },
);
