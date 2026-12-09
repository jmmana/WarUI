import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A11-F04',
  'Memory and cleanup',
  'Removing the element releases timers, observers and history.',
  {
    attributes: [
      ['label', 'Cleanup'],
      ['searchable', true],
      ['search-history', true],
    ],
    setup: async ({ s, log, button }) => {
      const { WarListBox } = await import('@warlockcode/warui');
      button('Start a pending timer', () => {
        s.search('app');
        log(s.diagnostics());
      });
      button('destroy()', () => {
        s.destroy();
        log({
          timers: s.diagnostics().timers,
          ...WarListBox.getSharedObserverStats(),
        });
      });
    },
    code: "const { WarListBox } = await import('@warlockcode/warui');\nbutton('Start a pending timer', () => { s.search('app'); log(s.diagnostics()); });\nbutton('destroy()', () => { s.destroy(); log({ timers: s.diagnostics().timers, ...WarListBox.getSharedObserverStats() }); });",
  },
);
