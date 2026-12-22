import { afterEach, expect, test } from 'vitest';
import type { WarFeature } from '../../base/features.js';
import { WarDocumentViewer } from './war-document-viewer.js';

afterEach(() => document.body.replaceChildren());

type Feature = { -readonly [K in keyof WarFeature]: WarFeature[K] };
const features = WarDocumentViewer.features as unknown as Record<
  string,
  Feature
>;

test('a load error and Retry show when the fallback chunk fails to load', async () => {
  features.fallback!.load = () => Promise.reject(new Error('offline'));
  const el = document.createElement('war-document-viewer');
  document.body.append(el);
  await el.load(new Uint8Array([0, 1, 2, 3])).catch(() => undefined);
  await el.updateComplete;
  const error = el.shadowRoot!.querySelector('[part=error]')!;
  expect(error.getAttribute('role')).toBe('alert');
  expect(error.querySelector('p')!.textContent).not.toBe('');
  expect(error.querySelector('[data-action=retry]')).not.toBeNull();
});
