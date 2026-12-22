/** A page drop never navigates away, even when the page input code cannot load. */
import { afterEach, expect, it, vi } from 'vitest';
import { WarFileUploader } from './war-file-uploader.js';

function send(type: 'dragover' | 'drop'): boolean {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', {
    value: { types: ['Files'], files: [new File(['a'], 'a.txt')] },
  });
  document.dispatchEvent(event);
  return event.defaultPrevented;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

it('holds the drag and the drop when the load fails', async () => {
  vi.spyOn(WarFileUploader.features['pageInput'], 'load').mockRejectedValue(new Error('offline'));
  const element = document.createElement('war-file-uploader') as WarFileUploader;
  element.pageDrop = true;
  document.body.append(element);
  await element.updateComplete;
  expect(send('dragover')).toBe(true);
  expect(send('drop')).toBe(true);
  element.disabled = true;
  expect(send('dragover')).toBe(false);
});
