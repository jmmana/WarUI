/** Test helpers that work with the element under any framework wrapper. */
import type { WarFileUploader } from './war-file-uploader.js';

export const warFrameworkTestKit = {
  /** Adds a file as the picker would and waits for the render. */
  async addFile(
    uploader: WarFileUploader,
    name = 'sample.txt',
    content = 'sample',
    type = 'text/plain',
  ): Promise<File> {
    const file = new File([content], name, { type });
    uploader.addFiles([file]);
    await uploader.updateComplete;
    return file;
  },
  /** Starts the pending uploads and resolves when none is running. */
  async waitForUpload(uploader: WarFileUploader): Promise<void> {
    uploader.uploadAll();
    await uploader.whenIdle();
    await uploader.updateComplete;
  },
};
