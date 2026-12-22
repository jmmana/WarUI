import { afterEach, describe, expect, it, vi } from 'vitest';
import { sampleStroke } from './__fixtures__/signature-pad-test-kit.js';
import type { WarSignaturePad } from './war-signature-pad.js';
import './war-signature-pad.js';

afterEach(() => document.body.replaceChildren());

/** A pad with one stroke, used before any on-demand module can have loaded. */
function create(): WarSignaturePad {
  const pad = document.createElement('war-signature-pad');
  document.body.append(pad);
  pad.addStroke(sampleStroke);
  return pad;
}

describe('signature-pad calls right after creation', () => {
  it('exports the ink as it was when the call was made', async () => {
    const pad = create();
    const url = pad.toDataURL('image/svg+xml', { trim: true });
    const blob = pad.toBlob('image/svg+xml');
    const meta = pad.metadata();
    pad.clear();
    expect(decodeURIComponent(await url)).toContain('<path');
    expect(await (await blob).text()).toContain('<path');
    expect((await meta).strokes).toBe(1);
  });

  it('takes an uploaded picture and a hand-off call', async () => {
    const pad = create();
    pad.useImage(new Blob(['x'], { type: 'image/png' }));
    await expect(pad.startHandoff()).resolves.toBe(false);
    await vi.waitFor(() =>
      expect(pad.value.startsWith('data:image/png')).toBe(true),
    );
  });
});
