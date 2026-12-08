import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A09-F22',
  'Accessible Text Derivation for Templated Options',
  'optionText is what readers hear and what type-ahead matches.',
  {
    attributes: [['label', 'Flag']],
    options: [
      { value: 'co', label: '🇨🇴', spoken: 'Colombia' },
      { value: 'de', label: '🇩🇪', spoken: 'Germany' },
      { value: 'jp', label: '🇯🇵', spoken: 'Japan' },
    ],
    props: { optionText: 'spoken' },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
