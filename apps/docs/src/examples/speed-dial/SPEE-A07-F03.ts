import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A07-F03',
  'Localized UI & state announcement strings (i18n) across 20+ languages',
  'Built-in messages can be registered per language.',
  {
    setup: async ({ d, log, button }) => {
      const { setFabMessages } = await import('@warlockcode/warui');
      button('Register Dutch announcements', () => {
        setFabMessages('nl', {
          opened: { other: 'Menu geopend' },
          closed: 'Menu gesloten',
        });
        d.lang = 'nl';
        d.announceState = true;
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
    code: "const { setFabMessages } = await import('@warlockcode/warui');\nbutton('Register Dutch announcements', () => {\n  setFabMessages('nl', { opened: { other: 'Menu geopend' }, closed: 'Menu gesloten' });\n  d.lang = 'nl';\n  d.announceState = true;\n  d.toggleDial();\n  setTimeout(() => log(`live region: ${d.shadowRoot?.querySelector('[aria-live]')?.textContent?.trim()}`), 300);\n});",
  },
);
