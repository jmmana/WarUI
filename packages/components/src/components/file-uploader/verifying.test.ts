import { afterEach, expect, test } from 'vitest';
import './war-file-uploader.js';
import type { WarFileUploader } from './war-file-uploader.js';

afterEach(() => document.body.replaceChildren());

test('a verifying row is busy, indeterminate and takes the text of the app', async () => {
  const uploader = document.createElement('war-file-uploader') as WarFileUploader;
  document.body.append(uploader);
  uploader.items = [{ id: '1', name: 'a.mp4', status: 'verifying', progress: 100 }];
  await uploader.updateComplete;
  const row = () => uploader.shadowRoot!.querySelector('[part=item]')!;
  expect(row().querySelector('[role=status]')!.textContent).toBe('Verifying');
  expect(row().querySelector('progress')!.hasAttribute('value')).toBe(false);
  expect(uploader.value).toEqual([]);
  uploader.items = [{ ...uploader.items[0]!, statusText: 'Checking the video' }];
  await uploader.updateComplete;
  expect(row().querySelector('[role=status]')!.textContent).toBe('Checking the video');
});

test('the announcement of a status change uses the text of the app', async () => {
  const uploader = document.createElement('war-file-uploader') as WarFileUploader;
  uploader.announce = true;
  document.body.append(uploader);
  uploader.items = [{ id: '1', name: 'a.mp4', status: 'uploading' }];
  await uploader.updateComplete;
  uploader.items = [{ id: '1', name: 'a.mp4', status: 'verifying', statusText: 'Checking' }];
  await uploader.updateComplete;
  await uploader.updateComplete;
  expect(uploader.shadowRoot!.textContent).toContain('a.mp4: Checking');
});
