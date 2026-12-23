import { afterEach, describe, expect, it } from 'vitest';
import {
  mountSignaturePad,
  sampleStroke,
} from './__fixtures__/signature-pad-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('signature-pad export and replay', () => {
  it('exports an svg data URL and blob', async () => {
    const pad = await mountSignaturePad();
    pad.addStroke(sampleStroke);
    const url = await pad.toDataURL('image/svg+xml', { trim: true });
    expect(url.startsWith('data:image/svg+xml')).toBe(true);
    const blob = await pad.toBlob('image/svg+xml');
    expect(blob.type).toBe('image/svg+xml');
    expect(await blob.text()).toContain('<path');
  });

  it('describes the signature as evidence', async () => {
    const pad = await mountSignaturePad();
    pad.addStroke(sampleStroke);
    const meta = await pad.metadata();
    expect(meta.strokes).toBe(1);
    expect(meta.hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it('replays and pauses', async () => {
    const pad = await mountSignaturePad();
    pad.addStroke(sampleStroke);
    pad.replay(2);
    expect(pad.replayed).not.toBeUndefined();
    pad.pause();
  });

  it('resets with its form', async () => {
    const pad = await mountSignaturePad();
    pad.addStroke(sampleStroke);
    expect(pad.form).toBeNull();
    pad.formDisabledCallback(true);
    expect(pad.effectivelyDisabled).toBe(true);
    pad.formResetCallback();
    expect(pad.isEmpty()).toBe(true);
  });
});
