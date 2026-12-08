import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A02-F10',
  'Page-wide and region tours',
  'The overlay is limited to a container, so only that panel is dimmed.',
  {
    setup: ({ s, stage, button, el }) => {
      const panel = el('div', 'Panel with its own tour', {
        class: `${stage.className}-panel`,
      });
      panel.style.cssText =
        'border:2px dashed;min-block-size:14rem;padding:1rem';
      const chip = el('span', 'Panel action');
      panel.append(el('br'), chip);
      stage.append(panel);
      s.steps = [{ title: 'Only the panel is dimmed', target: chip }];
      button('Panel tour', () => {
        s.container = `.${panel.className}`;
        s.start();
      });
      button('Whole page', () => {
        s.container = '';
        s.start();
      });
    },
    code: "const panel = el('div', 'Panel with its own tour', { class: `${stage.className}-panel` });\npanel.style.cssText = 'border:2px dashed;min-block-size:14rem;padding:1rem';\nconst chip = el('span', 'Panel action');\npanel.append(el('br'), chip);\nstage.append(panel);\ns.steps = [{ title: 'Only the panel is dimmed', target: chip }];\nbutton('Panel tour', () => { s.container = `.${panel.className}`; s.start(); });\nbutton('Whole page', () => { s.container = ''; s.start(); });",
  },
);
