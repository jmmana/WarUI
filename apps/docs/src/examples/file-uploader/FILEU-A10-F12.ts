import type { WarFileUploader } from '@warlockcode/warui';
import { toolingExample } from '../../lib/tooling-example.js';

export default toolingExample({
  featureId: 'FILEU-A10-F12',
  title: 'Testing utilities per framework',
  description:
    'warFrameworkTestKit adds a file and waits for the upload; this demo uses a local transport.',
  tag: 'war-file-uploader',
  markup: '<war-file-uploader label="Files"></war-file-uploader>',
  code: "await warFrameworkTestKit.addFile(uploader, 'a.txt');\nawait warFrameworkTestKit.waitForUpload(uploader);",
  setup: (element) => {
    (element as WarFileUploader).transport = () =>
      Promise.resolve({ status: 200, body: 'ok' });
  },
  actions: [
    [
      'addFile() and waitForUpload()',
      async (element) => {
        const { warFrameworkTestKit } = await import('@warlockcode/warui');
        const uploader = element as WarFileUploader;
        await warFrameworkTestKit.addFile(uploader, 'a.txt');
        await warFrameworkTestKit.waitForUpload(uploader);
        return 'a.txt added; no upload is running';
      },
    ],
  ],
});
