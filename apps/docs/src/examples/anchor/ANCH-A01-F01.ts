import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A01-F01',
  'Declarative link list',
  'Links come from the items array or from war-anchor-link children.',
  {
    setup: ({ d, stage, button, el, make }) => {
      button('Add a section to items', () => {
        d.items = [...(d.items ?? []), { id: 'faq', label: 'FAQ' }];
        stage.querySelector('article')!.append(el('h2', 'FAQ', { id: 'faq' }));
      });
      const markup = make({ label: 'From markup' });
      markup.innerHTML =
        '<war-anchor-link href="#usage">Usage</war-anchor-link><war-anchor-link href="#styling">Styling</war-anchor-link>';
      markup.container = d.container;
    },
    code: "button('Add a section to items', () => { d.items = [...(d.items ?? []), { id: 'faq', label: 'FAQ' }]; stage.querySelector('article')!.append(el('h2', 'FAQ', { id: 'faq' })); });\nconst markup = make({ label: 'From markup' });\nmarkup.innerHTML = '<war-anchor-link href=\"#usage\">Usage</war-anchor-link><war-anchor-link href=\"#styling\">Styling</war-anchor-link>';\nmarkup.container = d.container;",
  },
);
