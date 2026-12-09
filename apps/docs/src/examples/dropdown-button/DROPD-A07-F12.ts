import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A07-F12',
  'Vertical and complex scripts',
  'Vertical writing and line height suit complex scripts.',
  {
    setup: ({ d, button }) => {
      d.label = '操作メニュー';
      d.items = [
        { id: 'a', label: '保存する' },
        { id: 'b', label: '印刷する' },
      ];
      d.writingMode = 'vertical-rl';
      button('Taller lines', () =>
        d.style.setProperty('--war-dropdown-button-line-height', '2'),
      );
    },
    code: "d.label = '操作メニュー';\nd.items = [{ id: 'a', label: '保存する' }, { id: 'b', label: '印刷する' }];\nd.writingMode = 'vertical-rl';\nbutton('Taller lines', () => d.style.setProperty('--war-dropdown-button-line-height', '2'));",
  },
);
