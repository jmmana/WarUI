import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A08-F07',
  'Server-side rendering and hydration',
  'Server markup shows its entries and upgrades in place.',
  {
    setup: async ({ stage, log, el }) => {
      const { renderWarDropdownButtonSsr } = await import('@warlockcode/warui');
      const markup = renderWarDropdownButtonSsr('Rendered on the server', [
        { id: 'a', label: 'First' },
        { id: 'b', label: 'Second' },
      ]);
      const host = el('div');
      host.innerHTML = markup;
      stage.append(host);
      log(markup);
    },
    code: "const { renderWarDropdownButtonSsr } = await import('@warlockcode/warui');\nconst markup = renderWarDropdownButtonSsr('Rendered on the server', [{ id: 'a', label: 'First' }, { id: 'b', label: 'Second' }]);\nconst host = el('div');\nhost.innerHTML = markup;\nstage.append(host);\nlog(markup);",
  },
);
