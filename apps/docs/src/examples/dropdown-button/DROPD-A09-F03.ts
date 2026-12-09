import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A09-F03',
  'Incremental updates and animation',
  'updateItem changes one entry while the menu is open.',
  {
    setup: async ({ d, button }) => {
      d.closeOnOutside = false;
      d.items = [
        { id: 'job', label: 'Upload', count: 0 },
        { id: 'other', label: 'Other' },
      ];
      let timer = 0;
      button('Start live updates', async () => {
        await d.show();
        let n = 0;
        clearInterval(timer);
        timer = window.setInterval(() => {
          d.updateItem('job', { count: ++n * 10 });
          if (n === 10 || !d.isConnected) clearInterval(timer);
        }, 200);
      });
      button('Pause', () => clearInterval(timer));
    },
    code: "d.closeOnOutside = false;\nd.items = [{ id: 'job', label: 'Upload', count: 0 }, { id: 'other', label: 'Other' }];\nlet timer = 0;\nbutton('Start live updates', async () => {\n  await d.show();\n  let n = 0;\n  clearInterval(timer);\n  timer = window.setInterval(() => {\n    d.updateItem('job', { count: ++n * 10 });\n    if (n === 10 || !d.isConnected) clearInterval(timer);\n  }, 200);\n});\nbutton('Pause', () => clearInterval(timer));",
  },
);
