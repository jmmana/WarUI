import '@warlockcode/warui-core';
import { afterEach, describe, expect, it } from 'vitest';
import './full.js';
import './locales/es.js';
import { UploadError } from './upload.js';
import type { WarFileUploader } from './war-file-uploader.js';

/** Uploads one file that fails on the network and returns the texts shown. */
async function readFailure(lang: string): Promise<string> {
  const uploader = document.createElement(
    'war-file-uploader',
  ) as WarFileUploader;
  Object.assign(uploader, {
    lang,
    retries: 0,
    url: '/upload',
    transport: () => Promise.reject(new UploadError('Network error', 0)),
  });
  document.body.append(uploader);
  uploader.addFiles([new File(['a'], 'a.txt')]);
  // The upload starts on its own.
  await new Promise((resolve) => setTimeout(resolve, 50));
  return uploader.shadowRoot!.textContent;
}

describe('war-file-uploader failure texts', () => {
  afterEach(() => document.body.replaceChildren());

  it('follows the Spanish locale', async () => {
    expect(await readFailure('es')).toContain('Error de red');
  });

  it('keeps the English texts', async () => {
    expect(await readFailure('en')).toContain('Network error');
  });
});
