import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A10-F07',
  'Server-side rendering and hydration',
  'Server markup with option children upgrades and keeps the selection.',
  {
    attributes: [['label', 'Hydration']],
    setup: async ({ stage, log, el }) => {
      const { renderWarListBoxSsr } = await import('@warlockcode/warui');
      const markup = renderWarListBoxSsr({
        label: 'From the server',
        items: [
          { value: 'a', text: 'Alpha' },
          { value: 'b', text: 'Beta' },
        ],
        value: ['b'],
      });
      log(markup);
      const server = el('div');
      server.innerHTML = markup;
      stage.append(server);
    },
    code: "const { renderWarListBoxSsr } = await import('@warlockcode/warui');\nconst markup = renderWarListBoxSsr({ label: 'From the server', items: [{ value: 'a', text: 'Alpha' }, { value: 'b', text: 'Beta' }], value: ['b'] });\nlog(markup);\nconst server = el('div');\nserver.innerHTML = markup;\nstage.append(server);",
  },
);
