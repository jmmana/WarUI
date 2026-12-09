import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A08-F07',
  'Global configuration provider inheritance (WarUIConfig / WarUIConfigProvider)',
  'Language and density are inherited from the surrounding configuration.',
  {
    setup: ({ d, stage, log, button, el }) => {
      const box = el('div', '', { lang: 'es', 'data-war-density': 'spacious' });
      stage.append(box);
      box.append(d);
      d.announceState = true;
      button('Toggle and read the announcement', () => {
        d.toggleDial();
        setTimeout(
          () =>
            log(
              `live region: ${d.shadowRoot?.querySelector('[aria-live]')?.textContent?.trim()}`,
            ),
          300,
        );
      });
    },
    code: "const box = el('div', '', { lang: 'es', 'data-war-density': 'spacious' });\nstage.append(box);\nbox.append(d);\nd.announceState = true;\nbutton('Toggle and read the announcement', () => { d.toggleDial(); setTimeout(() => log(`live region: ${d.shadowRoot?.querySelector('[aria-live]')?.textContent?.trim()}`), 300); });",
  },
);
