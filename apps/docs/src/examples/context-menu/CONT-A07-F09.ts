import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A07-F09',
  'Minimum 4.5:1 and 3:1 contrast across labels, hints and dividers',
  'The default light and dark themes are measured on the rendered menu.',
  {
    attributes: [],
    setup: ({ menu, area, stage, el, button, log }) => {
      const read = () =>
        void menu.updateComplete.then(async () =>
          log(
            (await menu.contrastReport())
              .map(
                (r) =>
                  `${r.pass ? 'pass' : 'FAIL'} ${r.name} ${r.ratio}:1 (needs ${r.required}:1)`,
              )
              .join('\n') || 'open the menu first',
          ),
        );
      button(
        'open and read contrast',
        () => void menu.openAt(120, 200).then(() => setTimeout(read, 80)),
      );
    },
    code: 'await menu.openAt(120, 200);\\nconsole.log(await menu.contrastReport()); // rows with ratio, required and pass\\n// overrides below the thresholds log a development warning',
  },
);
