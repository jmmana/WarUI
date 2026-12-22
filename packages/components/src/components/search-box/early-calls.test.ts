/** `scanImage` and the media controls work right after creation, before their module loads. */
import { afterEach, expect, it, vi } from 'vitest';
import { WarSearchBox } from './war-search-box.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

it('scans a picture when called before the element is connected', async () => {
  vi.stubGlobal(
    'BarcodeDetector',
    class {
      detect = () => Promise.resolve([{ rawValue: '4006381' }]);
    },
  );
  const box = new WarSearchBox();
  const sources: string[] = [];
  box.addEventListener('war-search', (event) =>
    sources.push((event as CustomEvent<{ source: string }>).detail.source),
  );
  await expect(box.scanImage({} as ImageBitmapSource)).resolves.toBe('4006381');
  expect(box.value).toBe('4006381');
  expect(sources).toEqual(['scan']);
});

it('has voice and builder controls that answer at the first render', async () => {
  const stop = vi.fn();
  const box = new WarSearchBox();
  box.voice = true;
  box.builder = 'name';
  box.recognizer = () => ({ lang: '', start: () => undefined, stop }) as never;
  document.body.append(box);
  await box.updateComplete;
  box.shadowRoot!.querySelector<HTMLButtonElement>('[part=voice-button]')!.click();
  await box.updateComplete;
  expect(box.shadowRoot!.querySelector('[part=voice-button]')!.getAttribute('aria-pressed')).toBe('true');
  box.remove();
  expect(stop).toHaveBeenCalled();
});
