import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A07-F06',
  title: 'Vue v-model:open',
  description:
    'v-model:open follows the dialog; title, description and footer are slots.',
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
    vue: '<WarAlertDialog v-model:open="open" @confirm="remove"><template #title>Delete?</template></WarAlertDialog>',
  },
});
