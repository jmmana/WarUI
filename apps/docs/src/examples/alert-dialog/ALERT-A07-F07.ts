import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A07-F07',
  title: 'Blazor @bind-Open and ConfirmAsync',
  description:
    '@bind-Open follows the dialog and ConfirmAsync returns true on confirm.',
  expectedBehavior: 'Open and close the dialog; the status follows.',
  configure(dialog, status) {
    const title = dialog.ownerDocument.createElement('span');
    title.slot = 'title';
    title.textContent = 'Title from a slot';
    dialog.append(title);
    dialog.addEventListener('war-confirm', () => {
      status.value = 'Confirmed';
    });
  },
  sources: {
    blazor:
      '<WarAlertDialog @ref="dialog" @bind-Open="open"><TitleContent>Delete?</TitleContent></WarAlertDialog>\n@code { async Task Ask() { if (await dialog.ConfirmAsync()) Remove(); } }',
  },
});
