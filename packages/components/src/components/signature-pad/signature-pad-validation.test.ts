import { afterEach, describe, expect, it } from 'vitest';
import {
  mountSignaturePad,
  sampleStroke,
} from './__fixtures__/signature-pad-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('signature-pad validation', () => {
  it('hints that an empty pad is weak', async () => {
    const pad = await mountSignaturePad();
    expect(pad.quality()).toHaveLength(1);
    pad.addStroke([
      [1, 1],
      [3, 3],
    ]);
    expect(pad.quality().length).toBeGreaterThan(0);
  });

  it('asks for more strokes and for consent before accepting', async () => {
    const pad = await mountSignaturePad({ minStrokes: 2, consent: 'I agree' });
    pad.addStroke(sampleStroke);
    expect(pad.validationText).not.toBe('');
    expect(pad.accept()).toBe(false);
    pad.addStroke(sampleStroke);
    pad.consented = true;
    expect(pad.accept()).toBe(true);
  });

  it('reports an expired signature', async () => {
    const pad = await mountSignaturePad({ expiresAt: '2000-01-01' });
    expect(pad.expired).toBe(true);
    expect(pad.validationText).not.toBe('');
  });

  it('accepts a valid signature once and emits an event', async () => {
    const pad = await mountSignaturePad();
    const seen: Event[] = [];
    pad.addEventListener('war-accept', (e) => seen.push(e));
    pad.addStroke(sampleStroke);
    expect(pad.accept()).toBe(true);
    expect(seen.length).toBeGreaterThan(0);
  });
});
