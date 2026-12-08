import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A11-F06',
  'Lazy loading of features',
  'A heavier row template loads on first use.',
  {
    attributes: [['label', 'Lazy template']],
    setup: ({ s, log, button }) => {
      s.loadFeature = async () => {
        log('template loaded');
        return (item) => `${item.text} (${item['color']})`;
      };
      button('Use the list', () => s.focus());
    },
    code: "s.loadFeature = async () => { log('template loaded'); return (item) => `${item.text} (${item['color']})`; };\nbutton('Use the list', () => s.focus());",
  },
);
