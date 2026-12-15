import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A04-F01',
  'Optional dimension persistence via `storageKey` (`saveSize()` / `clearSavedSize()`)',
  'Supports optional dimension persistence (`storageKey`, such as `"workspace-preview-size"`) with safe `try/catch` storage access so a user\'s resized width and height can persist across reloads when ena',
  {
    attributes: [['storage-key', 'demo-box']],
    setup: async (demo) => {
      const { s, log, button, make } = demo;
      button('Resize and save', async () => {
        await drag(s, 'se', 70, 40);
        log('saved ' + localStorage.getItem('war-resizable-box:demo-box'));
      });
      button('New box with the same key', async () => {
        const again = make({ 'storage-key': 'demo-box' });
        await again.updateComplete;
        log('restored ' + size(again));
      });
      button('clearSavedSize()', async () => {
        await s.clearSavedSize();
        log('saved: ' + localStorage.getItem('war-resizable-box:demo-box'));
      });
    },
    code: "button('Resize and save', async () => { await drag(s, 'se', 70, 40); log('saved ' + localStorage.getItem('war-resizable-box:demo-box')); });\nbutton('New box with the same key', async () => { const again = make({ 'storage-key': 'demo-box' }); await again.updateComplete; log('restored ' + size(again)); });\nbutton('clearSavedSize()', async () => { await s.clearSavedSize(); log('saved: ' + localStorage.getItem('war-resizable-box:demo-box')); });",
  },
);
