import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A03-F07',
  'Sub-actions on items',
  'Items can carry small action buttons; ArrowRight reaches them, Delete asks for confirmation.',
  {
    setup: ({ bar, stage, log, button }) => {
      bar.items = [
        {
          id: 'file',
          label: 'File',
          children: [
            {
              id: 'doc',
              label: 'Report.docx',
              actions: [
                { id: 'share', label: 'Share' },
                {
                  id: 'del',
                  label: 'Delete',
                  confirmMessage: 'Press again to delete',
                },
              ],
            },
          ],
        },
      ];
      bar.addEventListener('war-item-action', (e) =>
        log('action ' + JSON.stringify(e.detail)),
      );
      void stage;
    },
    code: "bar.items = [{ id: 'file', label: 'File', children: [{ id: 'doc', label: 'Report.docx', actions: [{ id: 'share', label: 'Share' }, { id: 'del', label: 'Delete', confirmMessage: 'Press again to delete' }] }] }];\nbar.addEventListener('war-item-action', (e) => log('action ' + JSON.stringify(e.detail)));",
  },
);
